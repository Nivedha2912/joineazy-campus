
const pool = require("../config/db");

// ==========================================
// STUDENT DASHBOARD
// ==========================================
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

    // Include enrolled course assignments and the existing legacy group assignments.
    const assignmentResult = await pool.query(
      `SELECT DISTINCT
         a.id,
         a.title,
         a.description,
         a.due_date,
         a.onedrive_link,
         a.assigned_to_all,
         a.submission_type,
         CASE
           WHEN a.submission_type = 'individual'
             THEN individual_submission.id IS NOT NULL
           ELSE s.id IS NOT NULL
         END AS submitted,
         CASE
           WHEN a.submission_type = 'individual'
             THEN individual_submission.submitted_at
           ELSE s.confirmed_at
         END AS confirmed_at
       FROM assignments a
       LEFT JOIN submissions s
         ON s.assignment_id = a.id
         AND s.group_id = (
           SELECT gm.group_id
           FROM group_members gm
           WHERE gm.user_id = $1
             AND (
               NOT EXISTS (
                 SELECT 1
                 FROM assignment_groups target
                 WHERE target.assignment_id = a.id
               )
               OR EXISTS (
                 SELECT 1
                 FROM assignment_groups target
                 WHERE target.assignment_id = a.id
                   AND target.group_id = gm.group_id
               )
             )
           LIMIT 1
         )
       LEFT JOIN individual_submissions individual_submission
         ON individual_submission.assignment_id = a.id
         AND individual_submission.student_id = $1
       WHERE
         (
           a.course_id IS NOT NULL
           AND (
             (
               a.submission_type = 'individual'
               AND EXISTS (
                 SELECT 1
                 FROM course_enrollments ce
                 WHERE ce.course_id = a.course_id
                   AND ce.student_id = $1
               )
             )
             OR (
               a.submission_type = 'group'
               AND EXISTS (
                 SELECT 1
                 FROM group_members gm
                 JOIN groups g ON g.id = gm.group_id
                 WHERE gm.user_id = $1
                   AND EXISTS (
                     SELECT 1
                     FROM course_enrollments ce
                     WHERE ce.course_id = a.course_id
                       AND ce.student_id = g.created_by
                   )
                   AND (
                     NOT EXISTS (
                       SELECT 1
                       FROM assignment_groups target
                       WHERE target.assignment_id = a.id
                     )
                     OR EXISTS (
                       SELECT 1
                       FROM assignment_groups target
                       WHERE target.assignment_id = a.id
                         AND target.group_id = gm.group_id
                     )
                   )
               )
             )
           )
         )
         OR (
           a.course_id IS NULL
           AND (
             a.assigned_to_all = TRUE
             OR EXISTS (
               SELECT 1
               FROM assignment_groups ag
               JOIN group_members gm
                 ON gm.group_id = ag.group_id
               WHERE ag.assignment_id = a.id
                 AND gm.user_id = $1
             )
           )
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

// ==========================================
// ADMIN DASHBOARD
// ==========================================
const getAdminDashboard = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE role = 'student') AS total_students,
         (SELECT COUNT(*) FROM users WHERE role = 'professor') AS total_professors,
         (SELECT COUNT(*) FROM courses) AS total_courses,
         (SELECT COUNT(*) FROM groups) AS total_groups,
         (SELECT COUNT(*) FROM assignments) AS total_assignments,
         (SELECT COUNT(*) FROM assignments
          WHERE submission_type = 'individual')
           AS total_individual_assignments,
         (SELECT COUNT(*) FROM assignments
          WHERE submission_type = 'group')
           AS total_group_assignments,
         (SELECT COUNT(DISTINCT (s.assignment_id, s.group_id))
          FROM submissions s
          JOIN assignments a ON a.id = s.assignment_id
          WHERE a.submission_type = 'group') AS total_group_submissions,
         (SELECT COUNT(DISTINCT (isub.assignment_id, isub.student_id))
          FROM individual_submissions isub
          JOIN assignments a ON a.id = isub.assignment_id
          WHERE a.submission_type = 'individual')
              AS total_individual_submissions,
         (SELECT COUNT(DISTINCT (a.id, ce.student_id))
          FROM assignments a
          JOIN course_enrollments ce ON ce.course_id = a.course_id
          WHERE a.submission_type = 'individual')
           AS eligible_individual_submissions,
         (SELECT COUNT(DISTINCT (a.id, isub.student_id))
          FROM individual_submissions isub
          JOIN assignments a ON a.id = isub.assignment_id
          JOIN course_enrollments ce
            ON ce.course_id = a.course_id
           AND ce.student_id = isub.student_id
          WHERE a.submission_type = 'individual')
           AS completed_individual_submissions,
         (SELECT COUNT(DISTINCT (a.id, g.id))
          FROM assignments a
          CROSS JOIN groups g
          WHERE a.submission_type = 'group'
            AND (
              (
                a.course_id IS NOT NULL
                AND EXISTS (
                  SELECT 1
                  FROM course_enrollments ce
                  WHERE ce.course_id = a.course_id
                    AND ce.student_id = g.created_by
                )
                AND (
                  NOT EXISTS (
                    SELECT 1
                    FROM assignment_groups target
                    WHERE target.assignment_id = a.id
                  )
                  OR EXISTS (
                    SELECT 1
                    FROM assignment_groups target
                    WHERE target.assignment_id = a.id
                      AND target.group_id = g.id
                  )
                )
              )
              OR (
                a.course_id IS NULL
                AND (
                  a.assigned_to_all = TRUE
                  OR EXISTS (
                    SELECT 1
                    FROM assignment_groups target
                    WHERE target.assignment_id = a.id
                      AND target.group_id = g.id
                  )
                )
              )
            ))
           AS eligible_group_submissions,
         (SELECT COUNT(DISTINCT (a.id, g.id))
          FROM submissions s
          JOIN assignments a ON a.id = s.assignment_id
          JOIN groups g ON g.id = s.group_id
          WHERE a.submission_type = 'group'
            AND (
              (
                a.course_id IS NOT NULL
                AND EXISTS (
                  SELECT 1
                  FROM course_enrollments ce
                  WHERE ce.course_id = a.course_id
                    AND ce.student_id = g.created_by
                )
                AND (
                  NOT EXISTS (
                    SELECT 1
                    FROM assignment_groups target
                    WHERE target.assignment_id = a.id
                  )
                  OR EXISTS (
                    SELECT 1
                    FROM assignment_groups target
                    WHERE target.assignment_id = a.id
                      AND target.group_id = g.id
                  )
                )
              )
              OR (
                a.course_id IS NULL
                AND (
                  a.assigned_to_all = TRUE
                  OR EXISTS (
                    SELECT 1
                    FROM assignment_groups target
                    WHERE target.assignment_id = a.id
                      AND target.group_id = g.id
                  )
                )
              )
            ))
           AS completed_group_submissions`
    );
    const counts = result.rows[0];
    const totalGroupSubmissions = Number(counts.total_group_submissions);
    const totalIndividualSubmissions = Number(
      counts.total_individual_submissions
    );
    const eligibleGroupSubmissions = Number(counts.eligible_group_submissions);
    const eligibleIndividualSubmissions = Number(
      counts.eligible_individual_submissions
    );
    const completedGroupSubmissions = Number(
      counts.completed_group_submissions
    );
    const completedIndividualSubmissions = Number(
      counts.completed_individual_submissions
    );
    const totalEligibleSubmissions =
      eligibleGroupSubmissions + eligibleIndividualSubmissions;
    const totalCompletedEligibleSubmissions =
      completedGroupSubmissions + completedIndividualSubmissions;

    res.json({
      statistics: {
        totalStudents: Number(counts.total_students),
        totalProfessors: Number(counts.total_professors),
        totalCourses: Number(counts.total_courses),
        totalGroups: Number(counts.total_groups),
        totalAssignments: Number(counts.total_assignments),
        totalIndividualAssignments: Number(
          counts.total_individual_assignments
        ),
        totalGroupAssignments: Number(counts.total_group_assignments),
        totalGroupSubmissions,
        totalIndividualSubmissions,
        totalSubmissions: totalGroupSubmissions + totalIndividualSubmissions,
        eligibleGroupSubmissions,
        eligibleIndividualSubmissions,
        totalEligibleSubmissions,
        pendingSubmissions: Math.max(
          0,
          totalEligibleSubmissions - totalCompletedEligibleSubmissions
        ),
        completedEligibleSubmissions: totalCompletedEligibleSubmissions,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to load admin dashboard",
    });
  }
};

