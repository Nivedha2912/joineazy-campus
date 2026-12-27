import { useEffect, useMemo, useState } from "react";
import { GraduationCap, Search, Users } from "lucide-react";
import api from "../services/api";
import DashboardShell from "../components/DashboardShell";

function formatDate(value) {
  if (!value) return "No recorded submissions";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg border border-white/[0.07] bg-white/[0.035] p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value ?? "—"}</p>
    </div>
  );
}

function Progress({ value, label }) {
  if (value == null) {
    return <span className="text-sm text-slate-500">No assigned work</span>;
  }
  const percentage = Math.max(0, Math.min(100, Number(value)));
  return (
    <div className="min-w-32">
      <div className="mb-1 flex justify-between gap-3 text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-medium text-white">{percentage}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label={label}
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function StudentDetails({ details }) {
  if (!details) return null;
  return (
    <div className="mt-5 grid gap-5 border-t border-white/10 pt-5 xl:grid-cols-2">
      <section>
        <h4 className="font-semibold text-white">Enrolled courses</h4>
        {details.courses.length ? (
          <ul className="mt-3 space-y-2">
            {details.courses.map((course) => (
              <li
                key={course.id}
                className="rounded-lg bg-white/[0.04] px-3 py-2 text-sm"
              >
                <span className="font-medium text-slate-200">
                  {course.course_code}
                </span>
                <span className="ml-2 text-slate-400">{course.course_name}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-500">No enrolled courses.</p>
        )}
        <h4 className="mt-5 font-semibold text-white">Group membership</h4>
        {details.groups.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {details.groups.map((group) => (
              <li
                key={group.id}
                className="rounded-full border border-indigo-300/15 bg-indigo-300/[0.07] px-3 py-1.5 text-xs text-indigo-100"
              >
                {group.group_name} · {group.is_leader ? "Leader" : "Member"}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-500">No group membership.</p>
        )}
      </section>

      <section>
        <h4 className="font-semibold text-white">Assigned work</h4>
        {details.assignments.length ? (
          <div className="mt-3 space-y-2">
            {details.assignments.map((assignment) => (
              <article
                key={assignment.id}
                className="rounded-lg border border-white/[0.07] bg-white/[0.035] p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-white">
                      {assignment.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {assignment.course_name
                        ? `${assignment.course_code || ""} ${assignment.course_name}`.trim()
                        : "Legacy assignment"}
                      {assignment.group_names?.length
                        ? ` · ${assignment.group_names.join(", ")}`
                        : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      assignment.submitted
                        ? "bg-emerald-400/10 text-emerald-300"
                        : "bg-amber-400/10 text-amber-200"
                    }`}
                  >
                    {assignment.submitted ? "Submitted" : "Pending"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {assignment.submission_type === "group"
                    ? "Group"
                    : "Individual"}{" "}
                  · Due {formatDate(assignment.due_date)}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No assigned work is recorded for this student.
          </p>
        )}
      </section>
    </div>
  );
}

function ProfessorDetails({ details }) {
  if (!details) return null;
  return (
    <div className="mt-5 space-y-5 border-t border-white/10 pt-5">
      {details.courses.length === 0 &&
        details.unassociated_assignments.length === 0 && (
          <p className="text-sm text-slate-500">
            No courses or professor-owned assignments are recorded.
          </p>
        )}
      {details.courses.map((course) => (
        <section
          key={course.id}
          className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="font-semibold text-white">{course.course_name}</h4>
              <p className="mt-1 text-xs text-slate-500">
                {course.course_code} · {course.student_count} enrolled students
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">
                {course.assignments.length} assignments
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {course.submitted_count} submitted · {course.pending_count} pending
              </p>
            </div>
          </div>
          <div className="mt-3">
            <Progress value={course.completion_percentage} label="Course completion" />
          </div>
          {course.assignments.length ? (
            <div className="mt-4 space-y-3">
              {course.assignments.map((assignment) => (
                <div
                  key={assignment.assignment_id}
                  className="grid gap-3 border-t border-white/[0.07] pt-3 md:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">
                      {assignment.title}
                    </p>
                    <p className="mt-1 text-xs capitalize text-slate-500">
                      {assignment.submission_type} · {formatDate(assignment.due_date)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span>{assignment.submitted_count} submitted</span>
                    <span>{assignment.pending_count} pending</span>
                    <Progress
                      value={assignment.completion_percentage}
                      label="Assignment completion"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No assignments recorded for this course.
            </p>
          )}
        </section>
      ))}

      {details.unassociated_assignments.length > 0 && (
        <section className="rounded-xl border border-amber-300/10 bg-amber-300/[0.035] p-4">
          <h4 className="font-semibold text-white">
            Professor-owned assignments without a course
          </h4>
          <div className="mt-3 space-y-3">
            {details.unassociated_assignments.map((assignment) => (
              <div
                key={assignment.assignment_id}
                className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-3"
              >
                <p className="text-sm text-slate-200">{assignment.title}</p>
                <span className="text-xs text-slate-400">
                  {assignment.submission_type} · {formatDate(assignment.due_date)} ·{" "}
                  {assignment.submitted_count} submitted · {assignment.pending_count} pending
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function AdminPeopleMonitoring({ type }) {
  const isStudentView = type === "students";
  const [records, setRecords] = useState(null);
  const [loadedType, setLoadedType] = useState(null);
  const loading = loadedType !== type;
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const loadRecords = async () => {
    setLoadedType(null);
    setError("");
    setRecords(null);
    setSelectedId(null);
    setDetails(null);
    try {
      const response = await api.get(
        isStudentView
          ? "/dashboard/admin/students"
          : "/dashboard/admin/professors"
      );
      setRecords(
        isStudentView
          ? response.data.students || []
          : response.data.professors || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to load ${isStudentView ? "students" : "professors"}.`
      );
    } finally {
      setLoadedType(type);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .get(
        isStudentView
          ? "/dashboard/admin/students"
          : "/dashboard/admin/professors"
      )
      .then((response) => {
        if (!active) return;
        setRecords(
          isStudentView
            ? response.data.students || []
            : response.data.professors || []
        );
        setSelectedId(null);
        setDetails(null);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setRecords(null);
        setSelectedId(null);
        setDetails(null);
        setError(
          err.response?.data?.message ||
            `Unable to load ${isStudentView ? "students" : "professors"}.`
        );
      })
      .finally(() => {
        if (active) setLoadedType(type);
      });
    return () => {
      active = false;
    };
  }, [isStudentView, type]);

  const courseOptions = useMemo(() => {
    const courses = new Map();
    for (const record of records || []) {
      for (const course of record.courses || []) {
        courses.set(String(course.id), course);
      }
    }
    return [...courses.values()].sort((left, right) =>
      left.course_name.localeCompare(right.course_name)
    );
  }, [records]);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return (records || []).filter((record) => {
      const courses = record.courses || [];
      if (
        courseFilter !== "all" &&
        !courses.some((course) => String(course.id) === courseFilter)
      ) {
        return false;
      }
      if (normalizedSearch) {
        const searchable = `${record.name} ${record.email} ${
          record.student_id || ""
        } ${courses.map((course) => course.course_name).join(" ")}`.toLowerCase();
        if (!searchable.includes(normalizedSearch)) return false;
      }
      if (isStudentView && activityFilter !== "all") {
        const hasActivity = Boolean(record.last_submission_at);
        if (activityFilter === "recorded" && !hasActivity) return false;
        if (activityFilter === "none" && hasActivity) return false;
      }
      if (!isStudentView && activityFilter !== "all") {
        if (
          activityFilter === "pending" &&
          record.pending_submission_count === 0
        ) {
          return false;
        }
        if (
          activityFilter === "complete" &&
          (record.assignment_count === 0 ||
            record.eligible_submission_count === 0 ||
            record.pending_submission_count !== 0)
        ) {
          return false;
        }
        if (
          activityFilter === "no-work" &&
          record.assignment_count !== 0
        ) {
          return false;
        }
      }
      return true;
    });
  }, [activityFilter, courseFilter, isStudentView, records, search]);

  const openDetails = async (recordId, retry = false) => {
    if (selectedId === recordId && !retry) {
      setSelectedId(null);
      setDetails(null);
      return;
    }

    setSelectedId(recordId);
    setDetails(null);
    setDetailError("");
    setDetailLoading(true);
    try {
      const response = await api.get(
        `/dashboard/admin/${isStudentView ? "students" : "professors"}/${recordId}`
      );
      setDetails(response.data);
    } catch (err) {
      setDetailError(
        err.response?.data?.message || "Unable to load monitoring details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const title = isStudentView ? "Student Monitoring" : "Professor Monitoring";
  const Icon = isStudentView ? Users : GraduationCap;

  return (
    <DashboardShell role="admin" pageTitle={title}>
      <div className="space-y-6">
        <section className="glass-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
              Read-only platform monitoring
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              {isStudentView
                ? "Review actual course enrollment, group membership, assigned work, and recorded submission activity."
                : "Review professor course ownership and assignment progress using recorded enrollment and submission data."}
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-300/10 text-cyan-200">
            <Icon size={23} />
          </div>
        </section>

        <section className="glass-card grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_minmax(200px,0.35fr)_minmax(200px,0.35fr)]">
          <label className="relative block">
            <span className="sr-only">Search by name, email, or course</span>
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, or course"
              className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1729] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/40"
            />
          </label>
          <label>
            <span className="sr-only">Filter by course</span>
            <select
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1729] px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
            >
              <option value="all">All courses</option>
              {courseOptions.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.course_code} · {course.course_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">
              Filter by {isStudentView ? "activity" : "submission progress"}
            </span>
            <select
              value={activityFilter}
              onChange={(event) => setActivityFilter(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0d1729] px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
            >
              <option value="all">
                {isStudentView ? "All activity" : "All progress"}
              </option>
              {isStudentView ? (
                <>
                  <option value="recorded">Submission recorded</option>
                  <option value="none">No submissions recorded</option>
                </>
              ) : (
                <>
                  <option value="pending">Has pending work</option>
                  <option value="complete">All eligible work complete</option>
                  <option value="no-work">No assignments</option>
                </>
              )}
            </select>
          </label>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] p-4 text-sm text-rose-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadRecords}
              className="font-semibold underline underline-offset-4"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="glass-card flex min-h-48 items-center justify-center text-sm text-slate-400">
            Loading {isStudentView ? "student" : "professor"} records…
          </div>
        ) : records === null ? null : filteredRecords.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <Icon size={34} className="mx-auto text-slate-500" />
            <h3 className="mt-4 font-semibold text-white">
              {records.length === 0
                ? `No ${isStudentView ? "students" : "professors"} recorded`
                : "No matching records"}
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              {records.length === 0
                ? "Records will appear here when they exist in the platform."
                : "Try changing the search or filter criteria."}
            </p>
          </div>
        ) : (
          <section className="space-y-3" aria-label={title}>
            <p className="text-sm text-slate-400">
              {filteredRecords.length} of {records.length} records
            </p>
            {filteredRecords.map((record) => {
              const isSelected = selectedId === record.id;
              const courses = record.courses || [];
              return (
                <article key={record.id} className="glass-card p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white">
                        {record.name}
                      </h3>
                      <p className="mt-1 break-all text-sm text-slate-400">
                        {record.email}
                        {record.student_id ? ` · ${record.student_id}` : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {courses.length ? (
                          courses.map((course) => (
                            <span
                              key={course.id}
                              className="rounded-full border border-cyan-300/10 bg-cyan-300/[0.06] px-2.5 py-1 text-[11px] text-cyan-100"
                            >
                              {course.course_code}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">
                            {isStudentView ? "No enrolled courses" : "No courses taught"}
                          </span>
                        )}
                      </div>
                    </div>

                    {isStudentView ? (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:min-w-[530px]">
                        <Metric label="Groups" value={record.group_count} />
                        <Metric label="Assigned" value={record.assigned_task_count} />
                        <Metric label="Completed" value={record.completed_submission_count} />
                        <Metric label="Pending" value={record.pending_submission_count} />
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:min-w-[530px]">
                        <Metric label="Courses" value={record.course_count} />
                        <Metric label="Assignments" value={record.assignment_count} />
                        <Metric label="Individual" value={record.individual_assignment_count} />
                        <Metric label="Group" value={record.group_assignment_count} />
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col justify-between gap-3 border-t border-white/[0.07] pt-3 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
                      {isStudentView ? (
                        <span>
                          Activity:{" "}
                          <span className="text-slate-200">
                            {record.activity_status}
                            {record.last_submission_at
                              ? ` · ${formatDate(record.last_submission_at)}`
                              : ""}
                          </span>
                        </span>
                      ) : (
                        <>
                          <span>
                            Submissions:{" "}
                            <span className="text-slate-200">
                              {record.total_submissions}
                            </span>
                          </span>
                          <span>
                            Pending:{" "}
                            <span className="text-slate-200">
                              {record.pending_submission_count}
                            </span>
                          </span>
                        </>
                      )}
                      <Progress
                        value={record.completion_percentage}
                        label="Overall completion"
                      />
                    </div>
                    <button
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() => openDetails(record.id)}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.06]"
                    >
                      {isSelected ? "Hide details" : "View details"}
                    </button>
                  </div>

                  {isSelected && (
                    <div>
                      {detailLoading ? (
                        <p className="mt-5 border-t border-white/10 pt-5 text-sm text-slate-400">
                          Loading details…
                        </p>
                      ) : detailError ? (
                        <div
                          role="alert"
                          className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-sm text-rose-300"
                        >
                          <span>{detailError}</span>
                          <button
                            type="button"
                            onClick={() => openDetails(record.id, true)}
                            className="font-semibold underline underline-offset-4"
                          >
                            Retry
                          </button>
                        </div>
                      ) : details ? (
                        isStudentView ? (
                          <StudentDetails details={details} />
                        ) : (
                          <ProfessorDetails details={details} />
                        )
                      ) : null}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </DashboardShell>
  );
}

export default AdminPeopleMonitoring;
