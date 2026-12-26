import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ChevronDown,
  ChevronUp,
  Search,
  Users,
} from "lucide-react";
import api from "../services/api";
import DashboardShell from "../components/DashboardShell";
import AssignmentPdfAttachment from "../components/AssignmentPdfAttachment";

function formatDueDate(value) {
  if (!value) return "No deadline";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AdminAssignments() {
  const [assignments, setAssignments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [recipientsByAssignment, setRecipientsByAssignment] = useState({});
  const [recipientsLoading, setRecipientsLoading] = useState({});
  const [recipientsError, setRecipientsError] = useState({});

  const loadAssignments = async () => {
    try {
      const response = await api.get("/assignments");
      setAssignments(response.data.assignments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load platform assignments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const totals = assignments?.reduce(
    (summary, assignment) => {
    if (
      assignment.eligible_count == null ||
      assignment.submitted_count == null
    ) {
      return summary;
    }
      const eligible = Number(assignment.eligible_count);
      const submitted = Number(assignment.submitted_count);
      if (!Number.isFinite(eligible) || !Number.isFinite(submitted)) {
        return summary;
      }

      summary.eligible += eligible;
      summary.submitted += submitted;
      summary.available += 1;
      if (assignment.submission_type === "individual") {
        summary.individual += submitted;
      } else {
        summary.group += submitted;
      }
      return summary;
    },
    { eligible: 0, submitted: 0, individual: 0, group: 0, available: 0 }
  );
  const filteredAssignments = (assignments || []).filter((assignment) => {
    const normalizedSearch = search.trim().toLowerCase();
    const searchable = [
      assignment.title,
      assignment.course_name,
      assignment.course_code,
      assignment.creator_name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (normalizedSearch && !searchable.includes(normalizedSearch)) return false;
    if (
      typeFilter !== "all" &&
      assignment.submission_type !== typeFilter
    ) {
      return false;
    }
    const eligible = Number(assignment.eligible_count);
    const submitted = Number(assignment.submitted_count);
    const countsAvailable =
      assignment.eligible_count != null &&
      assignment.submitted_count != null &&
      Number.isFinite(eligible) &&
      Number.isFinite(submitted);
    if (statusFilter === "submitted" && (!countsAvailable || submitted === 0)) {
      return false;
    }
    if (
      statusFilter === "pending" &&
      (!countsAvailable || eligible <= submitted)
    ) {
      return false;
    }
    return true;
  });

  const toggleRecipients = async (assignmentId, retry = false) => {
    if (expandedId === assignmentId && !retry) {
      setExpandedId(null);
      return;
    }
    setExpandedId(assignmentId);
    if (!retry && recipientsByAssignment[assignmentId]) return;

    setRecipientsLoading((current) => ({ ...current, [assignmentId]: true }));
    setRecipientsError((current) => ({ ...current, [assignmentId]: "" }));
    try {
      const response = await api.get(
        `/dashboard/admin/assignments/${assignmentId}/recipients`
      );
      setRecipientsByAssignment((current) => ({
        ...current,
        [assignmentId]: response.data.recipients || [],
      }));
    } catch (err) {
      setRecipientsError((current) => ({
        ...current,
        [assignmentId]:
          err.response?.data?.message ||
          "Unable to load assignment recipients.",
      }));
    } finally {
      setRecipientsLoading((current) => ({
        ...current,
        [assignmentId]: false,
      }));
    }
  };

  return (
    <DashboardShell role="admin" pageTitle="Assignment Monitoring">
      <div className="space-y-7">
        <section className="glass-card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-300">
              Platform monitoring
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Assignment overview
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Review assignments and submission progress across the platform.
              Academic assignment creation and editing are managed by professors.
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
            <BookOpen size={24} />
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] p-4 text-sm text-rose-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setError("");
                setLoading(true);
                loadAssignments();
              }}
              className="font-semibold underline underline-offset-4"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="glass-card flex min-h-48 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-400/20 border-t-indigo-400" />
              <p className="mt-4 text-sm text-slate-400">
                Loading platform assignments...
              </p>
            </div>
          </div>
        ) : assignments ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {[
                {
                  label: "Assignments",
                  value: assignments.length,
                  icon: ClipboardList,
                  color: "text-indigo-300",
                },
                {
                  label: "Recorded submissions",
                  value:
                    totals?.available === assignments.length
                      ? totals.submitted
                      : "—",
                  icon: CheckCircle2,
                  color: "text-emerald-300",
                },
                {
                  label: "Group submissions",
                  value:
                    totals?.available === assignments.length
                      ? totals.group
                      : "—",
                  icon: Users,
                  color: "text-sky-300",
                },
                {
                  label: "Individual submissions",
                  value:
                    totals?.available === assignments.length
                      ? totals.individual
                      : "—",
                  icon: CheckCircle2,
                  color: "text-teal-300",
                },
                {
                  label: "Pending work",
                  value:
                    totals?.available === assignments.length
                      ? Math.max(0, totals.eligible - totals.submitted)
                      : "—",
                  icon: Clock3,
                  color: "text-amber-300",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <article key={stat.label} className="glass-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-slate-400">{stat.label}</p>
                      <Icon size={19} className={stat.color} />
                    </div>
                    <p className="mt-4 text-3xl font-bold text-white">
                      {stat.value}
                    </p>
                  </article>
                );
              })}
            </section>

            <section>
              <div className="mb-5">
                <h3 className="text-xl font-bold text-white">
                  Platform assignments
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Read-only view of current assignments and recorded completion.
                </p>
              </div>

              <div className="glass-card mb-4 grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_minmax(180px,0.35fr)_minmax(180px,0.35fr)]">
                <label className="relative block">
                  <span className="sr-only">Search assignments</span>
                  <Search
                    size={17}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search title, course, or creator"
                    className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1729] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/40"
                  />
                </label>
                <label>
                  <span className="sr-only">Filter assignment type</span>
                  <select
                    value={typeFilter}
                    onChange={(event) => setTypeFilter(event.target.value)}
                    className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1729] px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
                  >
                    <option value="all">All assignment types</option>
                    <option value="individual">Individual</option>
                    <option value="group">Group</option>
                  </select>
                </label>
                <label>
                  <span className="sr-only">Filter submission progress</span>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1729] px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
                  >
                    <option value="all">All progress</option>
                    <option value="submitted">Has submissions</option>
                    <option value="pending">Has pending work</option>
                  </select>
                </label>
              </div>

              {assignments.length === 0 ? (
                <div className="glass-card p-10 text-center">
                  <ClipboardList
                    size={34}
                    className="mx-auto text-slate-500"
                  />
                  <h4 className="mt-4 font-semibold text-white">
                    No assignments recorded
                  </h4>
                  <p className="mt-2 text-sm text-slate-400">
                    Assignments will appear here when professors create them.
                  </p>
                </div>
              ) : filteredAssignments.length === 0 ? (
                <div className="glass-card p-8 text-center text-sm text-slate-400">
                  No assignments match the selected filters.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAssignments.map((assignment) => {
                    const eligible = Number(assignment.eligible_count);
                    const submitted = Number(assignment.submitted_count);
                    const countsAvailable =
                      assignment.eligible_count != null &&
                      assignment.submitted_count != null &&
                      Number.isFinite(eligible) &&
                      Number.isFinite(submitted);
                    const pending = countsAvailable
                      ? Math.max(0, eligible - submitted)
                      : null;
                    const progress =
                      countsAvailable && eligible > 0
                        ? Math.min(100, Math.round((submitted / eligible) * 100))
                        : null;
                    const isExpanded = expandedId === assignment.id;

                    return (
                      <article
                        key={assignment.id}
                        className="glass-card p-5 sm:p-6"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-lg font-semibold text-white">
                                {assignment.title}
                              </h4>
                              <span className="rounded-full border border-indigo-300/20 bg-indigo-300/10 px-2.5 py-1 text-[10px] font-semibold capitalize text-indigo-200">
                                {assignment.submission_type || "group"}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-400">
                              {assignment.course_name
                                ? `${assignment.course_code || ""} ${assignment.course_name}`.trim()
                                : "Legacy assignment without a course"}
                              {assignment.professor_name
                                ? ` · ${assignment.professor_name}`
                                : ""}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Creator: {assignment.creator_name || "Unavailable"}
                            </p>
                          </div>
                          <p className="inline-flex shrink-0 items-center gap-2 text-xs text-slate-400">
                            <CalendarDays size={15} className="text-indigo-300" />
                            {formatDueDate(assignment.due_date)}
                          </p>
                        </div>

                        {assignment.description && (
                          <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-400">
                            {assignment.description}
                          </p>
                        )}

                        <AssignmentPdfAttachment
                          url={assignment.onedrive_link}
                          title={assignment.title}
                        />

                        <div className="mt-5 grid gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-[1fr_auto] sm:items-center">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="text-slate-300">
                                {countsAvailable
                                  ? `${submitted} submitted · ${pending} pending`
                                  : "Submission totals unavailable"}
                              </span>
                              <span className="text-slate-500">
                                {countsAvailable
                                  ? `${eligible} eligible`
                                  : "No recipient totals"}
                              </span>
                            </div>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                              {progress !== null && (
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400"
                                  style={{ width: `${progress}%` }}
                                />
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <p className="inline-flex items-center gap-2 text-xs capitalize text-slate-400">
                              {assignment.submission_type === "individual" ? (
                                <ClipboardList size={15} />
                              ) : (
                                <Users size={15} />
                              )}
                              {assignment.assigned_to_all
                                ? "All groups"
                                : assignment.group_ids?.length
                                  ? `${assignment.group_ids.length} selected groups`
                                  : assignment.course_id
                                    ? "Course groups"
                                    : "Selected groups unavailable"}
                            </p>
                            <span className="text-xs font-medium text-cyan-200">
                              {progress === null ? "Progress unavailable" : `${progress}% complete`}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-white/[0.08] pt-4">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => toggleRecipients(assignment.id)}
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-slate-200 hover:border-cyan-300/20 hover:text-white"
                          >
                            {isExpanded ? "Hide recipients" : "Inspect recipients"}
                            {isExpanded ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                          {isExpanded && (
                            <div className="mt-4">
                              {recipientsLoading[assignment.id] ? (
                                <p className="text-sm text-slate-400">
                                  Loading eligible recipients…
                                </p>
                              ) : recipientsError[assignment.id] ? (
                                <div
                                  role="alert"
                                  className="flex flex-wrap items-center justify-between gap-3 text-sm text-rose-300"
                                >
                                  <span>{recipientsError[assignment.id]}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleRecipients(assignment.id, true)
                                    }
                                    className="font-semibold underline underline-offset-4"
                                  >
                                    Retry
                                  </button>
                                </div>
                              ) : recipientsByAssignment[assignment.id]?.length ? (
                                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                                  {recipientsByAssignment[assignment.id].map(
                                    (recipient) => (
                                      <div
                                        key={recipient.recipient_id}
                                        className="rounded-lg border border-white/[0.07] bg-white/[0.035] p-3"
                                      >
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-200">
                                              {recipient.group_name || recipient.name}
                                            </p>
                                            <p className="mt-1 truncate text-xs text-slate-500">
                                              {recipient.group_name
                                                ? `Leader: ${recipient.leader_name || "Unavailable"}`
                                                : recipient.email}
                                            </p>
                                          </div>
                                          <span
                                            className={`shrink-0 rounded-full px-2 py-1 text-[11px] ${
                                              recipient.submitted
                                                ? "bg-emerald-400/10 text-emerald-300"
                                                : "bg-amber-400/10 text-amber-200"
                                            }`}
                                          >
                                            {recipient.submitted ? "Submitted" : "Pending"}
                                          </span>
                                        </div>
                                        {recipient.group_name &&
                                          recipient.members?.length > 0 && (
                                            <p className="mt-2 text-xs text-slate-500">
                                              Members:{" "}
                                              {recipient.members
                                                .map((member) => member.name)
                                                .join(", ")}
                                            </p>
                                          )}
                                      </div>
                                    )
                                  )}
                                </div>
                              ) : (
                                <p className="text-sm text-slate-500">
                                  No eligible recipients are associated with this assignment.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {totals && totals.eligible > 0 && (
              <p className="inline-flex items-center gap-2 text-xs text-slate-500">
                <Clock3 size={14} />
                {Math.max(0, totals.eligible - totals.submitted)} submission
                opportunities pending across current assignment recipients.
              </p>
            )}
          </>
        ) : (
          <div className="glass-card p-8 text-center text-sm text-slate-400">
            Assignment data is unavailable.
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default AdminAssignments;