// ==========================================
// PROFESSOR DASHBOARD
// ==========================================
const getProfessorDashboard = async (req, res) => {
  try {
    const professorId = req.user.id;

    const [
      courseResult,
      assignmentResult,
      studentResult,
      legacyAssignmentResult,
    ] = await Promise.all([
      pool.query(
        `SELECT
           c.id,
           c.course_name,
           c.course_code,
           c.description,
           COALESCE(
             (SELECT json_agg(
               json_build_object(
                 'id', g.id,
                 'group_name', g.group_name,
                 'leader_name', leader.name
               ) ORDER BY g.group_name
             )
              FROM groups g
              JOIN users leader ON leader.id = g.created_by
              JOIN course_enrollments ce
                ON ce.course_id = c.id
               AND ce.student_id = g.created_by
              WHERE EXISTS (
                SELECT 1
                FROM group_members gm
                WHERE gm.group_id = g.id
                  AND gm.user_id = g.created_by
              )),
             '[]'::json
           ) AS eligible_groups,
           (SELECT COUNT(DISTINCT ce.student_id)
            FROM course_enrollments ce
            WHERE ce.course_id = c.id) AS student_count
         FROM courses c
         WHERE c.professor_id = $1
         ORDER BY c.course_name`,
        [professorId]
      ),
      pool.query(
        `SELECT
           a.id,
           a.course_id,
           c.course_name,
           c.course_code,
           a.title,
           a.description,
           a.due_date,
           a.onedrive_link,
           a.submission_type,
           ARRAY(
             SELECT ag.group_id
             FROM assignment_groups ag
             WHERE ag.assignment_id = a.id
             ORDER BY ag.group_id
           ) AS group_ids,
           CASE
             WHEN a.submission_type = 'individual' THEN
               (SELECT COUNT(DISTINCT isub.student_id)
                FROM individual_submissions isub
                JOIN course_enrollments ce
                  ON ce.course_id = a.course_id
                 AND ce.student_id = isub.student_id
                WHERE isub.assignment_id = a.id)
             ELSE
               (SELECT COUNT(DISTINCT g.id)
                FROM submissions s
                JOIN groups g ON g.id = s.group_id
                JOIN course_enrollments ce
                  ON ce.course_id = a.course_id
                 AND ce.student_id = g.created_by
                WHERE s.assignment_id = a.id
                  AND EXISTS (
                    SELECT 1
                    FROM group_members leader_member
                    WHERE leader_member.group_id = g.id
                      AND leader_member.user_id = g.created_by
                  )
                  AND (
                    NOT EXISTS (
                      SELECT 1
                      FROM assignment_groups target
                      WHERE target.assignment_id = a.id
                    )
                    OR EXISTS (
                      SELECT 1
                      FROM assignment_groups target
                      WHERE target.assignment_id = a.id
                        AND target.group_id = g.id
                    )
                  ))
           END AS submitted_count,
           CASE
             WHEN a.submission_type = 'individual' THEN
               (SELECT COUNT(DISTINCT ce.student_id)
                FROM course_enrollments ce
                WHERE ce.course_id = a.course_id)
             ELSE
               (SELECT COUNT(DISTINCT g.id)
                FROM groups g
                JOIN course_enrollments ce
                  ON ce.course_id = a.course_id
                 AND ce.student_id = g.created_by
                WHERE EXISTS (
                  SELECT 1
                  FROM group_members leader_member
                  WHERE leader_member.group_id = g.id
                    AND leader_member.user_id = g.created_by
                )
                  AND (
                    NOT EXISTS (
                      SELECT 1
                      FROM assignment_groups target
                      WHERE target.assignment_id = a.id
                    )
                    OR EXISTS (
                      SELECT 1
                      FROM assignment_groups target
                      WHERE target.assignment_id = a.id
                        AND target.group_id = g.id
                    )
                  ))
           END AS eligible_count,
           CASE
             WHEN a.submission_type = 'individual' THEN COALESCE(
               (SELECT json_agg(
                 json_build_object(
                   'id', u.id,
                   'name', u.name,
                   'email', u.email,
                   'student_id', u.student_id,
                   'submitted', EXISTS (
                     SELECT 1
                     FROM individual_submissions isub
                     WHERE isub.assignment_id = a.id
                       AND isub.student_id = ce.student_id
                   )
                 ) ORDER BY u.name
               )
                FROM course_enrollments ce
                JOIN users u ON u.id = ce.student_id
                WHERE ce.course_id = a.course_id),
               '[]'::json
             )
             ELSE COALESCE(
               (SELECT json_agg(
                 json_build_object(
                   'id', g.id,
                   'group_name', g.group_name,
                   'leader_name', leader.name,
                   'submitted', EXISTS (
                     SELECT 1
                     FROM submissions s
                     WHERE s.assignment_id = a.id
                       AND s.group_id = g.id
                   )
                 ) ORDER BY g.group_name
               )
                FROM groups g
                JOIN users leader ON leader.id = g.created_by
                JOIN course_enrollments ce
                  ON ce.course_id = a.course_id
                 AND ce.student_id = g.created_by
                WHERE a.submission_type = 'group'
                  AND EXISTS (
                    SELECT 1
                    FROM group_members leader_member
                    WHERE leader_member.group_id = g.id
                      AND leader_member.user_id = g.created_by
                  )
                  AND (
                    NOT EXISTS (
                      SELECT 1
                      FROM assignment_groups target
                      WHERE target.assignment_id = a.id
                    )
                    OR EXISTS (
                      SELECT 1
                      FROM assignment_groups target
                      WHERE target.assignment_id = a.id
                        AND target.group_id = g.id
                    )
                  )),
               '[]'::json
             )
           END AS recipients
         FROM assignments a
         JOIN courses c ON c.id = a.course_id
         WHERE c.professor_id = $1
         ORDER BY a.due_date ASC, a.id ASC`,
        [professorId]
      ),
      pool.query(
        `SELECT COUNT(DISTINCT ce.student_id) AS total
         FROM courses c
         JOIN course_enrollments ce ON ce.course_id = c.id
         WHERE c.professor_id = $1`,
        [professorId]
      ),
      pool.query(
        `WITH professor_eligible_groups AS (
           SELECT DISTINCT
             g.id,
             g.group_name,
             leader.name AS leader_name
           FROM groups g
           JOIN users leader ON leader.id = g.created_by
           WHERE EXISTS (
             SELECT 1
             FROM group_members gm
             WHERE gm.group_id = g.id
               AND gm.user_id = g.created_by
           )
             AND EXISTS (
               SELECT 1
               FROM course_enrollments ce
               JOIN courses c ON c.id = ce.course_id
               WHERE c.professor_id = $1
                 AND ce.student_id = g.created_by
             )
         )
         SELECT
           a.id,
           a.title,
           a.description,
           a.due_date,
           a.submission_type,
           a.assigned_to_all,
           a.created_by,
           a.course_id,
           a.professor_id,
           NULL::text AS course_name,
           NULL::text AS course_code,
           creator.role AS created_by_role,
           ARRAY(
             SELECT ag.group_id
             FROM assignment_groups ag
             WHERE ag.assignment_id = a.id
             ORDER BY ag.group_id
           ) AS group_ids,
           (
             SELECT COUNT(DISTINCT eligible_group.id)
             FROM professor_eligible_groups eligible_group
             WHERE a.submission_type = 'group'
               AND (
                 a.assigned_to_all = TRUE
                 OR EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = a.id
                     AND target.group_id = eligible_group.id
                 )
               )
           ) AS eligible_count,
           (
             SELECT COUNT(DISTINCT eligible_group.id)
             FROM professor_eligible_groups eligible_group
             JOIN submissions s
               ON s.assignment_id = a.id
              AND s.group_id = eligible_group.id
             WHERE a.submission_type = 'group'
               AND (
                 a.assigned_to_all = TRUE
                 OR EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = a.id
                     AND target.group_id = eligible_group.id
                 )
               )
           ) AS submitted_count,
           COALESCE(
             (
               SELECT json_agg(
                 json_build_object(
                   'id', eligible_group.id,
                   'group_name', eligible_group.group_name,
                   'leader_name', eligible_group.leader_name,
                   'submitted', EXISTS (
                     SELECT 1
                     FROM submissions s
                     WHERE s.assignment_id = a.id
                       AND s.group_id = eligible_group.id
                   )
                 ) ORDER BY eligible_group.group_name
               )
               FROM professor_eligible_groups eligible_group
               WHERE a.submission_type = 'group'
                 AND (
                   a.assigned_to_all = TRUE
                   OR EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = a.id
                       AND target.group_id = eligible_group.id
                   )
                 )
             ),
             '[]'::json
           ) AS recipients
         FROM assignments a
         JOIN users creator ON creator.id = a.created_by
         WHERE a.course_id IS NULL
           AND a.professor_id IS NULL
           AND creator.role = 'admin'
         ORDER BY a.due_date ASC, a.id ASC`,
        [professorId]
      ),
    ]);

    const assignmentsByCourse = new Map();
    for (const assignment of assignmentResult.rows) {
      const submittedCount = Number(assignment.submitted_count);
      const eligibleCount = Number(assignment.eligible_count);
      const assignmentWithStats = {
        ...assignment,
        submitted_count: submittedCount,
        eligible_count: eligibleCount,
        pending_count: Math.max(0, eligibleCount - submittedCount),
        progress_percentage: eligibleCount
          ? Math.round((submittedCount / eligibleCount) * 100)
          : null,
      };
      const courseAssignments =
        assignmentsByCourse.get(assignment.course_id) || [];
      courseAssignments.push(assignmentWithStats);
      assignmentsByCourse.set(assignment.course_id, courseAssignments);
    }

    const courses = courseResult.rows.map((course) => {
      const courseAssignments = assignmentsByCourse.get(course.id) || [];
      const assignmentCount = courseAssignments.length;
      const individualAssignments = courseAssignments.filter(
        (assignment) => assignment.submission_type === "individual"
      );
      const groupAssignments = courseAssignments.filter(
        (assignment) => assignment.submission_type === "group"
      );
      const sum = (items, key) =>
        items.reduce((total, assignment) => total + assignment[key], 0);
      const individualEligibleCount = sum(
        individualAssignments,
        "eligible_count"
      );
      const individualSubmittedCount = sum(
        individualAssignments,
        "submitted_count"
      );
      const groupEligibleCount = sum(groupAssignments, "eligible_count");
      const groupSubmittedCount = sum(groupAssignments, "submitted_count");
      const eligibleCount = individualEligibleCount + groupEligibleCount;
      const submittedCount = individualSubmittedCount + groupSubmittedCount;

      return {
        ...course,
        student_count: Number(course.student_count),
        eligible_count: eligibleCount,
        assignment_count: assignmentCount,
        individual_assignment_count: individualAssignments.length,
        group_assignment_count: groupAssignments.length,
        submitted_count: submittedCount,
        pending_count: Math.max(0, eligibleCount - submittedCount),
        progress_percentage: eligibleCount
          ? Math.round((submittedCount / eligibleCount) * 100)
          : null,
        individual_eligible_count: individualEligibleCount,
        individual_submitted_count: individualSubmittedCount,
        individual_pending_count: Math.max(
          0,
          individualEligibleCount - individualSubmittedCount
        ),
        individual_progress_percentage: individualEligibleCount
          ? Math.round(
              (individualSubmittedCount / individualEligibleCount) * 100
            )
          : null,
        group_eligible_count: groupEligibleCount,
        group_submitted_count: groupSubmittedCount,
        group_pending_count: Math.max(
          0,
          groupEligibleCount - groupSubmittedCount
        ),
        group_progress_percentage: groupEligibleCount
          ? Math.round((groupSubmittedCount / groupEligibleCount) * 100)
          : null,
        assignments: courseAssignments,
      };
    });

    const assignments = assignmentResult.rows;
    const individualAssignments = assignments.filter(
      (assignment) => assignment.submission_type === "individual"
    );
    const groupAssignments = assignments.filter(
      (assignment) => assignment.submission_type === "group"
    );
    const sum = (items, key) =>
      items.reduce(
        (total, assignment) => total + Number(assignment[key] || 0),
        0
      );
    const individualEligibleSubmissions = sum(
      individualAssignments,
      "eligible_count"
    );
    const individualCompletedSubmissions = sum(
      individualAssignments,
      "submitted_count"
    );
    const groupEligibleSubmissions = sum(groupAssignments, "eligible_count");
    const groupCompletedSubmissions = sum(groupAssignments, "submitted_count");
    const totalEligibleSubmissions =
      individualEligibleSubmissions + groupEligibleSubmissions;
    const totalSubmissions =
      individualCompletedSubmissions + groupCompletedSubmissions;
    const totalPendingSubmissions = Math.max(
      0,
      totalEligibleSubmissions - totalSubmissions
    );
    const eligibleGroupIds = new Set();
    for (const course of courses) {
      for (const group of course.eligible_groups || []) {
        if (group.id != null) eligibleGroupIds.add(String(group.id));
      }
    }
    const legacyAssignments = legacyAssignmentResult.rows.map((assignment) => {
      const submittedCount = Number(assignment.submitted_count);
      const eligibleCount = Number(assignment.eligible_count);
      return {
        ...assignment,
        submitted_count: submittedCount,
        eligible_count: eligibleCount,
        pending_count: Math.max(0, eligibleCount - submittedCount),
        progress_percentage: eligibleCount
          ? Math.round((submittedCount / eligibleCount) * 100)
          : null,
      };
    });

    res.json({
      statistics: {
        totalCourses: courses.length,
        totalStudents: Number(studentResult.rows[0].total),
        totalEligibleStudents: Number(studentResult.rows[0].total),
        totalEligibleGroups: eligibleGroupIds.size,
        totalAssignments: assignments.length,
        totalIndividualAssignments: individualAssignments.length,
        totalGroupAssignments: groupAssignments.length,
        totalSubmissions,
        completedSubmissions: totalSubmissions,
        pendingSubmissions: totalPendingSubmissions,
        totalEligibleSubmissions,
        individualEligibleSubmissions,
        individualCompletedSubmissions,
        individualPendingSubmissions: Math.max(
          0,
          individualEligibleSubmissions - individualCompletedSubmissions
        ),
        groupEligibleSubmissions,
        groupCompletedSubmissions,
        groupPendingSubmissions: Math.max(
          0,
          groupEligibleSubmissions - groupCompletedSubmissions
        ),
        completionPercentage: totalEligibleSubmissions
          ? Math.round((totalSubmissions / totalEligibleSubmissions) * 100)
          : null,
      },
      courses,
      legacyAssignments,
    });
  } catch (error) {
    console.error("Professor dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to load professor dashboard",
    });
  }
};

