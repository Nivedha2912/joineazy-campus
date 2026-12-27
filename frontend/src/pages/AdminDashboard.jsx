
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import DashboardShell from "../components/DashboardShell";
import AnimatedNumber from "../components/AnimatedNumber";
import {
  SubmissionProgressChart,
  SubmissionTypeDonut,
} from "../components/DashboardCharts";
import AdminBreakdownChart from "../components/AdminBreakdownChart";
import {
  GraduationCap,
  Users,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Activity,
  Sparkles,
  Clock3,
  CalendarCheck,
} from "lucide-react";

function requestAdminDashboard() {
  return Promise.all([
    api.get("/dashboard/admin"),
    api.get("/dashboard/groups/progress"),
    api.get("/submissions/records"),
    api.get("/assignments"),
    api.get("/dashboard/admin/students"),
    api.get("/dashboard/admin/professors"),
  ]);
}

function AdminDashboard() {
  const { user } = useAuth();

  const [statistics, setStatistics] = useState(null);
  const [groups, setGroups] = useState(null);
  const [submissions, setSubmissions] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [students, setStudents] = useState(null);
  const [professors, setProfessors] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const [
        dashboardResponse,
        progressResponse,
        submissionsResponse,
        assignmentsResponse,
        studentsResponse,
        professorsResponse,
      ] = await requestAdminDashboard();

      setStatistics(dashboardResponse.data.statistics);
      setGroups(progressResponse.data.groups || []);
      setSubmissions(submissionsResponse.data.submissions || []);
      setAssignments(assignmentsResponse.data.assignments || []);
      setStudents(studentsResponse.data.students || []);
      setProfessors(professorsResponse.data.professors || []);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    requestAdminDashboard()
      .then(
        ([
          dashboardResponse,
          progressResponse,
          submissionsResponse,
          assignmentsResponse,
          studentsResponse,
          professorsResponse,
        ]) => {
          if (!active) return;
          setStatistics(dashboardResponse.data.statistics);
          setGroups(progressResponse.data.groups || []);
          setSubmissions(submissionsResponse.data.submissions || []);
          setAssignments(assignmentsResponse.data.assignments || []);
          setStudents(studentsResponse.data.students || []);
          setProfessors(professorsResponse.data.professors || []);
        }
      )
      .catch((err) => {
        if (!active) return;
        console.error("Admin dashboard error:", err);
        setError(
          err.response?.data?.message || "Failed to load admin dashboard."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName = user?.name?.split(" ")[0] || "Admin";

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const stats = [
    {
      title: "Total Students",
      value: statistics?.totalStudents ?? "—",
      icon: Users,
      color: "text-cyan-300",
      glow: "bg-cyan-400/15",
      description: "Registered accounts",
    },
    {
      title: "Professors",
      value: statistics?.totalProfessors ?? "—",
      icon: GraduationCap,
      color: "text-sky-300",
      glow: "bg-sky-400/15",
      description: "Registered faculty",
    },
    {
      title: "Courses",
      value: statistics?.totalCourses ?? "—",
      icon: BookOpen,
      color: "text-blue-300",
      glow: "bg-blue-400/15",
      description: "Academic courses",
    },
    {
      title: "Total Groups",
      value: statistics?.totalGroups ?? "—",
      icon: Users,
      color: "text-violet-300",
      glow: "bg-violet-400/15",
      description: "Project teams",
    },
    {
      title: "Assignments",
      value: statistics?.totalAssignments ?? "—",
      icon: ClipboardList,
      color: "text-amber-300",
      glow: "bg-amber-400/15",
      description: "Created assignments",
    },
    {
      title: "Individual Assignments",
      value: statistics?.totalIndividualAssignments ?? "—",
      icon: ClipboardList,
      color: "text-cyan-300",
      glow: "bg-cyan-300/15",
      description: "Individual student work",
    },
    {
      title: "Group Assignments",
      value: statistics?.totalGroupAssignments ?? "—",
      icon: Users,
      color: "text-violet-300",
      glow: "bg-violet-300/15",
      description: "Group work",
    },
    {
      title: "Submissions",
      value: statistics?.totalSubmissions ?? "—",
      icon: CheckCircle2,
      color: "text-emerald-300",
      glow: "bg-emerald-400/15",
      description: "Group and individual records",
    },
    {
      title: "Completed Work",
      value: statistics?.completedEligibleSubmissions ?? "—",
      icon: CheckCircle2,
      color: "text-emerald-300",
      glow: "bg-emerald-400/15",
      description: "Completed eligible submissions",
    },
    {
      title: "Pending Work",
      value: statistics?.pendingSubmissions ?? "—",
      icon: Clock3,
      color: "text-amber-300",
      glow: "bg-amber-400/15",
      description: "Eligible submission opportunities",
    },
  ];
  const studentActivityData = students
    ? [
        {
          name: "Submission recorded",
          value: students.filter((student) => student.last_submission_at).length,
          color: "#34d399",
        },
        {
          name: "No submissions recorded",
          value: students.filter((student) => !student.last_submission_at).length,
          color: "#64748b",
        },
      ]
    : [];
  const professorProgressData = (professors || [])
    .filter((professor) => professor.assignment_count > 0)
    .map((professor) => ({
      label: professor.name,
      submitted: professor.completed_submission_count,
      pending: professor.pending_submission_count,
    }));
  const courseActivity = assignments?.reduce((activity, assignment) => {
    const eligibleCount = Number(assignment.eligible_count);
    const submittedCount = Number(assignment.submitted_count);
    if (
      assignment.eligible_count == null ||
      assignment.submitted_count == null ||
      !Number.isFinite(eligibleCount) ||
      !Number.isFinite(submittedCount)
    ) {
      return activity;
    }
    const key = assignment.course_id == null
      ? "legacy"
      : String(assignment.course_id);
    if (!activity[key]) {
      activity[key] = {
        key,
        label: assignment.course_name
          ? `${assignment.course_code} · ${assignment.course_name}`
          : "Legacy assignments without a course",
        assignments: 0,
        eligible: 0,
        submitted: 0,
      };
    }
    activity[key].assignments += 1;
    activity[key].eligible += eligibleCount;
    activity[key].submitted += submittedCount;
    return activity;
  }, {});
  const courseActivityData = Object.values(courseActivity || {})
    .filter((course) => course.eligible > 0)
    .map((course) => ({
      label: course.label,
      submitted: course.submitted,
      pending: Math.max(0, course.eligible - course.submitted),
    }));

  if (loading) {
    return (
      <DashboardShell role="admin" pageTitle="Dashboard">
        <div className="flex min-h-[50vh] items-center justify-center text-white">
        <div className="text-center">
          <RefreshCw
            size={38}
            className="mx-auto animate-spin text-cyan-400"
          />
          <p className="mt-5 text-sm text-slate-400">
            Preparing your admin workspace...
          </p>
        </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell role="admin" pageTitle="Dashboard">
      <div className="space-y-8">
            {/* Welcome section */}
            <section
              id="overview"
              className="relative overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-br from-[#182b49]/95 via-[#192342]/90 to-[#292052]/90 p-7 shadow-2xl shadow-indigo-950/30 backdrop-blur-2xl sm:p-10"
            >
              <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[45px] border-cyan-300/5" />
              <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-indigo-400/15 blur-[80px]" />

              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-[10px] font-bold tracking-[2px] text-cyan-200">
                  <Sparkles size={14} />
                  ADMIN CONTROL CENTER
                </div>

                <h2 className="mt-6 text-3xl font-bold leading-tight sm:text-5xl">
                  Welcome back,
                  <span className="block bg-gradient-to-r from-cyan-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">
                    {firstName}.
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                  Monitor courses, groups, assignments and platform-wide
                  submission progress from your central workspace.
                </p>

              </div>
            </section>

            {/* Error message */}
            {error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200">
                <span>{error}</span>
                <button
                  onClick={() => {
                    setError("");
                    setLoading(true);
                    loadDashboard();
                  }}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Statistics */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[2px] text-cyan-300">
                    Overview
                  </p>
                  <h3 className="mt-2 text-2xl font-bold">
                    Campus at a glance
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Your campus management statistics.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-300">
                  <Activity size={15} />
                  Loaded from database
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      style={{ animationDelay: `${index * 100}ms` }}
                      className="group rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-200 hover:border-white/20 hover:bg-white/[0.08]"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`rounded-2xl p-3.5 ${stat.glow} ${stat.color}`}>
                          <Icon size={23} />
                        </div>
                        <ArrowUpRight
                          size={18}
                          className="text-slate-600 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan-300"
                        />
                      </div>

                      <p className="mt-5 text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>
                      <h4 className="mt-1 text-4xl font-bold tracking-tight text-white">
                        <AnimatedNumber value={stat.value} />
                      </h4>
                      <p className="mt-2 text-xs text-slate-500">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-2">
              <article className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 sm:p-6">
                <h3 className="font-semibold text-white">Assignment Types</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Actual individual and group assignments in the platform
                </p>
                <AdminBreakdownChart
                  label="Assignments by submission type"
                  data={[
                    {
                      name: "Group assignments",
                      value: Number(statistics?.totalGroupAssignments) || 0,
                      color: "#a78bfa",
                    },
                    {
                      name: "Individual assignments",
                      value: Number(statistics?.totalIndividualAssignments) || 0,
                      color: "#22d3ee",
                    },
                  ]}
                  emptyMessage="No assignments are available to chart."
                />
              </article>

              <article className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 sm:p-6">
                <h3 className="font-semibold text-white">
                  Recorded Submission Types
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Actual group acknowledgments and individual submission records
                </p>
                <SubmissionTypeDonut
                  data={[
                    {
                      name: "Group",
                      value: Number(statistics?.totalGroupSubmissions) || 0,
                    },
                    {
                      name: "Individual",
                      value: Number(statistics?.totalIndividualSubmissions) || 0,
                    },
                  ]}
                />
              </article>

              <article className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 sm:p-6">
                <h3 className="font-semibold text-white">Student Activity</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Students with an actual recorded submission versus no recorded submission
                </p>
                {students === null ? (
                  <p className="mt-6 rounded-lg border border-dashed border-white/10 p-5 text-sm text-slate-400">
                    Student activity data is unavailable.
                  </p>
                ) : (
                  <AdminBreakdownChart
                    label="Students by recorded submission activity"
                    data={studentActivityData}
                    emptyMessage="No student records are available to chart."
                  />
                )}
              </article>
            </section>

            <section className="grid gap-5 xl:grid-cols-2">
              <article className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 sm:p-6">
                <h3 className="font-semibold text-white">Professor Performance</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Submitted and pending recipient work across professor-owned assignments
                </p>
                {professors === null ? (
                  <p className="mt-6 rounded-lg border border-dashed border-white/10 p-5 text-sm text-slate-400">
                    Professor progress data is unavailable.
                  </p>
                ) : (
                  <SubmissionProgressChart
                    data={professorProgressData}
                    height={Math.max(220, professorProgressData.length * 52)}
                    emptyMessage="No professor-owned assignments have eligible recipients."
                  />
                )}
              </article>

              <article className="rounded-2xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 sm:p-6">
                <h3 className="font-semibold text-white">Platform Submission Progress</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Completed and pending eligible assignment recipients
                </p>
                {statistics?.totalEligibleSubmissions == null ? (
                  <p className="mt-6 rounded-lg border border-dashed border-white/10 p-5 text-sm text-slate-400">
                    Submission progress data is unavailable.
                  </p>
                ) : statistics.totalEligibleSubmissions > 0 ? (
                  <>
                    <div className="mt-6 flex items-end justify-between gap-3">
                      <p className="text-3xl font-bold text-white">
                        {Math.round(
                          (statistics.completedEligibleSubmissions /
                            statistics.totalEligibleSubmissions) *
                            100
                        )}%
                      </p>
                      <p className="text-right text-xs text-slate-400">
                        {statistics.completedEligibleSubmissions} of {statistics.totalEligibleSubmissions} eligible submissions
                      </p>
                    </div>
                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (statistics.completedEligibleSubmissions /
                                statistics.totalEligibleSubmissions) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      {statistics.pendingSubmissions} eligible submissions pending
                    </p>
                  </>
                ) : (
                  <p className="mt-6 rounded-lg border border-dashed border-white/10 p-5 text-sm text-slate-400">
                    No eligible assignment recipients are available to calculate progress.
                  </p>
                )}
              </article>
            </section>

            <section className="rounded-[26px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/10 backdrop-blur-2xl sm:p-8">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white">Course Assignment Activity</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Platform assignments grouped by their actual course association.
                </p>
              </div>
              {assignments === null ? (
                <p className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-5 text-sm text-rose-200">
                  Assignment activity is unavailable.
                </p>
              ) : Object.values(courseActivity || {}).length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/10 p-5 text-sm text-slate-400">
                  No assignment activity is available to chart.
                </p>
              ) : (
                <SubmissionProgressChart
                  data={courseActivityData}
                  height={Math.max(220, courseActivityData.length * 52)}
                  emptyMessage="Assignments exist, but there are no eligible recipients to calculate progress."
                />
              )}
            </section>

            {/* Group progress */}
            <section
              id="group-progress"
              className="rounded-[26px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/10 backdrop-blur-2xl sm:p-8"
            >
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-cyan-300">
                    <TrendingUp size={18} />
                    <span className="text-xs font-bold uppercase tracking-[2px]">
                      Performance tracking
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold sm:text-2xl">
                    Group Submission Progress
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Track assignment completion across student groups.
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-300/15 bg-violet-400/10 p-4 text-violet-300">
                  <Activity size={25} />
                </div>
              </div>

              {groups === null ? (
                <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-5 text-sm text-rose-200">
                  Group progress is unavailable until dashboard data loads.
                </div>
              ) : groups.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-14 text-center">
                  <Users size={38} className="mx-auto text-slate-600" />
                  <p className="mt-4 font-medium text-slate-300">
                    No group progress available.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Group statistics will appear here when available.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {groups.map((group) => {
                    const progress = Math.min(
                      100,
                      Math.max(0, Number(group.progress_percentage) || 0)
                    );

                    return (
                      <div
                        key={group.group_id}
                        className="rounded-2xl border border-white/10 bg-[#101a2e]/80 p-5 transition duration-300 hover:border-cyan-300/20 hover:bg-[#142039]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-indigo-400/15 p-3 text-indigo-300">
                              <Users size={21} />
                            </div>
                            <div>
                              <h4 className="font-bold text-white">
                                {group.group_name}
                              </h4>
                              <p className="mt-1 text-xs text-slate-500">
                                Group #{group.group_id}
                              </p>
                            </div>
                          </div>

                          <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-bold text-cyan-200">
                            {progress}% complete
                          </span>
                        </div>

                        <div
                          className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/10"
                          role="progressbar"
                          aria-label={`${group.group_name} submission progress`}
                          aria-valuenow={progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-1000 ease-out"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <div className="mt-6 grid grid-cols-3 gap-2">
                          <div className="rounded-xl border border-white/5 bg-white/[0.04] p-3 text-center">
                            <ClipboardList
                              size={16}
                              className="mx-auto text-slate-400"
                            />
                            <p className="mt-2 text-xl font-bold">
                              {group.total_assignments ?? 0}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-500">
                              Total
                            </p>
                          </div>

                          <div className="rounded-xl border border-emerald-400/10 bg-emerald-400/[0.06] p-3 text-center">
                            <CheckCircle2
                              size={16}
                              className="mx-auto text-emerald-300"
                            />
                            <p className="mt-2 text-xl font-bold text-emerald-300">
                              {group.submitted_assignments ?? 0}
                            </p>
                            <p className="mt-1 text-[10px] text-emerald-200/60">
                              Submitted
                            </p>
                          </div>

                          <div className="rounded-xl border border-amber-400/10 bg-amber-400/[0.06] p-3 text-center">
                            <Clock3
                              size={16}
                              className="mx-auto text-amber-300"
                            />
                            <p className="mt-2 text-xl font-bold text-amber-300">
                              {group.pending_assignments ?? 0}
                            </p>
                            <p className="mt-1 text-[10px] text-amber-200/60">
                              Pending
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Submission confirmation records */}
            <section
              id="submission-records"
              className="rounded-[26px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/10 backdrop-blur-2xl sm:p-8"
            >
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CalendarCheck size={18} />
                    <span className="text-xs font-bold uppercase tracking-[2px]">
                      Submission tracking
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-bold sm:text-2xl">
                    Submission Records
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    Group confirmations and individual student submissions recorded by the platform.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-300/15 bg-emerald-400/10 p-4 text-emerald-300">
                  <CheckCircle2 size={25} />
                </div>
              </div>

              {submissions !== null && (
                <div className="mb-5 flex items-center gap-2 text-sm text-slate-400">
                  <ClipboardList size={16} />
                  <span>
                    {submissions.length} submission
                    {submissions.length === 1 ? "" : "s"} recorded
                  </span>
                </div>
              )}

              {submissions === null ? (
                <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-5 text-sm text-rose-200">
                  Submission records are unavailable until dashboard data loads.
                </div>
              ) : submissions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-14 text-center">
                  <ClipboardList
                    size={38}
                    className="mx-auto text-slate-600"
                  />
                  <p className="mt-4 font-medium text-slate-300">
                  No submissions recorded yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                  Group and individual submission records will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full min-w-[750px] text-left">
                    <thead className="bg-white/[0.06]">
                      <tr className="text-xs uppercase tracking-wider text-slate-400">
                        <th className="px-5 py-4 font-semibold">Assignment</th>
                        <th className="px-5 py-4 font-semibold">Group / Course</th>
                        <th className="px-5 py-4 font-semibold">Student</th>
                        <th className="px-5 py-4 font-semibold">Student ID</th>
                        <th className="px-5 py-4 font-semibold">Submitted at</th>
                        <th className="px-5 py-4 font-semibold">Type</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/10">
                      {submissions.map((submission) => (
                        <tr
                          key={`${submission.submission_type}-${submission.submission_id}`}
                          className="transition hover:bg-white/[0.035]"
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-white">
                              {submission.assignment_title}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-slate-200">
                              {submission.group_name || "Individual submission"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {submission.group_id
                                ? `Group #${submission.group_id}`
                                : submission.course_name || "Course unavailable"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-slate-200">
                              {submission.confirmed_by_name}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-400">
                            {submission.confirmed_by_student_id || "N/A"}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-400">
                            <div className="flex items-center gap-2">
                              <Clock3
                                size={15}
                                className="shrink-0 text-cyan-300"
                              />
                              {formatDate(submission.submitted_at)}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-300">
                              <CheckCircle2 size={13} />
                              {submission.submission_type}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <footer className="border-t border-white/10 py-7 text-center text-xs text-slate-500">
              © {new Date().getFullYear()} JoinEazy Campus
              <span className="mx-2 text-slate-700">•</span>
              Admin Portal
            </footer>
      </div>
    </DashboardShell>
  );
}

export default AdminDashboard;
