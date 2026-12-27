export function getActiveDashboardPage(role, { pathname, hash }) {
  if (role === "student") {
    if (pathname === "/groups") return "groups";
    if (pathname.startsWith("/student/courses/")) return "courses";
  }

  if (role === "admin") {
    if (pathname === "/admin-students") return "students";
    if (pathname === "/admin-professors") return "professors";
    if (pathname === "/admin-assignments") return "assignments";
    if (pathname === "/admin-dashboard") return "dashboard";
  }

  if (role === "professor" && pathname === "/professor-courses") {
    return "courses";
  }

  if (role === "professor" && pathname === "/professor-assignments") {
    return "assignments";
  }

  if (role === "professor" && pathname === "/professor-dashboard") {
    if (hash === "#assignments") return "assignments";
    if (hash === "#courses") return "courses";
    if (hash === "#individual-analytics") return "individual-analytics";
    if (hash === "#group-analytics") return "group-analytics";
  }

  if (hash === "#assignments") return "assignments";
  if (hash === "#courses") return "courses";
  return "dashboard";
}