// ==========================================
// GROUP PROGRESS (ADMIN ONLY)
// ==========================================
const getGroupProgress = async (req, res) => {
  try {
    const result = await pool.query(
      `WITH eligible_group_assignments AS (
         SELECT g.id AS group_id, a.id AS assignment_id
         FROM groups g
         CROSS JOIN assignments a
         WHERE a.submission_type = 'group'
           AND (
             (
               a.course_id IS NULL
               AND (
                 a.assigned_to_all = TRUE
                 OR EXISTS (
                   SELECT 1
                   FROM assignment_groups ag
                   WHERE ag.assignment_id = a.id
                     AND ag.group_id = g.id
                 )
               )
             )
             OR (
               a.course_id IS NOT NULL
               AND EXISTS (
                 SELECT 1
                 FROM course_enrollments ce
                 WHERE ce.course_id = a.course_id
                   AND ce.student_id = g.created_by
                 )
                 AND (
                   NOT EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = a.id
                   )
                   OR EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = a.id
                       AND target.group_id = g.id
                   )
                 )
             )
           )
       )
       SELECT
         g.id AS group_id,
         g.group_name,
         COUNT(DISTINCT ega.assignment_id) AS total_assignments,
         COUNT(DISTINCT s.id) AS submitted_assignments,
         COUNT(DISTINCT ega.assignment_id) - COUNT(DISTINCT s.id)
           AS pending_assignments
       FROM groups g
       LEFT JOIN eligible_group_assignments ega ON ega.group_id = g.id
       LEFT JOIN submissions s
         ON s.assignment_id = ega.assignment_id
        AND s.group_id = g.id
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

// ==========================================
// EXPORT FUNCTIONS
// ==========================================
module.exports = {
  getStudentDashboard,
  getAdminDashboard,
  getProfessorDashboard,
  getGroupProgress,
};
