import DashboardShell from "./DashboardShell";

function StudentShell({ children, pageTitle }) {
  return (
    <DashboardShell role="student" pageTitle={pageTitle}>
      {children}
    </DashboardShell>
  );
}

export default StudentShell;
