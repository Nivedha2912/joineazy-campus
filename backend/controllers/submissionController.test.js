const assert = require("node:assert/strict");
const { beforeEach, test } = require("node:test");

const state = {};

const client = {
  release() {},
  async query(sql, values = []) {
    const query = sql.replace(/\s+/g, " ").trim().toLowerCase();
    state.queries.push({ query, values });

    if (["begin", "commit", "rollback"].includes(query)) {
      return { rows: [] };
    }

    if (query.startsWith("select id, course_id, submission_type")) {
      return { rows: state.assignment ? [state.assignment] : [] };
    }

    if (query.includes("from group_members gm inner join groups g")) {
      return { rows: state.group ? [state.group] : [] };
    }

    if (query.includes("from course_enrollments")) {
      return { rows: state.enrolled ? [{ "?column?": 1 }] : [] };
    }

    if (query.includes("from assignment_groups")) {
      return {
        rows: state.groupAssigned
          ? [{ group_id: state.groupTargetId ?? state.group.group_id }]
          : [],
      };
    }

    if (query.startsWith("insert into individual_submissions")) {
      return {
        rows: state.duplicateIndividual
          ? []
          : [{ assignment_id: values[0], student_id: values[1] }],
      };
    }

    if (query.startsWith("insert into submissions")) {
      return {
        rows: state.duplicateGroup
          ? []
          : [{
              assignment_id: values[0],
              group_id: values[1],
              confirmed_by: values[2],
            }],
      };
    }

    throw new Error(`Unexpected query in submission controller test: ${query}`);
  },
};

const mockPool = {
  connect: async () => client,
  async query(sql) {
    state.recordQuery = sql.replace(/\s+/g, " ").trim().toLowerCase();
    return { rows: state.recordRows || [] };
  },
};

const poolPath = require.resolve("../config/db");
const controllerPath = require.resolve("./submissionController");
const originalPoolModule = require.cache[poolPath];

require.cache[poolPath] = {
  id: poolPath,
  filename: poolPath,
  loaded: true,
  exports: mockPool,
};
delete require.cache[controllerPath];
const { confirmSubmission, getSubmissionRecords } = require(controllerPath);
delete require.cache[controllerPath];

if (originalPoolModule) {
  require.cache[poolPath] = originalPoolModule;
} else {
  delete require.cache[poolPath];
}

beforeEach(() => {
  Object.assign(state, {
    assignment: {
      id: 42,
      course_id: 5,
      submission_type: "individual",
      assigned_to_all: false,
    },
    group: { group_id: 9, created_by: 7 },
    enrolled: true,
    groupAssigned: false,
    groupTargetId: null,
    duplicateIndividual: false,
    duplicateGroup: false,
    recordRows: [],
    recordQuery: "",
    queries: [],
  });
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

async function confirm(userId = 7) {
  const response = createResponse();
  await confirmSubmission(
    { params: { assignmentId: "42" }, user: { id: userId } },
    response
  );
  return response;
}

test("individual submission does not require group membership and records the student", async () => {
  state.group = null;

  const response = await confirm();

  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body.submission, {
    assignment_id: 42,
    student_id: 7,
  });
  assert.equal(
    state.queries.some((entry) =>
      entry.query.includes("from group_members gm inner join groups g")
    ),
    false
  );
});

test("individual submission requires course enrollment", async () => {
  state.enrolled = false;

  const response = await confirm();

  assert.equal(response.statusCode, 403);
  assert.equal(
    state.queries.some((entry) =>
      entry.query.startsWith("insert into individual_submissions")
    ),
    false
  );
});

test("non-leader receives 403 for a group assignment", async () => {
  state.assignment.submission_type = "group";
  state.group.created_by = 8;

  const response = await confirm();

  assert.equal(response.statusCode, 403);
  assert.equal(
    state.queries.some((entry) => entry.query.startsWith("insert into submissions")),
    false
  );
});

test("course group leader can confirm when enrolled", async () => {
  state.assignment.submission_type = "group";

  const response = await confirm();

  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body.submission, {
    assignment_id: 42,
    group_id: 9,
    confirmed_by: 7,
  });
});

test("legacy group assignment remains available to its assigned group", async () => {
  state.assignment.course_id = null;
  state.assignment.submission_type = "group";
  state.assignment.assigned_to_all = false;
  state.groupAssigned = true;

  const response = await confirm();

  assert.equal(response.statusCode, 201);
});

test("course group assignment rejects an enrolled leader outside its selected targets", async () => {
  state.assignment.submission_type = "group";
  state.groupAssigned = true;
  state.groupTargetId = 10;

  const response = await confirm();

  assert.equal(response.statusCode, 403);
  assert.equal(
    state.queries.some((entry) =>
      entry.query.startsWith("insert into submissions")
    ),
    false
  );
});

test("duplicate individual submission returns 409", async () => {
  state.duplicateIndividual = true;

  const response = await confirm();

  assert.equal(response.statusCode, 409);
});

test("admin submission records include group and individual submissions", async () => {
  state.recordRows = [
    { submission_id: 12, submission_type: "group" },
    { submission_id: 12, submission_type: "individual" },
  ];
  const response = createResponse();

  await getSubmissionRecords({}, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.submissions, state.recordRows);
  assert.match(state.recordQuery, /union all/);
  assert.match(state.recordQuery, /where a\.submission_type = 'group'/);
  assert.match(state.recordQuery, /where a\.submission_type = 'individual'/);
});
