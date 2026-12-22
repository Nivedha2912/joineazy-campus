
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  LogOut,
  ClipboardList,
  CheckCircle2,
  Clock3,
  TrendingUp,
  ArrowUpRight,
  ExternalLink,
  GraduationCap,
  CalendarDays,
  Menu,
  X,
  Sparkles,
  Bell,
  ChevronRight,
  Target,
  Zap,
} from "lucide-react";

function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadDashboard = async () => {
    try {
      setError("");
      const response = await api.get("/dashboard/student");
      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (location.hash === "#assignments" && dashboard) {
      requestAnimationFrame(() => {
        document.getElementById("assignments")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }, [location.hash, dashboard]);

  const goToAssignments = () => {
    setMobileMenu(false);

    if (location.pathname === "/student-dashboard") {
      navigate("/student-dashboard#assignments");

      requestAnimationFrame(() => {
        document.getElementById("assignments")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } else {
      navigate("/student-dashboard#assignments");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Two-step group submission confirmation
  const handleConfirmSubmission = async (assignmentId) => {
    const confirmed = window.confirm(
      "Confirm Submission\n\nAre you sure you have submitted this assignment on OneDrive? This confirmation applies to your entire group."
    );

    // Stop if the student clicks Cancel
    if (!confirmed) return;

    try {
      setConfirmingId(assignmentId);

      await api.post(`/submissions/${assignmentId}/confirm`);

      await loadDashboard();

      alert("Submission confirmed successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to confirm submission."
      );
    } finally {
      setConfirmingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d1b]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-400" />
          <p className="mt-5 text-sm font-medium text-slate-400">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d1b] p-5">
        <div className="glass w-full max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
            <X size={25} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-white">
            Unable to load dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-400">{error}</p>

          <button
            onClick={loadDashboard}
            className="btn-primary mt-6"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const statistics = dashboard?.statistics || {};
  const assignments = dashboard?.assignments || [];

  const progress = Math.min(
    100,
    Math.max(0, Number(statistics.progressPercentage) || 0)
  );

  const firstName = user?.name?.split(" ")[0] || "Student";
  const initials = user?.name?.charAt(0)?.toUpperCase() || "S";

  const stats = [
    {
      title: "Total assignments",
      value: statistics.totalAssignments ?? 0,
      description: "Assigned to your group",
      icon: ClipboardList,
      color: "text-indigo-300",
      glow: "bg-indigo-500/15",
    },
    {
      title: "Completed",
      value: statistics.submittedAssignments ?? 0,
      description: "Successfully confirmed",
      icon: CheckCircle2,
      color: "text-emerald-300",
      glow: "bg-emerald-500/15",
    },
    {
      title: "Pending",
      value: statistics.pendingAssignments ?? 0,
      description: "Awaiting confirmation",
      icon: Clock3,
      color: "text-amber-300",
      glow: "bg-amber-500/15",
    },
    {
      title: "Completion rate",
      value: `${progress}%`,
      description: "Overall group progress",
      icon: TrendingUp,
      color: "text-violet-300",
      glow: "bg-violet-500/15",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080d1b] text-slate-100">

      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-indigo-600/15 blur-[130px]" />
        <div className="absolute right-0 top-1/4 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-blue-600/10 blur-[130px]" />
      </div>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0b1221]/85 px-5 py-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
            <GraduationCap size={22} />
          </div>

          <div>
            <p className="font-bold text-white">JoinEazy</p>
            <p className="text-[10px] tracking-[0.2em] text-indigo-300">
              CAMPUS
            </p>
          </div>
        </div>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-300"
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <div className="relative flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-white/10 bg-[#0b1221]/95 backdrop-blur-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Brand */}
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/25">
              <GraduationCap size={27} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                JoinEazy
              </h1>
              <p className="mt-0.5 text-[10px] font-semibold tracking-[0.22em] text-slate-500">
                CAMPUS PORTAL
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="px-4 py-7">
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Workspace
            </p>

            <Link
              to="/student-dashboard"
              onClick={() => setMobileMenu(false)}
              className={`mb-2 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
                location.pathname === "/student-dashboard" &&
                location.hash !== "#assignments"
                  ? "border border-indigo-400/20 bg-gradient-to-r from-indigo-500/25 to-violet-500/10 text-white shadow-lg shadow-indigo-950/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <LayoutDashboard size={19} />
              Dashboard

              {location.pathname === "/student-dashboard" &&
                location.hash !== "#assignments" && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_10px_#818cf8]" />
                )}
            </Link>

            <Link
              to="/groups"
              onClick={() => setMobileMenu(false)}
              className={`mb-2 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
                location.pathname === "/groups"
                  ? "border border-indigo-400/20 bg-indigo-500/20 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Users size={19} />
              My Group
            </Link>

            <button
              onClick={goToAssignments}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                location.hash === "#assignments"
                  ? "border border-indigo-400/20 bg-indigo-500/20 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <BookOpen size={19} />
              Assignments
            </button>
          </div>

          {/* Sidebar bottom */}
          <div className="mt-auto p-4">
            <div className="mb-4 rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/10 to-violet-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-indigo-300">
                <Sparkles size={16} />
                <span className="text-xs font-semibold">Stay on track</span>
              </div>

              <p className="text-xs leading-5 text-slate-400">
                Keep your group updated and complete assignments before their deadlines.
              </p>

              <button
                onClick={goToAssignments}
                className="mt-3 flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white"
              >
                View tasks <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.name || "Student"}
                </p>
                <p className="text-xs text-slate-500">Student account</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10"
            >
              <LogOut size={18} />
              Sign out
            </button>
          </div>
        </aside>

        {/* Mobile overlay */}
        {mobileMenu && (
          <button
            onClick={() => setMobileMenu(false)}
            aria-label="Close navigation"
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Main content */}
        <main className="min-w-0 flex-1">

          {/* Topbar */}
          <header className="hidden items-center justify-between border-b border-white/[0.08] bg-[#0b1221]/40 px-8 py-5 backdrop-blur-xl lg:flex xl:px-12">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Student Portal <span className="mx-2 text-slate-700">/</span> Dashboard
              </p>

              <h2 className="mt-1 text-lg font-bold text-white">
                My Learning Space
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400">
                <Bell size={18} />
              </div>

              <div className="h-9 w-px bg-white/10" />

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">
                    {user?.name}
                  </p>
                  <p className="text-xs text-slate-500">Student</p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-400/30 bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white">
                  {initials}
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-8 px-5 py-7 sm:px-8 lg:px-10 lg:py-10 xl:px-12">

            {/* Welcome hero */}
            <section className="fade-in relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-[#20245a] via-[#171c45] to-[#11182e] p-7 shadow-2xl shadow-indigo-950/30 sm:p-10">
              <div className="pointer-events-none absolute -right-20 -top-36 h-80 w-80 rounded-full border-[45px] border-indigo-300/[0.06]" />
              <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-violet-500/15 blur-[90px]" />
              <div className="pointer-events-none absolute right-10 top-10 h-32 w-32 rounded-full bg-blue-400/10 blur-[60px]" />

              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1.5 text-xs font-semibold text-indigo-200">
                  <Sparkles size={14} />
                  YOUR CAMPUS OVERVIEW
                </div>

                <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Welcome back,{" "}
                  <span className="glow-text">{firstName}!</span>
                </h2>

                <p className="mt-4 max-w-lg text-sm leading-7 text-indigo-100/70 sm:text-base">
                  Your workspace is ready. Stay organized, collaborate with your team and keep every assignment moving forward.
                </p>

                <button
                  onClick={goToAssignments}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-indigo-700 shadow-xl shadow-black/10 transition-all hover:-translate-y-1 hover:bg-indigo-50"
                >
                  Explore assignments
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </section>

            {/* Statistics */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">
                    PERFORMANCE
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                    Your overview
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    A snapshot of your group's assignment activity.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  Latest dashboard data
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <article
                      key={stat.title}
                      className="glass-card fade-in group p-5 sm:p-6"
                      style={{ animationDelay: `${index * 90}ms` }}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.glow} ${stat.color}`}>
                          <Icon size={22} />
                        </div>

                        <ArrowUpRight
                          size={18}
                          className="text-slate-600 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-indigo-300"
                        />
                      </div>

                      <p className="mt-5 text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>

                      <h4 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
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

            {/* Group and progress */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

              {/* Group card */}
              <article className="glass-card p-6 sm:p-7 xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
                    <Users size={23} />
                  </div>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Team space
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
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 transition hover:border-indigo-400/50 hover:bg-indigo-500/20"
                >
                  Manage my group
                  <ArrowUpRight size={16} />
                </Link>
              </article>

              {/* Progress card */}
              <article className="glass-card p-6 sm:p-7 xl:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-violet-300">
                      <Target size={17} />

                      <span className="text-xs font-bold uppercase tracking-[0.16em]">
                        Your progress
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-white">
                      Assignment completion
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Keep your team moving towards the finish line.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-violet-400/20 bg-violet-500/10 px-4 py-3 text-center">
                    <p className="text-2xl font-extrabold text-violet-200">
                      {progress}%
                    </p>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-violet-300/70">
                      Complete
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
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400 shadow-[0_0_15px_rgba(139,92,246,0.45)] transition-all duration-1000 ease-out"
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
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
                    <BookOpen size={30} />
                  </div>

                  <h4 className="mt-5 text-lg font-bold text-white">
                    No assignments yet
                  </h4>

                  <p className="mt-2 text-sm text-slate-400">
                    Your professor's assignments will appear here.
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

                        <span
                          className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold ${
                            assignment.submitted
                              ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                              : "border-amber-400/20 bg-amber-400/10 text-amber-300"
                          }`}
                        >
                          {assignment.submitted ? "SUBMITTED" : "PENDING"}
                        </span>
                      </div>

                      <p className="mt-5 min-h-12 text-sm leading-6 text-slate-400">
                        {assignment.description || "No description provided."}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <CalendarDays size={15} className="text-indigo-300" />

                          Due:{" "}
                          {assignment.due_date
                            ? new Date(assignment.due_date).toLocaleDateString()
                            : "Not specified"}
                        </div>

                        {assignment.onedrive_link ? (
                          <a
                            href={assignment.onedrive_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 transition hover:text-white"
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
                                  ? new Date(
                                      assignment.confirmed_at
                                    ).toLocaleString()
                                  : "Your group has confirmed submission."}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() =>
                              handleConfirmSubmission(assignment.id)
                            }
                            disabled={confirmingId === assignment.id}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-950/20 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 size={17} />

                            {confirmingId === assignment.id
                              ? "Confirming..."
                              : "Yes, I have submitted"}
                          </button>
                        )}
                      </div>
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
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;
