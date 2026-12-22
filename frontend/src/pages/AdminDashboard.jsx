
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  BookOpen,
  LogOut,
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Activity,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Clock3,
  CalendarCheck,
} from "lucide-react";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [statistics, setStatistics] = useState(null);
  const [groups, setGroups] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadDashboard = async () => {
    try {
      setError("");

      const [
        dashboardResponse,
        progressResponse,
        submissionsResponse,
      ] = await Promise.all([
        api.get("/dashboard/admin"),
        api.get("/dashboard/group-progress"),
        api.get("/submissions/records"),
      ]);

      setStatistics(dashboardResponse.data.statistics);
      setGroups(progressResponse.data.groups || []);
      setSubmissions(submissionsResponse.data.submissions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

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
      value: statistics?.totalStudents ?? 0,
      icon: Users,
      color: "text-cyan-300",
      glow: "bg-cyan-400/15",
      description: "Registered accounts",
    },
    {
      title: "Total Groups",
      value: statistics?.totalGroups ?? 0,
      icon: GraduationCap,
      color: "text-violet-300",
      glow: "bg-violet-400/15",
      description: "Project teams",
    },
    {
      title: "Assignments",
      value: statistics?.totalAssignments ?? 0,
      icon: ClipboardList,
      color: "text-amber-300",
      glow: "bg-amber-400/15",
      description: "Created assignments",
    },
    {
      title: "Submissions",
      value: statistics?.totalSubmissions ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-300",
      glow: "bg-emerald-400/15",
      description: "Confirmed submissions",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d1b] text-white">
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
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080d1b] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 animate-pulse rounded-full bg-indigo-600/20 blur-[110px]" />
        <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      {/* Mobile header */}
      <header className="relative z-30 flex items-center justify-between border-b border-white/10 bg-[#10182b]/80 px-5 py-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 p-2 text-white">
            <GraduationCap size={22} />
          </div>
          <div>
            <p className="font-bold">JoinEazy</p>
            <p className="text-[10px] tracking-[3px] text-cyan-300">
              ADMIN PORTAL
            </p>
          </div>
        </div>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
          className="rounded-xl border border-white/10 bg-white/5 p-2 transition hover:bg-white/10"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#10182b]/95 backdrop-blur-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center gap-3 border-b border-white/10 px-7 py-7">
            <div className="rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-600 p-3 shadow-lg shadow-indigo-500/20">
              <GraduationCap size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                JoinEazy
              </h1>
              <p className="text-[10px] font-semibold tracking-[3px] text-cyan-300">
                CAMPUS ADMIN
              </p>
            </div>
          </div>

          <div className="px-5 py-8">
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
              Workspace
            </p>

            <a
              href="#overview"
              onClick={() => setMobileMenu(false)}
              className="group flex items-center gap-3 rounded-xl border border-cyan-300/20 bg-gradient-to-r from-cyan-500/20 to-indigo-500/10 px-4 py-3.5 text-sm font-semibold text-cyan-200 shadow-lg shadow-cyan-950/20"
            >
              <LayoutDashboard size={19} />
              Dashboard
              <ChevronRight size={16} className="ml-auto" />
            </a>

            <Link
              to="/admin-assignments"
              onClick={() => setMobileMenu(false)}
              className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-400 transition duration-200 hover:bg-white/5 hover:text-white"
            >
              <BookOpen size={19} />
              Manage Assignments
            </Link>

            <a
              href="#group-progress"
              onClick={() => setMobileMenu(false)}
              className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-400 transition duration-200 hover:bg-white/5 hover:text-white"
            >
              <Activity size={19} />
              Group Progress
            </a>

            <a
              href="#submission-records"
              onClick={() => setMobileMenu(false)}
              className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-400 transition duration-200 hover:bg-white/5 hover:text-white"
            >
              <CalendarCheck size={19} />
              Submission Records
            </a>
          </div>

          <div className="mt-auto p-5">
            <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-600 text-lg font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {user?.name || "Administrator"}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Administrator
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-rose-300 transition hover:bg-rose-500/10"
            >
              <LogOut size={19} />
              Sign out
            </button>
          </div>
        </aside>

        {mobileMenu && (
          <div
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Main content */}
        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 hidden items-center justify-between border-b border-white/10 bg-[#080d1b]/75 px-8 py-5 backdrop-blur-2xl lg:flex">
            <div>
              <p className="text-xs text-slate-500">
                JoinEazy / Administration
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                Campus Management
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-400/10 font-bold text-cyan-200">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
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
                  Manage campus assignments, monitor student groups and track
                  submission progress from your central workspace.
                </p>

                <div className="mt-7">
                  <Link
                    to="/admin-assignments"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-900/30 transition duration-300 hover:-translate-y-1 hover:shadow-cyan-500/20"
                  >
                    Manage Assignments
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </section>

            {/* Error message */}
            {error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200">
                <span>{error}</span>
                <button
                  onClick={() => {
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      style={{ animationDelay: `${index * 100}ms` }}
                      className="group animate-[fadeUp_0.6s_ease_both] rounded-[22px] border border-white/10 bg-white/[0.045] p-6 shadow-xl shadow-black/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-2 hover:border-white/20 hover:bg-white/[0.08]"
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

                      <p className="mt-6 text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>
                      <h4 className="mt-1 text-4xl font-bold tracking-tight text-white">
                        {stat.value}
                      </h4>
                      <p className="mt-2 text-xs text-slate-500">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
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

              {groups.length === 0 ? (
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
                    Submission Confirmation Records
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    View which student confirmed each group's assignment
                    submission and when it was confirmed.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-300/15 bg-emerald-400/10 p-4 text-emerald-300">
                  <CheckCircle2 size={25} />
                </div>
              </div>

              <div className="mb-5 flex items-center gap-2 text-sm text-slate-400">
                <ClipboardList size={16} />
                <span>
                  {submissions.length} confirmation
                  {submissions.length === 1 ? "" : "s"} recorded
                </span>
              </div>

              {submissions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-14 text-center">
                  <ClipboardList
                    size={38}
                    className="mx-auto text-slate-600"
                  />
                  <p className="mt-4 font-medium text-slate-300">
                    No submission confirmations yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Confirmed group submissions will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full min-w-[750px] text-left">
                    <thead className="bg-white/[0.06]">
                      <tr className="text-xs uppercase tracking-wider text-slate-400">
                        <th className="px-5 py-4 font-semibold">
                          Assignment
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Group
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Confirmed by
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Student ID
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Date and time
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/10">
                      {submissions.map((submission) => (
                        <tr
                          key={submission.submission_id}
                          className="transition hover:bg-white/[0.035]"
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-white">
                              {submission.assignment_title}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-slate-200">
                              {submission.group_name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Group #{submission.group_id}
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
                              {formatDate(submission.confirmed_at)}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                              <CheckCircle2 size={13} />
                              Confirmed
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Quick actions */}
            <section>
              <p className="mb-4 text-xs font-bold uppercase tracking-[2px] text-slate-500">
                Quick actions
              </p>

              <Link
                to="/admin-assignments"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/20 hover:bg-white/[0.08]"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
                    <BookOpen size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold">Manage Assignments</h4>
                    <p className="mt-1 text-xs text-slate-500">
                      Create and update assignments.
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-cyan-300"
                />
              </Link>
            </section>

            <footer className="border-t border-white/10 py-7 text-center text-xs text-slate-500">
              © {new Date().getFullYear()} JoinEazy Campus
              <span className="mx-2 text-slate-700">•</span>
              Admin Portal
            </footer>
          </div>
        </main>
      </div>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        html {
          scroll-behavior: smooth;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

export default AdminDashboard;
