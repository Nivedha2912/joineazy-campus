const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function getDeadlineInfo(
  dueDate,
  { now = new Date(), completed = false } = {}
) {
  if (completed) {
    return { label: "Submitted", tone: "completed" };
  }

  if (!dueDate) {
    return { label: "No deadline", tone: "neutral" };
  }

  const dateOnly =
    typeof dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dueDate);
  const dateParts = dateOnly ? dueDate.split("-").map(Number) : null;
  const dueAt = dateOnly
    ? new Date(dateParts[0], dateParts[1] - 1, dateParts[2])
    : new Date(dueDate);

  if (
    Number.isNaN(dueAt.getTime()) ||
    (dateOnly &&
      (dueAt.getFullYear() !== dateParts[0] ||
        dueAt.getMonth() !== dateParts[1] - 1 ||
        dueAt.getDate() !== dateParts[2]))
  ) {
    return { label: "Due date unavailable", tone: "neutral" };
  }

  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = Date.UTC(
    dueAt.getFullYear(),
    dueAt.getMonth(),
    dueAt.getDate()
  );
  const daysLeft = Math.round((dueDay - today) / MILLISECONDS_PER_DAY);

  if (daysLeft < 0 || (!dateOnly && dueAt.getTime() < now.getTime())) {
    return { label: "Overdue", tone: "urgent" };
  }

  if (daysLeft === 0) {
    return { label: "Due today", tone: "urgent" };
  }

  if (daysLeft === 1) {
    return { label: "Due tomorrow", tone: "approaching" };
  }

  return {
    label: `${daysLeft} days left`,
    tone: daysLeft <= 4 ? "approaching" : "neutral",
  };
}
