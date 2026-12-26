const assert = require("node:assert/strict");
const { beforeEach, test } = require("node:test");

const state = {};
const mockPool = {
  async query(sql, values = []) {
    const query = sql.replace(/\s+/g, " ").trim().toLowerCase();
    state.queries.push({ query, values });

    if (query.includes("as total_students") && query.includes("total_group_submissions")) {
      return {
        rows: [{
          total_students: "14",
          total_professors: "3",
          total_courses: "5",
          total_groups: "4",
          total_assignments: "9",
          total_individual_assignments: "4",
          total_group_assignments: "5",
          total_group_submissions: "6",
          total_individual_submissions: "11",
          eligible_group_submissions: "8",
          eligible_individual_submissions: "12",
          completed_group_submissions: "5",
          completed_individual_submissions: "10",
        }],
      };
    }

    if (query.startsWith("select c.id, c.course_name")) {
      return {
        rows: [
          {
            id: 10,
            course_name: "Course A",
            course_code: "A101",
            student_count: "2",
            eligible_groups: [{ id: 5, group_name: "Team One" }],
          },
          {
            id: 11,
            course_name: "Course B",
            course_code: "B101",
            student_count: "2",
            eligible_groups: [
              { id: 5, group_name: "Team One" },
              { id: 6, group_name: "Team Two" },
            ],
          },
        ],
      };
    }

    if (query.startsWith("select a.id, a.course_id")) {
      return {
        rows: [
          {
            id: 20,
            course_id: 10,
            title: "Individual work",
            submission_type: "individual",
            submitted_count: "1",
            eligible_count: "2",
            recipients: [
              { id: 101, name: "Student One", submitted: true },
              { id: 102, name: "Student Two", submitted: false },
            ],
          },
          {
            id: 21,
            course_id: 11,
            title: "Group work",
            submission_type: "group",
            submitted_count: "1",
            eligible_count: "1",
            recipients: [
              { id: 5, group_name: "Team One", leader_name: "Student Three", submitted: true },
            ],
          },
        ],
      };
    }

    if (query.startsWith("with professor_eligible_groups as")) {
      return {
        rows: [
          {
            id: 30,
            title: "Legacy group work",
            submission_type: "group",
            created_by_role: "admin",
            eligible_count: "1",
            submitted_count: "1",
            recipients: [
              {
                id: 5,
                group_name: "Team One",
                leader_name: "Student Three",
                submitted: true,
              },
            ],
          },
        ],
      };
    }

    if (query.includes("count(distinct ce.student_id) as total")) {
      return { rows: [{ total: "3" }] };
    }

    if (query.startsWith("with eligible_group_assignments")) {
      return {
        rows: [
          {
            group_id: 1,
            group_name: "Team One",
            total_assignments: "2",
            submitted_assignments: "1",
            pending_assignments: "1",
          },
          {
            group_id: 2,
            group_name: "Team Two",
            total_assignments: "0",
            submitted_assignments: "0",
            pending_assignments: "0",
          },
        ],
      };
    }

    throw new Error(`Unexpected query in dashboard test: ${query}`);
  },
};

const poolPath = require.resolve("../config/db");
const controllerPath = require.resolve("./dashboardController");
const originalPoolModule = require.cache[poolPath];

require.cache[poolPath] = {
  id: poolPath,
  filename: poolPath,
  loaded: true,
  exports: mockPool,
};
delete require.cache[controllerPath];
const {
  getAdminDashboard,
  getProfessorDashboard,
  getGroupProgress,
} = require(controllerPath);
delete require.cache[controllerPath];

if (originalPoolModule) {
  require.cache[poolPath] = originalPoolModule;
} else {
  delete require.cache[poolPath];
}

