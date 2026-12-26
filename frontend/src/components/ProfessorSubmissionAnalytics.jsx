import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Users } from "lucide-react";

function Metric({ label, value, detail }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {detail && <p className="mt-1 text-[11px] text-slate-500">{detail}</p>}
    </div>
  );
}

function ProfessorSubmissionAnalytics({ type, assignments = [] }) {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(
    assignments[0] ? String(assignments[0].id) : ""
  );
  const isGroup = type === "group";
  const assignmentLabel = isGroup ? "group" : "individual";
  const heading = isGroup
    ? "Group Assignment Analytics"
    : "Individual Assignment Analytics";
  const selectedAssignment = assignments.find(
    (assignment) => String(assignment.id) === selectedAssignmentId
  );
  const totals = assignments.reduce(
    (result, assignment) => ({
      eligible: result.eligible + Number(assignment.eligible_count || 0),
      submitted: result.submitted + Number(assignment.submitted_count || 0),
      pending: result.pending + Number(assignment.pending_count || 0),
    }),
    { eligible: 0, submitted: 0, pending: 0 }
  );
  const uniqueRecipientIds = new Set();
  let recipientDataAvailable = true;
  for (const assignment of assignments) {
    if (!Array.isArray(assignment.recipients)) {
      recipientDataAvailable = false;
      continue;
    }
    for (const recipient of assignment.recipients) {
      if (recipient.id != null) uniqueRecipientIds.add(String(recipient.id));
    }
  }
  const completion = totals.eligible
    ? Math.round((totals.submitted / totals.eligible) * 100)
    : null;
  const chartData = assignments
    .filter((assignment) => Number(assignment.eligible_count) > 0)
    .map((assignment) => ({
      assignment_id: String(assignment.id),
      label: `${assignment.course_code} · ${assignment.title}`,
      submitted: Number(assignment.submitted_count),
      pending: Number(assignment.pending_count),
    }));

  const selectChartEntry = (entry) => {
    const point =
      entry?.activePayload?.[0]?.payload ||
      entry?.payload ||
      (entry?.assignment_id ? entry : undefined) ||
      entry?.[0]?.payload;
    if (point?.assignment_id) setSelectedAssignmentId(point.assignment_id);
  };

  const recipients = selectedAssignment?.recipients || [];

  return (
    <section className="space-y-6">
      <div>
        <h3 className="text-lg font-bold">{heading}</h3>
        <p className="mt-1 text-sm text-slate-400">
          Progress is calculated from actual{" "}
          {isGroup ? "eligible groups and group acknowledgments" : "course enrollments and individual submissions"}.
          Unique recipients are deduplicated; submitted and pending totals count assignment-recipient slots.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <Metric label={`${isGroup ? "Group" : "Individual"} assignments`} value={assignments.length} />
        <Metric
          label={isGroup ? "Unique eligible groups" : "Unique eligible students"}
          value={recipientDataAvailable ? uniqueRecipientIds.size : "—"}
        />
        <Metric
          label={isGroup ? "Eligible group submissions" : "Eligible student submissions"}
          value={totals.eligible}
        />
        <Metric label="Submitted" value={totals.submitted} />
        <Metric label="Pending" value={totals.pending} />
        <Metric label="Completion" value={completion == null ? "—" : `${completion}%`} />
      </div>

      {assignments.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-slate-400">
          No {assignmentLabel} assignments have been created for your courses yet.
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
          <article className="glass-card min-w-0 p-5 sm:p-6">
            <h4 className="font-semibold text-white">Submission progress by assignment</h4>
            {chartData.length ? (
              <div role="img" aria-label={`${heading} submitted and pending recipient progress`} className="mt-4">
                <ResponsiveContainer width="100%" height={Math.max(250, chartData.length * 54)}>
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
                    barCategoryGap="22%"
                    onClick={selectChartEntry}
                  >
                    <CartesianGrid stroke="#ffffff12" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                      axisLine={{ stroke: "#334155" }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={145}
                      tick={{ fill: "#cbd5e1", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#ffffff08" }}
                      contentStyle={{
                        background: "#10182b",
                        border: "1px solid #334155",
                        borderRadius: 10,
                        color: "#e2e8f0",
                      }}
                    />
                    <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
                    <Bar
                      dataKey="submitted"
                      stackId="submissions"
                      fill="#34d399"
                      name="Submitted"
                      cursor="pointer"
                      onClick={selectChartEntry}
                    />
                    <Bar
                      dataKey="pending"
                      stackId="submissions"
                      fill="#fbbf24"
                      name="Pending"
                      cursor="pointer"
                      radius={[0, 5, 5, 0]}
                      onClick={selectChartEntry}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-400">
                Assignments exist, but there are no eligible recipients to chart.
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {assignments.map((assignment) => (
                <button
                  key={assignment.id}
                  type="button"
                  onClick={() => setSelectedAssignmentId(String(assignment.id))}
                  aria-pressed={selectedAssignmentId === String(assignment.id)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                    selectedAssignmentId === String(assignment.id)
                      ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-100"
                      : "border-white/10 text-slate-300 hover:bg-white/[0.05]"
                  }`}
                >
                  <span className="block font-medium">{assignment.title}</span>
                  <span className="mt-1 block text-slate-500">
                    {assignment.course_code} · {assignment.course_name}
                  </span>
                </button>
              ))}
            </div>
          </article>

          <article className="glass-card min-w-0 p-5 sm:p-6">
            {!selectedAssignment ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Select an assignment to view its recipient status.
              </p>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-indigo-500/15 p-3 text-indigo-300">
                    {isGroup ? <Users size={20} /> : <CheckCircle2 size={20} />}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-white">{selectedAssignment.title}</h4>
                    <p className="mt-1 text-sm text-cyan-200">
                      {selectedAssignment.course_name} · {selectedAssignment.course_code}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Deadline: {selectedAssignment.due_date
                        ? new Date(selectedAssignment.due_date).toLocaleString()
                        : "Unavailable"}
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <Metric label={isGroup ? "Eligible groups" : "Eligible students"} value={selectedAssignment.eligible_count} />
                  <Metric label="Submitted" value={selectedAssignment.submitted_count} />
                  <Metric label="Pending" value={selectedAssignment.pending_count} />
                </div>
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Completion</span>
                    <span className="font-semibold text-white">
                      {selectedAssignment.progress_percentage == null
                        ? "—"
                        : `${selectedAssignment.progress_percentage}%`}
                    </span>
                  </div>
                  {selectedAssignment.progress_percentage != null && (
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${selectedAssignment.progress_percentage}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="mt-5 border-t border-white/10 pt-4">
                  <h5 className="text-sm font-semibold text-slate-200">
                    {isGroup ? "Eligible groups and leaders" : "Enrolled students"}
                  </h5>
                  {recipients.length ? (
                    <ul className="mt-3 max-h-[26rem] space-y-2 overflow-y-auto">
                      {recipients.map((recipient) => (
                        <li
                          key={recipient.id}
                          className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm text-slate-200">
                              {isGroup ? recipient.group_name : recipient.name}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">
                              {isGroup
                                ? `Leader: ${recipient.leader_name || "Unavailable"}`
                                : [recipient.student_id, recipient.email].filter(Boolean).join(" · ")}
                            </span>
                          </span>
                          <span className={`shrink-0 text-xs font-medium ${recipient.submitted ? "text-emerald-300" : "text-amber-300"}`}>
                            {recipient.submitted ? "Submitted" : "Pending"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 rounded-lg border border-dashed border-white/10 p-4 text-sm text-slate-400">
                      No eligible {isGroup ? "groups" : "students"} are currently available for this assignment.
                    </p>
                  )}
                </div>
              </>
            )}
          </article>
        </div>
      )}
    </section>
  );
}

export default ProfessorSubmissionAnalytics;
