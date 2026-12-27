import assert from "node:assert/strict";
import { test } from "node:test";
import { getDeadlineInfo } from "./deadline.js";

const now = new Date(2026, 11, 25, 12);

test("deadline labels distinguish overdue, today, and tomorrow", () => {
  assert.equal(
    getDeadlineInfo(new Date(2026, 11, 25, 11), { now }).label,
    "Overdue"
  );
  assert.equal(
    getDeadlineInfo(new Date(2026, 11, 25, 18), { now }).label,
    "Due today"
  );
  assert.equal(
    getDeadlineInfo(new Date(2026, 11, 26, 18), { now }).label,
    "Due tomorrow"
  );
});

test("date-only deadlines remain due today for the full calendar day", () => {
  assert.deepEqual(
    getDeadlineInfo("2026-12-25", { now }),
    { label: "Due today", tone: "urgent" }
  );
  assert.deepEqual(
    getDeadlineInfo("2026-12-24", { now }),
    { label: "Overdue", tone: "urgent" }
  );
});

test("deadline labels calculate remaining days and tone", () => {
  assert.deepEqual(
    getDeadlineInfo(new Date(2026, 11, 27, 18), { now }),
    { label: "2 days left", tone: "approaching" }
  );
  assert.deepEqual(
    getDeadlineInfo(new Date(2026, 11, 29, 18), { now }),
    { label: "4 days left", tone: "approaching" }
  );
  assert.deepEqual(
    getDeadlineInfo(new Date(2026, 11, 30, 18), { now }),
    { label: "5 days left", tone: "neutral" }
  );
});

test("completed assignments stay green regardless of their deadline", () => {
  assert.deepEqual(
    getDeadlineInfo(new Date(2026, 11, 20), { now, completed: true }),
    { label: "Submitted", tone: "completed" }
  );
});
