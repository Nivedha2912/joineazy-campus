const assert = require("node:assert/strict");
const { test } = require("node:test");

const state = {
  queryCount: 0,
  readQueries: [],
  connectCount: 0,
  courseOwned: true,
  eligibleGroupIds: [3],
  writeQueries: [],
  existingAssignment: null,
};
const client = {
  release() {},
  async query(sql, values = []) {
    const query = sql.replace(/\s+/g, " ").trim().toLowerCase();
    state.writeQueries.push({ query, values });

    if (["begin", "commit", "rollback"].includes(query)) {
      return { rows: [] };
    }
    if (query.startsWith("select a.*, c.professor_id")) {
      return {
        rows: state.existingAssignment ? [state.existingAssignment] : [],
      };
    }
    if (query.startsWith("select id from courses")) {
      return { rows: state.courseOwned ? [{ id: values[0] }] : [] };
    }
    if (query.startsWith("select g.id from groups")) {
      return {
        rows: state.eligibleGroupIds
          .filter((id) => values[1].includes(id))
          .map((id) => ({ id })),
      };
    }
    if (query.startsWith("insert into assignments")) {
      return { rows: [{ id: 88 }] };
    }
    if (query.startsWith("update assignments")) {
      return {
        rows: [{ id: 33, onedrive_link: values[3] }],
      };
    }
    if (query.startsWith("insert into assignment_groups")) {
      return { rows: [] };
    }
    throw new Error(`Unexpected write query in assignment test: ${query}`);
  },
};
const mockPool = {
  async query(sql) {
    state.queryCount += 1;
    state.readQueries.push(sql);
    if (sql.includes("FROM assignments a")) {
      return {
        rows: [{
          id: 33,
          title: "Existing assignment",
          onedrive_link: "https://1drv.ms/example.pdf",
          submission_type: "group",
          eligible_count: 2,
          submitted_count: 1,
        }],
      };
    }
    throw new Error(`Unexpected query: ${sql}`);
  },
  async connect() {
    state.connectCount += 1;
    state.writeQueries = [];
    return client;
  },
};

const poolPath = require.resolve("../config/db");
const controllerPath = require.resolve("./assignmentController");
const originalPoolModule = require.cache[poolPath];

require.cache[poolPath] = {
  id: poolPath,
  filename: poolPath,
  loaded: true,
  exports: mockPool,
};
delete require.cache[controllerPath];
const {
  createAssignment,
  getAssignments,
  updateAssignment,
} = require(controllerPath);
delete require.cache[controllerPath];

if (originalPoolModule) {
  require.cache[poolPath] = originalPoolModule;
} else {
  delete require.cache[poolPath];
}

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

test("admin can read platform assignments with submission totals", async () => {
  state.queryCount = 0;
  state.readQueries = [];
  const response = createResponse();

  await getAssignments({ user: { id: 1, role: "admin" } }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.assignments[0].eligible_count, 2);
  assert.equal(response.body.assignments[0].submitted_count, 1);
  assert.equal(
    response.body.assignments[0].onedrive_link,
    "https://1drv.ms/example.pdf"
  );
  assert.equal(state.queryCount, 1);
});

