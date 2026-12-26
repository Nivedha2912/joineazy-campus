const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  allowProfessorAssignmentManagement,
} = require("./assignmentManagement");

function invoke(role) {
  const response = {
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
  let nextCalled = false;

  allowProfessorAssignmentManagement(
    { user: { role } },
    response,
    () => {
      nextCalled = true;
    }
  );

  return { response, nextCalled };
}

test("only professor role can pass assignment write authorization", () => {
  const professor = invoke("professor");
  assert.equal(professor.nextCalled, true);
  assert.equal(professor.response.statusCode, 200);

  for (const role of ["admin", "student"]) {
    const result = invoke(role);
    assert.equal(result.nextCalled, false);
    assert.equal(result.response.statusCode, 403);
  }
});
