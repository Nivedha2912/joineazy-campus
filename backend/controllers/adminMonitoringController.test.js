const assert = require("node:assert/strict");
const { beforeEach, test } = require("node:test");

const state = { queries: [], responses: [] };
const mockPool = {
  async query(sql, values = []) {
    state.queries.push({ sql: sql.replace(/\s+/g, " ").trim().toLowerCase(), values });
    const response = state.responses.shift();
    if (!response) throw new Error("Unexpected admin monitoring query");
    return response;
  },
};

const poolPath = require.resolve("../config/db");
const controllerPath = require.resolve("./adminMonitoringController");
const originalPoolModule = require.cache[poolPath];

require.cache[poolPath] = {
  id: poolPath,
  filename: poolPath,
  loaded: true,
  exports: mockPool,
};
delete require.cache[controllerPath];
const controller = require(controllerPath);
delete require.cache[controllerPath];

if (originalPoolModule) {
  require.cache[poolPath] = originalPoolModule;
} else {
  delete require.cache[poolPath];
}

beforeEach(() => {
  state.queries = [];
  state.responses = [];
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

test("admin student monitoring reports recorded student work and activity", async () => {
  state.responses.push({
    rows: [{
      id: 8,
      name: "Actual Student",
      email: "student@example.edu",
      course_count: "2",
      courses: [{ id: 1, course_name: "Course One", course_code: "C1" }],
      group_count: "1",
      groups: [{ id: 4, group_name: "Team Four", role: "member" }],
      assigned_task_count: "5",
      completed_submission_count: "3",
      pending_submission_count: "2",
      completion_percentage: "60",
      last_submission_at: "2026-12-20T10:00:00.000Z",
    }],
  });
  const response = createResponse();

  await controller.getAdminStudents({}, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.students[0].assigned_task_count, 5);
  assert.equal(response.body.students[0].completed_submission_count, 3);
  assert.equal(response.body.students[0].pending_submission_count, 2);
  assert.equal(response.body.students[0].completion_percentage, 60);
  assert.equal(response.body.students[0].activity_status, "Submission recorded");
  assert.match(state.queries[0].sql, /a\.submission_type = 'individual'/);
  assert.match(state.queries[0].sql, /a\.submission_type = 'group'/);
  assert.match(state.queries[0].sql, /assignment_groups/);
  assert.match(state.queries[0].sql, /course_enrollments/);
});

test("admin professor monitoring counts real assignment and submission progress", async () => {
  state.responses.push({
    rows: [{
      id: 12,
      name: "Professor Example",
      email: "professor@example.edu",
      course_count: "2",
      courses: [],
      assignment_count: "3",
      individual_assignment_count: "2",
      group_assignment_count: "1",
      total_submissions: "7",
      completed_submission_count: "7",
      pending_submission_count: "4",
      completion_percentage: "64",
    }],
  });
  const response = createResponse();

  await controller.getAdminProfessors({}, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.professors[0].assignment_count, 3);
  assert.equal(response.body.professors[0].individual_assignment_count, 2);
  assert.equal(response.body.professors[0].group_assignment_count, 1);
  assert.equal(response.body.professors[0].total_submissions, 7);
  assert.equal(response.body.professors[0].pending_submission_count, 4);
  assert.match(state.queries[0].sql, /from courses c/);
  assert.match(state.queries[0].sql, /from assignments a/);
  assert.match(state.queries[0].sql, /individual_submissions/);
  assert.match(state.queries[0].sql, /from submissions s/);
});

test("admin can inspect only eligible group recipients and their acknowledgments", async () => {
  state.responses.push(
    { rows: [{ id: 22, submission_type: "group" }] },
    {
      rows: [{
        recipient_id: 5,
        group_id: 5,
        group_name: "Actual Group",
        leader_name: "Actual Leader",
        members: [{ id: 9, name: "Actual Member" }],
        submitted: false,
        submitted_at: null,
      }],
    }
  );
  const response = createResponse();

  await controller.getAdminAssignmentRecipients(
    { params: { assignmentId: "22" } },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.recipients[0].leader_name, "Actual Leader");
  assert.equal(response.body.recipients[0].submitted, false);
  assert.match(state.queries[1].sql, /course_enrollments/);
  assert.match(state.queries[1].sql, /assignment_groups/);
  assert.match(state.queries[1].sql, /group_members/);
});

test("admin can inspect individual recipients from course enrollment records", async () => {
  state.responses.push(
    { rows: [{ id: 23, submission_type: "individual" }] },
    {
      rows: [{
        recipient_id: 101,
        name: "Enrolled Student",
        email: "enrolled@example.edu",
        submitted: true,
      }],
    }
  );
  const response = createResponse();

  await controller.getAdminAssignmentRecipients(
    { params: { assignmentId: "23" } },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.recipients[0].name, "Enrolled Student");
  assert.equal(response.body.recipients[0].submitted, true);
  assert.match(state.queries[1].sql, /course_enrollments/);
  assert.match(state.queries[1].sql, /individual_submissions/);
  assert.doesNotMatch(state.queries[1].sql, /group_members/);
});

test("monitoring detail endpoints reject malformed and cross-role IDs", async () => {
  const badIdResponse = createResponse();
  await controller.getAdminStudentDetails(
    { params: { studentId: "not-an-id" } },
    badIdResponse
  );
  assert.equal(badIdResponse.statusCode, 400);
  assert.equal(state.queries.length, 0);

  state.responses.push({ rows: [] });
  const missingProfessorResponse = createResponse();
  await controller.getAdminProfessorDetails(
    { params: { professorId: "11" } },
    missingProfessorResponse
  );
  assert.equal(missingProfessorResponse.statusCode, 404);

  state.responses.push({ rows: [] });
  const missingAssignmentResponse = createResponse();
  await controller.getAdminAssignmentRecipients(
    { params: { assignmentId: "404" } },
    missingAssignmentResponse
  );
  assert.equal(missingAssignmentResponse.statusCode, 404);
});
