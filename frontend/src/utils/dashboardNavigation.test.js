import assert from "node:assert/strict";
import { test } from "node:test";
import { getActiveDashboardPage } from "./dashboardNavigation.js";

test("student navigation follows groups, course details, and dashboard anchors", () => {
  assert.equal(
    getActiveDashboardPage("student", { pathname: "/groups", hash: "" }),
    "groups"
  );
  assert.equal(
    getActiveDashboardPage("student", {
      pathname: "/student/courses/15",
      hash: "",
    }),
    "courses"
  );
  assert.equal(
    getActiveDashboardPage("student", {
      pathname: "/student-dashboard",
      hash: "#assignments",
    }),
    "assignments"
  );
  assert.equal(
    getActiveDashboardPage("student", {
      pathname: "/student-dashboard",
      hash: "",
    }),
    "dashboard"
  );
});

test("admin and professor navigation reflects their current route or anchor", () => {
  assert.equal(
    getActiveDashboardPage("admin", {
      pathname: "/admin-assignments",
      hash: "",
    }),
    "assignments"
  );
  assert.equal(
    getActiveDashboardPage("admin", {
      pathname: "/admin-students",
      hash: "",
    }),
    "students"
  );
  assert.equal(
    getActiveDashboardPage("admin", {
      pathname: "/admin-professors",
      hash: "",
    }),
    "professors"
  );
  assert.equal(
    getActiveDashboardPage("admin", {
      pathname: "/admin-dashboard",
      hash: "",
    }),
    "dashboard"
  );
  assert.equal(
    getActiveDashboardPage("professor", {
      pathname: "/professor-dashboard",
      hash: "#courses",
    }),
    "courses"
  );
  assert.equal(
    getActiveDashboardPage("professor", {
      pathname: "/professor-dashboard",
      hash: "#assignments",
    }),
    "assignments"
  );
  assert.equal(
    getActiveDashboardPage("professor", {
      pathname: "/professor-dashboard",
      hash: "#individual-analytics",
    }),
    "individual-analytics"
  );
  assert.equal(
    getActiveDashboardPage("professor", {
      pathname: "/professor-dashboard",
      hash: "#group-analytics",
    }),
    "group-analytics"
  );
  assert.equal(
    getActiveDashboardPage("professor", {
      pathname: "/professor-courses",
      hash: "",
    }),
    "courses"
  );
  assert.equal(
    getActiveDashboardPage("professor", {
      pathname: "/professor-assignments",
      hash: "",
    }),
    "assignments"
  );
});