beforeEach(() => {
  state.queries = [];
});

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("admin statistics include all roles and submission types", async () => {
  const response = createResponse();

  await getAdminDashboard({}, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.statistics, {
    totalStudents: 14,
    totalProfessors: 3,
    totalCourses: 5,
    totalGroups: 4,
    totalAssignments: 9,
    totalIndividualAssignments: 4,
    totalGroupAssignments: 5,
    totalGroupSubmissions: 6,
    totalIndividualSubmissions: 11,
    totalSubmissions: 17,
    eligibleGroupSubmissions: 8,
    eligibleIndividualSubmissions: 12,
    totalEligibleSubmissions: 20,
    pendingSubmissions: 5,
    completedEligibleSubmissions: 15,
  });
  assert.match(state.queries[0].query, /where a\.submission_type = 'group'/);
  assert.match(state.queries[0].query, /where a\.submission_type = 'individual'/);
});

test("professor totals count unique students and expose course assignment progress", async () => {
  const response = createResponse();

  await getProfessorDashboard({ user: { id: 7 } }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.statistics.totalStudents, 3);
  assert.equal(response.body.statistics.totalEligibleStudents, 3);
  assert.equal(response.body.statistics.totalEligibleGroups, 2);
  assert.equal(response.body.statistics.totalAssignments, 2);
  assert.equal(response.body.statistics.totalIndividualAssignments, 1);
  assert.equal(response.body.statistics.totalGroupAssignments, 1);
  assert.equal(response.body.statistics.totalSubmissions, 2);
  assert.equal(response.body.statistics.completedSubmissions, 2);
  assert.equal(response.body.statistics.pendingSubmissions, 1);
  assert.equal(response.body.statistics.totalEligibleSubmissions, 3);
  assert.equal(response.body.statistics.individualCompletedSubmissions, 1);
  assert.equal(response.body.statistics.individualPendingSubmissions, 1);
  assert.equal(response.body.statistics.groupCompletedSubmissions, 1);
  assert.equal(response.body.statistics.groupPendingSubmissions, 0);
  assert.equal(response.body.statistics.completionPercentage, 67);
  assert.equal(response.body.courses[0].student_count, 2);
  assert.equal(response.body.courses[0].eligible_count, 2);
  assert.equal(response.body.courses[0].individual_assignment_count, 1);
  assert.equal(response.body.courses[0].assignments[0].pending_count, 1);
  assert.equal(
    response.body.courses[0].assignments[0].recipients[1].submitted,
    false
  );
  assert.equal(response.body.courses[1].assignments[0].progress_percentage, 100);
  assert.equal(response.body.courses[1].assignments[0].recipients[0].leader_name, "Student Three");
  assert.equal(response.body.legacyAssignments.length, 1);
  assert.equal(response.body.legacyAssignments[0].progress_percentage, 100);
  assert.equal(response.body.legacyAssignments[0].recipients[0].group_name, "Team One");

  const studentCountQuery = state.queries.find((entry) =>
    entry.query.includes("count(distinct ce.student_id) as total")
  );
  assert.ok(studentCountQuery);
  const assignmentsQuery = state.queries.find((entry) =>
    entry.query.startsWith("select a.id, a.course_id")
  );
  assert.match(assignmentsQuery.query, /join courses c on c\.id = a\.course_id/);
  assert.match(assignmentsQuery.query, /where c\.professor_id = \$1/);
  assert.match(assignmentsQuery.query, /from individual_submissions isub/);
  assert.match(assignmentsQuery.query, /from submissions s/);
  assert.match(assignmentsQuery.query, /group_members leader_member/);
  const legacyQuery = state.queries.find((entry) =>
    entry.query.startsWith("with professor_eligible_groups as")
  );
  assert.match(legacyQuery.query, /a\.course_id is null/);
  assert.match(legacyQuery.query, /a\.professor_id is null/);
  assert.match(legacyQuery.query, /creator\.role = 'admin'/);
});

test("group progress preserves groups with no eligible assignments", async () => {
  const response = createResponse();

  await getGroupProgress({}, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.groups.map((group) => group.progress_percentage), [
    50,
    0,
  ]);
  assert.match(state.queries[0].query, /a\.submission_type = 'group'/);
  assert.match(state.queries[0].query, /course_enrollments/);
  assert.match(state.queries[0].query, /assignment_groups/);
});
