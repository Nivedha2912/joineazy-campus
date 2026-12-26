
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import StudentShell from "../components/StudentShell";
import DeadlineBadge from "../components/DeadlineBadge";
import { getDeadlineInfo } from "../utils/deadline";
import {
  Users,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  Clock3,
  TrendingUp,
  ArrowUpRight,
  ExternalLink,
  GraduationCap,
  CalendarDays,
  X,
  Target,
  Zap,
  Loader2,
} from "lucide-react";

function formatDueDate(dateValue) {
  if (!dateValue) return "No due date";

  const [year, month, day] = String(dateValue)
    .split("T")[0]
    .split("-")
    .map(Number);

  if (!year || !month || !day) return "Date unavailable";

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [dashboard, setDashboard] = useState(null);
  const [groupDetails, setGroupDetails] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [error, setError] = useState("");
  const [courseError, setCourseError] = useState("");
  const [courseMessage, setCourseMessage] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [enrollingId, setEnrollingId] = useState(null);
  const [submissionFeedback, setSubmissionFeedback] = useState({});

  // Load student dashboard and group information
  const loadDashboard = async () => {
    try {
      setError("");

      const response = await api.get("/dashboard/student");
      setDashboard(response.data);

      const groupInfo = response.data.group;

      if (groupInfo?.group_id) {
        const groupResponse = await api.get(
          `/groups/${groupInfo.group_id}`
        );

        setGroupDetails(groupResponse.data.group);
      } else {
        setGroupDetails(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load all available courses
  const loadCourses = async () => {
    try {
      setCourseError("");

      const response = await api.get("/courses/available");
      setCourses(response.data.courses || []);
    } catch (err) {
      setCourseError(
        err.response?.data?.message ||
          "Failed to load available courses."
      );
    } finally {
      setCoursesLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    loadCourses();
  }, []);

  // Handle enrollment
  const handleEnroll = async (courseId) => {
    try {
      setEnrollingId(courseId);
      setCourseError("");
      setCourseMessage("");

      const response = await api.post(
        `/courses/${courseId}/enroll`
      );

      setCourseMessage(
        response.data.message || "Enrollment successful!"
      );

      await Promise.all([
        loadCourses(),
        loadDashboard(),
      ]);
    } catch (err) {
      setCourseError(
        err.response?.data?.message ||
          "Failed to enroll in course."
      );
    } finally {
      setEnrollingId(null);
    }
  };

  // Scroll to assignments
  useEffect(() => {
    const targetId = location.hash.slice(1);

    if (["assignments", "courses"].includes(targetId) && dashboard) {
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.hash, dashboard]);

  const goToAssignments = () => {
    navigate("/student-dashboard#assignments");
  };

  const handleOpenCourse = (courseId) => {
    navigate(`/student/courses/${courseId}`);
  };

  const handleConfirmSubmission = async (assignment) => {
    const isIndividualAssignment = assignment.submission_type === "individual";

    if (
      assignment.submitted ||
      confirmingId !== null ||
      (!isIndividualAssignment && !isGroupLeader)
    ) {
      return;
    }

    setSubmissionFeedback((current) => ({
      ...current,
      [assignment.id]: null,
    }));

    try {
      setConfirmingId(assignment.id);

      const response = await api.post(
        `/submissions/${assignment.id}/confirm`
      );
      const submission = response.data.submission;
      const submittedAt =
        submission.confirmed_at || submission.submitted_at || null;

      setDashboard((current) => {
        if (!current) return current;

        const updatedAssignments = current.assignments.map((item) =>
          item.id === assignment.id
            ? { ...item, submitted: true, confirmed_at: submittedAt }
            : item
        );
        const submittedAssignments = updatedAssignments.filter(
          (item) => item.submitted
        ).length;
        const totalAssignments = updatedAssignments.length;

        return {
          ...current,
          assignments: updatedAssignments,
          statistics: {
            ...current.statistics,
            submittedAssignments,
            pendingAssignments: totalAssignments - submittedAssignments,
            progressPercentage: totalAssignments
              ? Math.round((submittedAssignments / totalAssignments) * 100)
              : 0,
          },
        };
      });
      setSubmissionFeedback((current) => ({
        ...current,
        [assignment.id]: {
          type: "success",
          message: response.data.message || "Submission confirmed.",
        },
      }));
    } catch (err) {
      setSubmissionFeedback((current) => ({
        ...current,
        [assignment.id]: {
          type: "error",
          message:
            err.response?.data?.message ||
            "Unable to submit right now. Please try again.",
        },
      }));
    } finally {
      setConfirmingId(null);
    }
  };

  if (loading) {
    return (
      <StudentShell pageTitle="Dashboard">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-400" />
            <p className="mt-4 text-sm text-slate-400">
              Loading your dashboard...
            </p>
          </div>
        </div>
      </StudentShell>
    );
  }

  if (error) {
    return (
      <StudentShell pageTitle="Dashboard">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="glass w-full max-w-md rounded-2xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <X size={25} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-white">
              Unable to load dashboard
            </h2>

            <p className="mt-2 text-sm text-slate-400">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                loadDashboard();
              }}
              className="btn-primary mt-6"
            >
              Try again
            </button>
          </div>
        </div>
      </StudentShell>
    );
  }

  const statistics = dashboard?.statistics || {};
  const assignments = dashboard?.assignments || [];

  const progress = Math.min(
    100,
    Math.max(0, Number(statistics.progressPercentage) || 0)
  );

  const firstName = user?.name?.split(" ")[0] || "Student";
  // The group creator is the group leader.
  const isGroupLeader =
    String(groupDetails?.created_by) === String(user?.id);
  const enrolledCourseCount = courses.filter(
    (course) => course.is_enrolled
  ).length;
  const now = new Date();
  const upcomingAssignments = assignments
    .filter((assignment) => {
      if (assignment.submitted || !assignment.due_date) return false;

      const deadline = getDeadlineInfo(assignment.due_date, { now });
      return (
        deadline.label !== "Overdue" &&
        deadline.label !== "Due date unavailable"
      );
    })
    .sort(
      (first, second) =>
        new Date(first.due_date) - new Date(second.due_date)
    )
    .slice(0, 4);
  const recentActivity = assignments
    .filter((assignment) => assignment.submitted && assignment.confirmed_at)
    .sort(
      (first, second) =>
        new Date(second.confirmed_at) - new Date(first.confirmed_at)
    )
    .slice(0, 4);

  const stats = [
    {
      title: "Enrolled courses",
      value: coursesLoading ? "—" : enrolledCourseCount,
      description: "Courses you can access",
      icon: GraduationCap,
      color: "text-cyan-300",
      glow: "bg-cyan-500/15",
    },
    {
      title: "Total assignments",
      value: statistics.totalAssignments ?? 0,
      description: "Course and group assignments",
      icon: ClipboardList,
      color: "text-indigo-300",
      glow: "bg-indigo-500/15",
    },
    {
      title: "Completed",
      value: statistics.submittedAssignments ?? 0,
      description: "Submitted by you or your leader",
      icon: CheckCircle2,
      color: "text-emerald-300",
      glow: "bg-emerald-500/15",
    },
    {
      title: "Pending",
      value: statistics.pendingAssignments ?? 0,
      description: "Still to be submitted",
      icon: Clock3,
      color: "text-amber-300",
      glow: "bg-amber-500/15",
    },
    {
      title: "Completion rate",
      value: `${progress}%`,
      description: "Overall assignment progress",
      icon: TrendingUp,
      color: "text-violet-300",
      glow: "bg-violet-500/15",
    },
  ];

  return (
    <StudentShell pageTitle="Dashboard">
      <div className="space-y-7">

            {/* Welcome hero */}
            <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#182742] to-[#151b33] p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-20 -top-36 h-80 w-80 rounded-full border-[45px] border-indigo-300/[0.05]" />

              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1.5 text-xs font-semibold text-indigo-200">
                  STUDENT WORKSPACE
                </div>

                <h2 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                  Welcome back,{" "}
                  <span className="glow-text">{firstName}!</span>
                </h2>

                <p className="mt-4 max-w-lg text-sm leading-7 text-indigo-100/70 sm:text-base">
                  Your workspace is ready. Stay organized, collaborate with your team and keep every assignment moving forward.
                </p>

                <button
                  onClick={goToAssignments}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-indigo-700 transition hover:-translate-y-1 hover:bg-indigo-50"
                >
                  Explore assignments
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </section>

            {/* Statistics */}
            <section>
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">
                  PERFORMANCE
                </p>
                <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  Your overview
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  A snapshot of your courses and assignment activity.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <article
                      key={stat.title}
                      className="glass-card fade-in p-5 sm:p-6"
                      style={{ animationDelay: `${index * 90}ms` }}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.glow} ${stat.color}`}>
                          <Icon size={22} />
                        </div>
                        <ArrowUpRight size={18} className="text-slate-600" />
                      </div>

                      <p className="mt-5 text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>
                      <h4 className="mt-1 text-3xl font-extrabold text-white">
                        {stat.value}
                      </h4>
                      <p className="mt-2 text-xs text-slate-500">
                        {stat.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Available courses */}
            <section id="courses" className="scroll-mt-8">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">
                  LEARNING
                </p>
                <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  Available courses
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Explore courses created by your professors and enroll to access their assignments.
                </p>
              </div>

              {courseMessage && (
                <div className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
                  {courseMessage}
                </div>
              )}

              {courseError && (
                <div className="mb-4 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
                  {courseError}
                  <button
                    onClick={loadCourses}
                    className="ml-3 font-bold underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              {coursesLoading ? (
                <div className="glass rounded-2xl p-10 text-center">
                  <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-400" />
                  <p className="mt-4 text-sm text-slate-400">
                    Loading available courses...
                  </p>
                </div>
              ) : courseError ? (
                <div className="glass rounded-2xl p-10 text-center">
                  <BookOpen size={32} className="mx-auto text-rose-300" />
                  <h4 className="mt-4 font-bold text-white">
                    Course list unavailable
                  </h4>
                  <p className="mt-2 text-sm text-slate-400">
                    Retry to check your enrolled and available courses.
                  </p>
                  <button
                    type="button"
                    onClick={loadCourses}
                    className="btn-primary mt-5"
                  >
                    Retry
                  </button>
                </div>
              ) : courses.length === 0 ? (
                <div className="glass rounded-2xl p-10 text-center">
                  <BookOpen size={32} className="mx-auto text-indigo-300" />
                  <h4 className="mt-4 font-bold text-white">
                    No courses available
                  </h4>
                  <p className="mt-2 text-sm text-slate-400">
                    Courses created by your professors will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {courses.map((course) => (
                    <article
                      key={course.id}
                      onClick={() => {
                        if (course.is_enrolled) {
                          handleOpenCourse(course.id);
                        }
                      }}
                      onKeyDown={(event) => {
                        if (
                          course.is_enrolled &&
                          (event.key === "Enter" || event.key === " ")
                        ) {
                          event.preventDefault();
                          handleOpenCourse(course.id);
                        }
                      }}
                      role={course.is_enrolled ? "button" : undefined}
                      tabIndex={course.is_enrolled ? 0 : undefined}
                      aria-label={
                        course.is_enrolled
                          ? `View details for ${course.course_name}`
                          : undefined
                      }
                      className={`glass-card p-5 sm:p-6 ${
                        course.is_enrolled
                          ? "cursor-pointer transition hover:-translate-y-1 hover:border-indigo-400/40 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                          <GraduationCap size={24} />
                        </div>

                        {course.is_enrolled ? (
                          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold text-emerald-300">
                            ENROLLED
                          </span>
                        ) : (
                          <span className="rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-[10px] font-bold text-indigo-300">
                            AVAILABLE
                          </span>
                        )}
                      </div>

                      <h4 className="mt-5 text-lg font-bold text-white">
                        {course.course_name}
                      </h4>

                      <p className="mt-1 text-xs font-semibold tracking-wide text-indigo-300">
                        {course.course_code}
                      </p>

                      <p className="mt-4 min-h-12 text-sm leading-6 text-slate-400">
                        {course.description || "No course description provided."}
                      </p>

                      <div className="mt-4 border-t border-white/[0.08] pt-4">
                        <p className="text-xs text-slate-400">
                          Professor
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {course.professor_name || "Not specified"}
                        </p>
                      </div>

                      {course.is_enrolled ? (
                        <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.07] px-4 py-3 text-sm font-semibold text-emerald-300">
                          <CheckCircle2 size={17} />
                          Successfully enrolled
                          <ArrowUpRight size={16} className="ml-1" />
                        </div>
                      ) : (
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            handleEnroll(course.id);
                          }}
                          disabled={enrollingId !== null}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {enrollingId === course.id
                            ? "Enrolling..."
                            : "Enroll in course"}
                          <ArrowUpRight size={16} />
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Group and progress */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
              <article className="glass-card p-6 sm:p-7 xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                    <Users size={23} />
                  </div>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold text-emerald-300">
                    TEAM SPACE
                  </span>
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                  MY PROJECT GROUP
                </p>

                {dashboard?.group ? (
                  <>
                    <h3 className="mt-2 text-2xl font-bold text-white">
                      {dashboard.group.group_name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Group ID: {dashboard.group.group_id}
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wide ${
                        isGroupLeader
                          ? "border-amber-300/25 bg-amber-300/10 text-amber-200"
                          : "border-sky-300/20 bg-sky-300/10 text-sky-200"
                      }`}
                    >
                      {isGroupLeader ? "LEADER" : "MEMBER"}
                    </span>
                  </>
                ) : (
                  <>
                    <h3 className="mt-2 text-xl font-bold text-white">
                      No group yet
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Create or join a group to start collaborating.
                    </p>
                  </>
                )}

                <Link
                  to="/groups"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/20"
                >
                  Manage my group
                  <ArrowUpRight size={16} />
                </Link>
              </article>

              <article className="glass-card p-6 sm:p-7 xl:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-violet-300">
                      <Target size={17} />
                      <span className="text-xs font-bold uppercase tracking-[0.16em]">
                        YOUR PROGRESS
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-white">
                      Assignment completion
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your progress across enrolled courses and group work.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-violet-400/20 bg-violet-500/10 px-4 py-3 text-center">
                    <p className="text-2xl font-extrabold text-violet-200">
                      {progress}%
                    </p>
                    <p className="text-[10px] font-bold text-violet-300/70">
                      COMPLETE
                    </p>
                  </div>
                </div>

                <div
                  className="mt-8 h-3 overflow-hidden rounded-full bg-white/[0.07]"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Assignment completion"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400 transition-all duration-1000"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-4 flex flex-wrap justify-between gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    {statistics.submittedAssignments ?? 0} completed
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock3 size={15} className="text-amber-400" />
                    {statistics.pendingAssignments ?? 0} remaining
                  </span>
                </div>
              </article>
            </section>

            <section className="grid gap-5 xl:grid-cols-2">
              <article className="glass-card p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Upcoming deadlines
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your next assignments that are still pending.
                    </p>
                  </div>
                  <Clock3 size={19} className="shrink-0 text-amber-300" />
                </div>

                {upcomingAssignments.length === 0 ? (
                  <p className="rounded-lg border border-white/[0.07] px-4 py-5 text-sm text-slate-400">
                    No upcoming deadlines.
                  </p>
                ) : (
                  <ul className="divide-y divide-white/[0.07]">
                    {upcomingAssignments.map((assignment) => (
                      <li
                        key={assignment.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-200">
                            {assignment.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Due {formatDueDate(assignment.due_date)}
                          </p>
                        </div>
                        <DeadlineBadge dueDate={assignment.due_date} />
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              <article className="glass-card p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Recent activity
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Submission confirmations recorded for your work.
                    </p>
                  </div>
                  <CheckCircle2 size={19} className="shrink-0 text-emerald-300" />
                </div>

                {recentActivity.length === 0 ? (
                  <p className="rounded-lg border border-white/[0.07] px-4 py-5 text-sm text-slate-400">
                    No submission activity yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-white/[0.07]">
                    {recentActivity.map((assignment) => (
                      <li
                        key={assignment.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-200">
                            {assignment.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(assignment.confirmed_at).toLocaleString()}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-emerald-300">
                          Submitted
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </section>

            {/* Assignments */}
            <section id="assignments" className="scroll-mt-8">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">
                    WORKSPACE
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    My assignments
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Access your tasks, resources and submission status.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300">
                  {assignments.length} total assignments
                </div>
              </div>

              {assignments.length === 0 ? (
                <div className="glass rounded-2xl p-12 text-center">
                  <BookOpen size={30} className="mx-auto text-indigo-300" />
                  <h4 className="mt-5 text-lg font-bold text-white">
                    No assignments yet
                  </h4>
                  <p className="mt-2 text-sm text-slate-400">
                    Enroll in a course or wait for your professor's assignments.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {assignments.map((assignment, index) => (
                    <article
                      key={assignment.id}
                      className="glass-card fade-in p-5 sm:p-6"
                      style={{ animationDelay: `${index * 70}ms` }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-300">
                            <BookOpen size={21} />
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-bold leading-6 text-white">
                              {assignment.title}
                            </h4>
                            <p className="mt-1 text-xs text-slate-500">
                              Assignment #{assignment.id}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <DeadlineBadge
                            dueDate={assignment.due_date}
                            completed={assignment.submitted}
                          />
                          {!assignment.submitted && (
                            <span className="rounded-full border border-slate-400/15 bg-slate-400/[0.07] px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="mt-5 min-h-12 text-sm leading-6 text-slate-400">
                        {assignment.description || "No description provided."}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <CalendarDays size={15} className="text-indigo-300" />
                          {formatDueDate(assignment.due_date)}
                        </div>

                        {assignment.onedrive_link ? (
                          <a
                            href={assignment.onedrive_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-white"
                          >
                            Open resources
                            <ExternalLink size={14} />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-600">
                            No resource link
                          </span>
                        )}
                      </div>

                      <div className="mt-5">
                        {assignment.submitted ? (
                          <div className="flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.07] p-4">
                            <CheckCircle2
                              size={19}
                              className="mt-0.5 shrink-0 text-emerald-400"
                            />
                            <div>
                              <p className="text-sm font-semibold text-emerald-300">
                                Submission confirmed
                              </p>
                              <p className="mt-1 text-xs leading-5 text-slate-400">
                                {assignment.confirmed_at
                                  ? new Date(assignment.confirmed_at).toLocaleString()
                                  : "Submission recorded."}
                              </p>
                            </div>
                          </div>
                        ) : assignment.submission_type === "individual" ||
                          isGroupLeader ? (
                          <button
                            onClick={() =>
                              handleConfirmSubmission(assignment)
                            }
                            disabled={confirmingId !== null}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {confirmingId === assignment.id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={17} />
                            )}
                            {confirmingId === assignment.id
                              ? "Submitting..."
                              : assignment.submission_type === "individual"
                                ? "Confirm individual submission"
                                : "Confirm group submission"}
                          </button>
                        ) : groupDetails ? (
                          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-4 text-sm text-amber-300">
                            <Clock3 size={17} className="mr-2 inline" />
                            Waiting for your group leader to confirm submission.
                          </div>
                        ) : (
                          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-4 text-sm text-amber-300">
                            <Clock3 size={17} className="mr-2 inline" />
                            Join a group to submit this group assignment.
                          </div>
                        )}
                      </div>

                      {submissionFeedback[assignment.id] && (
                        <p
                          role={
                            submissionFeedback[assignment.id].type === "error"
                              ? "alert"
                              : "status"
                          }
                          className={`mt-3 text-sm ${
                            submissionFeedback[assignment.id].type === "error"
                              ? "text-rose-300"
                              : "text-emerald-300"
                          }`}
                        >
                          {submissionFeedback[assignment.id].message}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="border-t border-white/[0.08] py-7 text-center">
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <Zap size={13} className="text-indigo-400" />
                JoinEazy Campus
                <span className="text-slate-700">•</span>
                Built for better campus collaboration
              </div>

              <p className="mt-2 text-[10px] text-slate-600">
                © {new Date().getFullYear()} JoinEazy. All rights reserved.
              </p>
            </footer>
      </div>
    </StudentShell>
  );
}

export default StudentDashboard;
