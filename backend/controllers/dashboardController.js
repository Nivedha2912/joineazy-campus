
const pool = require("../config/db");

// Student dashboard
const getStudentDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get student's group
    const groupResult = await pool.query(
      `SELECT
         g.id AS group_id,
         g.group_name
       FROM groups g
       JOIN group_members gm ON gm.group_id = g.id
       WHERE gm.user_id = $1`,
      [userId]
    );

    const group = groupResult.rows[0] || null;

    // Get assignments available to the student
    // Also check submission status using the student's actual group
    const assignmentResult = await pool.query(
      `SELECT DISTINCT
         a.id,
         a.title,
         a.description,
         a.due_date,
         a.onedrive_link,
         a.assigned_to_all,
         CASE
           WHEN s.id IS NOT NULL THEN TRUE
           ELSE FALSE
         END AS submitted,
         s.confirmed_at
       FROM assignments a
       LEFT JOIN submissions s
         ON s.assignment_id = a.id
         AND s.group_id = (
           SELECT group_id
           FROM group_members
           WHERE user_id = $1
           LIMIT 1
         )
       WHERE
         a.assigned_to_all = TRUE
         OR EXISTS (
           SELECT 1
           FROM assignment_groups ag
           JOIN group_members gm
             ON gm.group_id = ag.group_id
           WHERE ag.assignment_id = a.id
             AND gm.user_id = $1
         )
       ORDER BY a.due_date ASC`,
      [userId]
    );

    const assignments = assignmentResult.rows;

    const totalAssignments = assignments.length;

    const submittedAssignments = assignments.filter(
      (assignment) => assignment.submitted
    ).length;

    const pendingAssignments =
      totalAssignments - submittedAssignments;

    const progressPercentage =
      totalAssignments === 0
        ? 0
        : Math.round(
            (submittedAssignments / totalAssignments) * 100
          );

    res.json({
      student: {
        id: userId,
      },
      group,
      statistics: {
        totalAssignments,
        submittedAssignments,
        pendingAssignments,
        progressPercentage,
      },
      assignments,
    });
  } catch (error) {
    console.error("Student dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to load student dashboard",
    });
  }
};

// Admin dashboard
const getAdminDashboard = async (req, res) => {
  try {
    const [
      studentResult,
      groupResult,
      assignmentResult,
      submissionResult,
    ] = await Promise.all([
      pool.query(
        "SELECT COUNT(*) FROM users WHERE role = 'student'"
      ),

      pool.query(
        "SELECT COUNT(*) FROM groups"
      ),

      pool.query(
        "SELECT COUNT(*) FROM assignments"
      ),

      pool.query(
        "SELECT COUNT(*) FROM submissions"
      ),
    ]);

    const totalStudents = Number(studentResult.rows[0].count);
    const totalGroups = Number(groupResult.rows[0].count);
    const totalAssignments = Number(assignmentResult.rows[0].count);
    const totalSubmissions = Number(submissionResult.rows[0].count);

    res.json({
      statistics: {
        totalStudents,
        totalGroups,
        totalAssignments,
        totalSubmissions,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to load admin dashboard",
    });
  }
};

// Assignment progress by group (admin only)
const getGroupProgress = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         g.id AS group_id,
         g.group_name,
         COUNT(DISTINCT a.id) AS total_assignments,
         COUNT(DISTINCT s.id) AS submitted_assignments,
         (
           COUNT(DISTINCT a.id) -
           COUNT(DISTINCT s.id)
         ) AS pending_assignments
       FROM groups g
       CROSS JOIN assignments a
       LEFT JOIN assignment_groups ag
         ON ag.assignment_id = a.id
       LEFT JOIN submissions s
         ON s.assignment_id = a.id
         AND s.group_id = g.id
       WHERE
         a.assigned_to_all = TRUE
         OR ag.group_id = g.id
       GROUP BY g.id, g.group_name
       ORDER BY g.group_name`
    );

    const groups = result.rows.map((group) => {
      const total = Number(group.total_assignments);
      const submitted = Number(group.submitted_assignments);

      return {
        ...group,
        total_assignments: total,
        submitted_assignments: submitted,
        pending_assignments: Number(group.pending_assignments),
        progress_percentage:
          total === 0
            ? 0
            : Math.round((submitted / total) * 100),
      };
    });

    res.json({
      groups,
    });
  } catch (error) {
    console.error("Group progress error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve group progress",
    });
  }
};

module.exports = {
  getStudentDashboard,
  getAdminDashboard,
  getGroupProgress,
};