test("student assignment list scopes course work by enrollment and group eligibility", async () => {
  state.readQueries = [];
  const response = createResponse();

  await getAssignments({ user: { id: 42, role: "student" } }, response);

  assert.equal(response.statusCode, 200);
  assert.match(state.readQueries[0], /a\.submission_type = 'individual'\s+AND ce\.student_id IS NOT NULL/);
  assert.match(state.readQueries[0], /a\.submission_type = 'group'\s+AND EXISTS/);
  assert.match(state.readQueries[0], /leader_enrollment\.student_id = eligible_group\.created_by/);
  assert.match(state.readQueries[0], /targets\.group_id = eligible_group\.id/);
  assert.match(state.readQueries[0], /a\.course_id IS NULL\s+AND\s+\(\s*a\.assigned_to_all = TRUE\s+OR gm\.user_id IS NOT NULL/);
  assert.doesNotMatch(state.readQueries[0], /OR ce\.student_id IS NOT NULL\s+ORDER BY/);
});

test("professor assignment list is limited to owned courses or professor-owned course-less work", async () => {
  state.readQueries = [];
  const response = createResponse();

  await getAssignments(
    { user: { id: 7, role: "professor" } },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.match(state.readQueries[0], /c\.professor_id = \$1/);
  assert.match(state.readQueries[0], /a\.course_id IS NULL\s+AND a\.professor_id = \$1/);
});

test("admin cannot create or edit assignments through controller handlers", async () => {
  state.connectCount = 0;
  const createResponseObject = createResponse();
  const updateResponseObject = createResponse();

  await createAssignment(
    { user: { id: 1, role: "admin" }, body: {} },
    createResponseObject
  );
  await updateAssignment(
    { user: { id: 1, role: "admin" }, params: { assignmentId: "33" }, body: {} },
    updateResponseObject
  );

  assert.equal(createResponseObject.statusCode, 403);
  assert.equal(updateResponseObject.statusCode, 403);
  assert.equal(state.connectCount, 0);
});

test("professor cannot edit an Admin-created course-less legacy assignment", async () => {
  state.existingAssignment = {
    id: 33,
    course_id: null,
    professor_id: null,
    course_professor_id: null,
  };
  const response = createResponse();

  await updateAssignment(
    {
      user: { id: 7, role: "professor" },
      params: { assignmentId: "33" },
      body: {
        title: "Changed title",
        due_date: "2027-01-01T12:00:00.000Z",
        onedrive_link: "https://example.com/resource",
      },
    },
    response
  );

  assert.equal(response.statusCode, 403);
  assert.equal(
    state.writeQueries.some((entry) =>
      entry.query.startsWith("update assignments")
    ),
    false
  );
  state.existingAssignment = null;
});

test("professor can create a group assignment for selected eligible groups", async () => {
  const response = createResponse();

  await createAssignment(
    {
      user: { id: 7, role: "professor" },
      body: {
        title: "Group work",
        description: "Team assignment",
        due_date: "2027-01-01T12:00:00.000Z",
        onedrive_link: "https://example.com/resource",
        course_id: 5,
        submission_type: "group",
        group_ids: [3],
      },
    },
    response
  );

  assert.equal(response.statusCode, 201);
  const targetInsert = state.writeQueries.find((entry) =>
    entry.query.startsWith("insert into assignment_groups")
  );
  assert.deepEqual(targetInsert.values, [88, [3]]);
  const assignmentInsert = state.writeQueries.find((entry) =>
    entry.query.startsWith("insert into assignments")
  );
  assert.match(assignmentInsert.query, /onedrive_link/);
  assert.equal(assignmentInsert.values[3], "https://example.com/resource");
  assert.match(
    state.writeQueries.find((entry) => entry.query.startsWith("select g.id from groups"))
      .query,
    /course_enrollments/
  );
});

test("professor cannot target a group without an enrolled course leader", async () => {
  state.eligibleGroupIds = [];
  const response = createResponse();

  await createAssignment(
    {
      user: { id: 7, role: "professor" },
      body: {
        title: "Group work",
        due_date: "2027-01-01T12:00:00.000Z",
        onedrive_link: "https://example.com/resource",
        course_id: 5,
        submission_type: "group",
        group_ids: [99],
      },
    },
    response
  );

  assert.equal(response.statusCode, 400);
  assert.equal(
    state.writeQueries.some((entry) =>
      entry.query.startsWith("insert into assignments")
    ),
    false
  );
  state.eligibleGroupIds = [3];
});

test("professor can update an owned assignment PDF link", async () => {
  state.existingAssignment = {
    id: 33,
    course_id: 5,
    professor_id: 7,
    course_professor_id: 7,
  };
  const response = createResponse();

  await updateAssignment(
    {
      user: { id: 7, role: "professor" },
      params: { assignmentId: "33" },
      body: {
        title: "Existing assignment",
        description: "Updated assignment",
        due_date: "2027-01-01T12:00:00.000Z",
        onedrive_link: "https://1drv.ms/example.pdf",
      },
    },
    response
  );

  assert.equal(response.statusCode, 200);
  const update = state.writeQueries.find((entry) =>
    entry.query.startsWith("update assignments")
  );
  assert.equal(update.values[3], "https://1drv.ms/example.pdf");
  assert.match(update.query, /c\.professor_id = \$6/);
  state.existingAssignment = null;
});
