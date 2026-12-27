import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  BarChart3,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getActiveDashboardPage } from "../utils/dashboardNavigation";

const roleNavigation = {
  student: [
    { id: "dashboard", label: "Dashboard", to: "/student-dashboard", icon: LayoutDashboard },
    { id: "groups", label: "My Groups", to: "/groups", icon: Users },
    { id: "assignments", label: "Assignments", to: "/student-dashboard#assignments", icon: ClipboardList },
    { id: "courses", label: "Courses", to: "/student-dashboard#courses", icon: BookOpen },
  ],
  admin: [
    { id: "dashboard", label: "Dashboard", to: "/admin-dashboard", icon: LayoutDashboard },
    { id: "students", label: "Students", to: "/admin-students", icon: Users },
    { id: "professors", label: "Professors", to: "/admin-professors", icon: GraduationCap },
    { id: "assignments", label: "Assignments", to: "/admin-assignments", icon: ClipboardList },
  ],
  professor: [
    { id: "dashboard", label: "Overview", to: "/professor-dashboard", icon: LayoutDashboard },
    { id: "courses", label: "Courses", to: "/professor-courses", icon: BookOpen },
    { id: "assignments", label: "Assignments", to: "/professor-assignments", icon: ClipboardList },
    { id: "individual-analytics", label: "Individual Analytics", to: "/professor-dashboard#individual-analytics", icon: BarChart3 },
    { id: "group-analytics", label: "Group Analytics", to: "/professor-dashboard#group-analytics", icon: BarChart3 },
  ],
};

const roleLabels = {
  student: "Student Portal",
  admin: "Campus Administration",
  professor: "Professor Workspace",
};

function DashboardShell({ children, pageTitle, role }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activePage = getActiveDashboardPage(role, location);
  const navigation = roleNavigation[role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#080d1b] text-slate-100 lg:flex">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-[100dvh] w-64 shrink-0 flex-col overflow-y-auto border-r border-white/10 bg-[#0c1424] transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          to={role === "admin" ? "/admin-dashboard" : role === "professor" ? "/professor-dashboard" : "/student-dashboard"}
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 border-b border-white/10 px-6 py-6"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
            <GraduationCap size={22} />
          </span>
          <span>
            <span className="block text-base font-bold text-white">JoinEazy</span>
            <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.16em] text-slate-500">
              {roleLabels[role] || "Campus Workspace"}
            </span>
          </span>
        </Link>

        <nav aria-label={`${roleLabels[role] || "Dashboard"} navigation`} className="space-y-1 px-3 py-6">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 p-4">
          <div className="flex min-w-0 items-center gap-3 rounded-lg bg-white/[0.04] p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-200">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">
                {user?.name || "User"}
              </span>
              <span className="block text-xs capitalize text-slate-500">{role}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-400 transition-colors hover:bg-rose-400/10 hover:text-rose-300"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between border-b border-white/10 bg-[#080d1b]/95 px-4 backdrop-blur sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/[0.05] lg:hidden"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div className="min-w-0">
              <p className="hidden text-xs text-slate-500 sm:block">
                {roleLabels[role] || "Campus"} / Workspace
              </p>
              <h1 className="truncate text-base font-semibold text-white sm:mt-1">
                {pageTitle}
              </h1>
            </div>
          </div>
          <p className="hidden max-w-[40%] truncate text-sm font-medium text-slate-300 sm:block">
            {user?.name}
          </p>
        </header>
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          {children}
        </div>
      </main>
    </div>
  );
}

export default DashboardShell;
