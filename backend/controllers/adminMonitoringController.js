const pool = require("../config/db");

const studentAssignmentCtes = `
  WITH eligible_student_assignments AS (
    SELECT
      ce.student_id,
      a.id AS assignment_id,
      isub.id IS NOT NULL AS submitted,
      isub.submitted_at AS submitted_at
    FROM course_enrollments ce
    JOIN assignments a
      ON a.course_id = ce.course_id
     AND a.submission_type = 'individual'
    LEFT JOIN individual_submissions isub
      ON isub.assignment_id = a.id
     AND isub.student_id = ce.student_id

    UNION ALL

    SELECT
      gm.user_id AS student_id,
      a.id AS assignment_id,
      EXISTS (
        SELECT 1
        FROM submissions s
        WHERE s.assignment_id = a.id
          AND s.group_id = g.id
      ) AS submitted,
      (
        SELECT MAX(s.confirmed_at)
        FROM submissions s
        WHERE s.assignment_id = a.id
          AND s.group_id = g.id
      ) AS submitted_at
    FROM group_members gm
    JOIN groups g ON g.id = gm.group_id
    JOIN assignments a ON a.submission_type = 'group'
    WHERE (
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
    )
  ),
  student_assignment_status AS (
    SELECT
      student_id,
      assignment_id,
      BOOL_OR(submitted) AS submitted
    FROM eligible_student_assignments
    GROUP BY student_id, assignment_id
  ),
  student_work AS (
    SELECT
      student_id,
      COUNT(*) AS assigned_task_count,
      COUNT(*) FILTER (WHERE submitted) AS completed_submission_count
    FROM student_assignment_status
    GROUP BY student_id
  ),
  student_activity AS (
    SELECT student_id, MAX(submitted_at) AS last_submission_at
    FROM (
      SELECT student_id, submitted_at
      FROM individual_submissions
      UNION ALL
      SELECT gm.user_id AS student_id, s.confirmed_at AS submitted_at
      FROM submissions s
      JOIN group_members gm ON gm.group_id = s.group_id
    ) activity
    GROUP BY student_id
  ),
  student_courses AS (
    SELECT
      ce.student_id,
      COUNT(DISTINCT c.id) AS course_count,
      JSONB_AGG(
        JSONB_BUILD_OBJECT(
          'id', c.id,
          'course_name', c.course_name,
          'course_code', c.course_code
        ) ORDER BY c.course_name
      ) AS courses
    FROM course_enrollments ce
    JOIN courses c ON c.id = ce.course_id
    GROUP BY ce.student_id
  ),
  student_groups AS (
    SELECT
      gm.user_id AS student_id,
      COUNT(DISTINCT g.id) AS group_count,
      JSONB_AGG(
        JSONB_BUILD_OBJECT(
          'id', g.id,
          'group_name', g.group_name,
          'role', CASE WHEN g.created_by = gm.user_id THEN 'leader' ELSE 'member' END
        ) ORDER BY g.group_name
      ) AS groups
    FROM group_members gm
    JOIN groups g ON g.id = gm.group_id
    GROUP BY gm.user_id
  )
`;

const professorAssignmentMetricsCte = `
  WITH professor_assignments AS (
    SELECT
      c.professor_id AS professor_id,
      a.id AS assignment_id,
      a.title,
      a.description,
      a.due_date,
      a.submission_type,
      a.course_id,
      c.course_name,
      c.course_code,
      a.assigned_to_all
    FROM courses c
    JOIN assignments a ON a.course_id = c.id

    UNION ALL

    SELECT
      a.professor_id,
      a.id,
      a.title,
      a.description,
      a.due_date,
      a.submission_type,
      a.course_id,
      NULL::text AS course_name,
      NULL::text AS course_code,
      a.assigned_to_all
    FROM assignments a
    JOIN users p ON p.id = a.professor_id AND p.role = 'professor'
    WHERE a.course_id IS NULL
  ),
  assignment_metrics AS (
    SELECT
      pa.*,
      CASE
        WHEN pa.submission_type = 'individual' THEN
          (SELECT COUNT(DISTINCT ce.student_id)
           FROM course_enrollments ce
           WHERE ce.course_id = pa.course_id)
        ELSE
          (SELECT COUNT(DISTINCT g.id)
           FROM groups g
           WHERE (
             (
               pa.course_id IS NOT NULL
               AND EXISTS (
                 SELECT 1
                 FROM course_enrollments ce
                 WHERE ce.course_id = pa.course_id
                   AND ce.student_id = g.created_by
               )
               AND (
                 NOT EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = pa.assignment_id
                 )
                 OR EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = pa.assignment_id
                     AND target.group_id = g.id
                 )
               )
             )
             OR (
               pa.course_id IS NULL
               AND (
                 pa.assigned_to_all = TRUE
                 OR EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = pa.assignment_id
                     AND target.group_id = g.id
                 )
               )
             )
           ))
      END AS eligible_count,
      CASE
        WHEN pa.submission_type = 'individual' THEN
          (SELECT COUNT(DISTINCT isub.student_id)
           FROM individual_submissions isub
           JOIN course_enrollments ce
             ON ce.course_id = pa.course_id
            AND ce.student_id = isub.student_id
           WHERE isub.assignment_id = pa.assignment_id)
        ELSE
          (SELECT COUNT(DISTINCT s.group_id)
           FROM submissions s
           JOIN groups g ON g.id = s.group_id
           WHERE s.assignment_id = pa.assignment_id
             AND (
               (
                 pa.course_id IS NOT NULL
                 AND EXISTS (
                   SELECT 1
                   FROM course_enrollments ce
                   WHERE ce.course_id = pa.course_id
                     AND ce.student_id = g.created_by
                 )
                 AND (
                   NOT EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = pa.assignment_id
                   )
                   OR EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = pa.assignment_id
                       AND target.group_id = g.id
                   )
                 )
               )
               OR (
                 pa.course_id IS NULL
                 AND (
                   pa.assigned_to_all = TRUE
                   OR EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = pa.assignment_id
                       AND target.group_id = g.id
                   )
                 )
               )
             ))
      END AS submitted_count
    FROM professor_assignments pa
  )
`;

function numberOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

const getAdminStudents = async (_req, res) => {
  try {
    const result = await pool.query(
      `${studentAssignmentCtes}
       SELECT
         u.id,
         u.name,
         u.email,
         u.student_id,
         u.created_at,
         COALESCE(sc.course_count, 0) AS course_count,
         COALESCE(sc.courses, '[]'::jsonb) AS courses,
         COALESCE(sg.group_count, 0) AS group_count,
         COALESCE(sg.groups, '[]'::jsonb) AS groups,
         COALESCE(sw.assigned_task_count, 0) AS assigned_task_count,
         COALESCE(sw.completed_submission_count, 0) AS completed_submission_count,
         GREATEST(
           0,
           COALESCE(sw.assigned_task_count, 0) -
             COALESCE(sw.completed_submission_count, 0)
         ) AS pending_submission_count,
         CASE
           WHEN COALESCE(sw.assigned_task_count, 0) = 0 THEN NULL
           ELSE ROUND(
             COALESCE(sw.completed_submission_count, 0)::numeric * 100 /
               sw.assigned_task_count
           )
         END AS completion_percentage,
         sa.last_submission_at
       FROM users u
       LEFT JOIN student_courses sc ON sc.student_id = u.id
       LEFT JOIN student_groups sg ON sg.student_id = u.id
       LEFT JOIN student_work sw ON sw.student_id = u.id
       LEFT JOIN student_activity sa ON sa.student_id = u.id
       WHERE u.role = 'student'
       ORDER BY u.name, u.id`
    );

    return res.json({
      students: result.rows.map((student) => ({
        ...student,
        course_count: numberOrZero(student.course_count),
        group_count: numberOrZero(student.group_count),
        assigned_task_count: numberOrZero(student.assigned_task_count),
        completed_submission_count: numberOrZero(
          student.completed_submission_count
        ),
        pending_submission_count: numberOrZero(
          student.pending_submission_count
        ),
        completion_percentage:
          student.completion_percentage == null
            ? null
            : numberOrZero(student.completion_percentage),
        activity_status: student.last_submission_at
          ? "Submission recorded"
          : "No submissions recorded",
      })),
    });
  } catch (error) {
    console.error("Admin student monitoring error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve student monitoring data",
    });
  }
};

const getAdminStudentDetails = async (req, res) => {
  const studentId = Number(req.params.studentId);
  if (!Number.isInteger(studentId) || studentId < 1) {
    return res.status(400).json({ message: "Invalid student ID" });
  }

  try {
    const studentResult = await pool.query(
      `SELECT id, name, email, student_id, created_at
       FROM users
       WHERE id = $1 AND role = 'student'`,
      [studentId]
    );
    if (!studentResult.rows.length) {
      return res.status(404).json({ message: "Student not found" });
    }

    const [coursesResult, groupsResult, assignmentsResult] = await Promise.all([
      pool.query(
        `SELECT c.id, c.course_name, c.course_code
         FROM course_enrollments ce
         JOIN courses c ON c.id = ce.course_id
         WHERE ce.student_id = $1
         ORDER BY c.course_name`,
        [studentId]
      ),
      pool.query(
        `SELECT
           g.id,
           g.group_name,
           g.created_by = gm.user_id AS is_leader,
           leader.name AS leader_name
         FROM group_members gm
         JOIN groups g ON g.id = gm.group_id
         LEFT JOIN users leader ON leader.id = g.created_by
         WHERE gm.user_id = $1
         ORDER BY g.group_name`,
        [studentId]
      ),
      pool.query(
        `WITH eligible_assignments AS (
           SELECT
             a.id AS assignment_id,
             a.title,
             a.description,
             a.due_date,
             a.submission_type,
             c.course_name,
             c.course_code,
             NULL::text AS group_name,
             isub.id IS NOT NULL AS submitted,
             isub.submitted_at
           FROM course_enrollments ce
           JOIN assignments a
             ON a.course_id = ce.course_id
            AND a.submission_type = 'individual'
           JOIN courses c ON c.id = a.course_id
           LEFT JOIN individual_submissions isub
             ON isub.assignment_id = a.id
            AND isub.student_id = ce.student_id
           WHERE ce.student_id = $1

           UNION ALL

           SELECT
             a.id,
             a.title,
             a.description,
             a.due_date,
             a.submission_type,
             c.course_name,
             c.course_code,
             g.group_name,
             EXISTS (
               SELECT 1
               FROM submissions s
               WHERE s.assignment_id = a.id
                 AND s.group_id = g.id
             ) AS submitted,
             (
               SELECT MAX(s.confirmed_at)
               FROM submissions s
               WHERE s.assignment_id = a.id
                 AND s.group_id = g.id
             ) AS submitted_at
           FROM group_members gm
           JOIN groups g ON g.id = gm.group_id
           JOIN assignments a ON a.submission_type = 'group'
           LEFT JOIN courses c ON c.id = a.course_id
           WHERE gm.user_id = $1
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
                     SELECT 1 FROM assignment_groups target
                     WHERE target.assignment_id = a.id
                   )
                   OR EXISTS (
                     SELECT 1 FROM assignment_groups target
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
                     SELECT 1 FROM assignment_groups target
                     WHERE target.assignment_id = a.id
                       AND target.group_id = g.id
                   )
                 )
               )
             )
         )
         SELECT
           assignment_id AS id,
           title,
           description,
           due_date,
           submission_type,
           course_name,
           course_code,
           BOOL_OR(submitted) AS submitted,
           MAX(submitted_at) AS submitted_at,
           ARRAY_AGG(DISTINCT group_name)
             FILTER (WHERE group_name IS NOT NULL) AS group_names
         FROM eligible_assignments
         GROUP BY assignment_id, title, description, due_date,
                  submission_type, course_name, course_code
         ORDER BY due_date NULLS LAST, title`,
        [studentId]
      ),
    ]);

    return res.json({
      student: studentResult.rows[0],
      courses: coursesResult.rows,
      groups: groupsResult.rows,
      assignments: assignmentsResult.rows,
    });
  } catch (error) {
    console.error("Admin student detail error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve student details",
    });
  }
};

const getAdminProfessors = async (_req, res) => {
  try {
    const result = await pool.query(
      `${professorAssignmentMetricsCte},
       assignment_summary AS (
         SELECT
           professor_id,
           COUNT(*) AS assignment_count,
           COUNT(*) FILTER (WHERE submission_type = 'individual')
             AS individual_assignment_count,
           COUNT(*) FILTER (WHERE submission_type = 'group')
             AS group_assignment_count,
           COALESCE(SUM(eligible_count), 0) AS eligible_submission_count,
           COALESCE(SUM(submitted_count), 0) AS completed_submission_count
         FROM assignment_metrics
         GROUP BY professor_id
       ),
       course_summary AS (
         SELECT
           c.professor_id,
           COUNT(*) AS course_count,
           JSONB_AGG(
             JSONB_BUILD_OBJECT(
               'id', c.id,
               'course_name', c.course_name,
               'course_code', c.course_code
             ) ORDER BY c.course_name
           ) AS courses
         FROM courses c
         GROUP BY c.professor_id
       )
       SELECT
         p.id,
         p.name,
         p.email,
         COALESCE(cs.course_count, 0) AS course_count,
         COALESCE(cs.courses, '[]'::jsonb) AS courses,
         COALESCE(ass.assignment_count, 0) AS assignment_count,
         COALESCE(ass.individual_assignment_count, 0)
           AS individual_assignment_count,
         COALESCE(ass.group_assignment_count, 0) AS group_assignment_count,
         COALESCE(ass.eligible_submission_count, 0)
           AS eligible_submission_count,
         COALESCE(ass.completed_submission_count, 0) AS total_submissions,
         COALESCE(ass.completed_submission_count, 0)
           AS completed_submission_count,
         GREATEST(
           0,
           COALESCE(ass.eligible_submission_count, 0) -
             COALESCE(ass.completed_submission_count, 0)
         ) AS pending_submission_count,
         CASE
           WHEN COALESCE(ass.eligible_submission_count, 0) = 0 THEN NULL
           ELSE ROUND(
             COALESCE(ass.completed_submission_count, 0)::numeric * 100 /
               ass.eligible_submission_count
           )
         END AS completion_percentage
       FROM users p
       LEFT JOIN course_summary cs ON cs.professor_id = p.id
       LEFT JOIN assignment_summary ass ON ass.professor_id = p.id
       WHERE p.role = 'professor'
       ORDER BY p.name, p.id`
    );

    return res.json({
      professors: result.rows.map((professor) => ({
        ...professor,
        course_count: numberOrZero(professor.course_count),
        assignment_count: numberOrZero(professor.assignment_count),
        individual_assignment_count: numberOrZero(
          professor.individual_assignment_count
        ),
        group_assignment_count: numberOrZero(
          professor.group_assignment_count
        ),
        eligible_submission_count: numberOrZero(
          professor.eligible_submission_count
        ),
        total_submissions: numberOrZero(professor.total_submissions),
        completed_submission_count: numberOrZero(
          professor.completed_submission_count
        ),
        pending_submission_count: numberOrZero(
          professor.pending_submission_count
        ),
        completion_percentage:
          professor.completion_percentage == null
            ? null
            : numberOrZero(professor.completion_percentage),
      })),
    });
  } catch (error) {
    console.error("Admin professor monitoring error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve professor monitoring data",
    });
  }
};

const getAdminProfessorDetails = async (req, res) => {
  const professorId = Number(req.params.professorId);
  if (!Number.isInteger(professorId) || professorId < 1) {
    return res.status(400).json({ message: "Invalid professor ID" });
  }

  try {
    const professorResult = await pool.query(
      `SELECT id, name, email
       FROM users
       WHERE id = $1 AND role = 'professor'`,
      [professorId]
    );
    if (!professorResult.rows.length) {
      return res.status(404).json({ message: "Professor not found" });
    }

    const [coursesResult, assignmentsResult] = await Promise.all([
      pool.query(
        `SELECT
           c.id,
           c.course_name,
           c.course_code,
           c.description,
           COUNT(DISTINCT ce.student_id) AS student_count
         FROM courses c
         LEFT JOIN course_enrollments ce ON ce.course_id = c.id
         WHERE c.professor_id = $1
         GROUP BY c.id
         ORDER BY c.course_name`,
        [professorId]
      ),
      pool.query(
        `${professorAssignmentMetricsCte}
         SELECT *
         FROM assignment_metrics
         WHERE professor_id = $1
         ORDER BY due_date NULLS LAST, title`,
        [professorId]
      ),
    ]);

    const courses = coursesResult.rows.map((course) => ({
      ...course,
      student_count: numberOrZero(course.student_count),
      eligible_count: 0,
      submitted_count: 0,
      pending_count: 0,
      completion_percentage: null,
      assignments: [],
    }));
    const coursesById = new Map(courses.map((course) => [course.id, course]));
    const unassociatedAssignments = [];

    for (const row of assignmentsResult.rows) {
      const eligible = numberOrZero(row.eligible_count);
      const submitted = numberOrZero(row.submitted_count);
      const assignment = {
        ...row,
        eligible_count: eligible,
        submitted_count: submitted,
        pending_count: Math.max(0, eligible - submitted),
        completion_percentage:
          eligible > 0 ? Math.round((submitted / eligible) * 100) : null,
      };

      if (row.course_id == null) {
        unassociatedAssignments.push(assignment);
      } else {
        const course = coursesById.get(row.course_id);
        if (course) {
          course.assignments.push(assignment);
          course.eligible_count += eligible;
          course.submitted_count += submitted;
          course.pending_count += assignment.pending_count;
        }
      }
    }

    for (const course of courses) {
      if (course.eligible_count > 0) {
        course.completion_percentage = Math.round(
          (course.submitted_count / course.eligible_count) * 100
        );
      }
    }

    return res.json({
      professor: professorResult.rows[0],
      courses,
      unassociated_assignments: unassociatedAssignments,
    });
  } catch (error) {
    console.error("Admin professor detail error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve professor details",
    });
  }
};

const getAdminAssignmentRecipients = async (req, res) => {
  const assignmentId = Number(req.params.assignmentId);
  if (!Number.isInteger(assignmentId) || assignmentId < 1) {
    return res.status(400).json({ message: "Invalid assignment ID" });
  }

  try {
    const assignmentResult = await pool.query(
      `SELECT id, submission_type
       FROM assignments
       WHERE id = $1`,
      [assignmentId]
    );
    if (!assignmentResult.rows.length) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const assignment = assignmentResult.rows[0];
    let recipientsResult;
    if (assignment.submission_type === "individual") {
      recipientsResult = await pool.query(
        `SELECT
           u.id AS recipient_id,
           u.name,
           u.email,
           u.student_id,
           NULL::integer AS group_id,
           NULL::text AS group_name,
           isub.id IS NOT NULL AS submitted,
           isub.submitted_at
         FROM assignments a
         JOIN course_enrollments ce ON ce.course_id = a.course_id
         JOIN users u ON u.id = ce.student_id AND u.role = 'student'
         LEFT JOIN individual_submissions isub
           ON isub.assignment_id = a.id
          AND isub.student_id = u.id
         WHERE a.id = $1
           AND a.submission_type = 'individual'
         ORDER BY u.name, u.id`,
        [assignmentId]
      );
    } else {
      recipientsResult = await pool.query(
        `SELECT
           g.id AS recipient_id,
           g.id AS group_id,
           g.group_name,
           leader.name AS leader_name,
           leader.email AS leader_email,
           leader.student_id AS leader_student_id,
           COALESCE(
             JSONB_AGG(
               DISTINCT JSONB_BUILD_OBJECT(
                 'id', member.id,
                 'name', member.name,
                 'email', member.email,
                 'student_id', member.student_id
               )
             ) FILTER (WHERE member.id IS NOT NULL),
             '[]'::jsonb
           ) AS members,
           BOOL_OR(s.id IS NOT NULL) AS submitted,
           MAX(s.confirmed_at) AS submitted_at
         FROM assignments a
         JOIN groups g ON TRUE
         LEFT JOIN users leader ON leader.id = g.created_by
         LEFT JOIN submissions s
           ON s.assignment_id = a.id
          AND s.group_id = g.id
         LEFT JOIN group_members gm ON gm.group_id = g.id
         LEFT JOIN users member ON member.id = gm.user_id
         WHERE a.id = $1
           AND a.submission_type = 'group'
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
           )
         GROUP BY g.id, g.group_name, leader.name, leader.email,
                  leader.student_id
         ORDER BY g.group_name, g.id`,
        [assignmentId]
      );
    }

    return res.json({
      assignment,
      recipients: recipientsResult.rows,
    });
  } catch (error) {
    console.error("Admin assignment recipients error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve assignment recipients",
    });
  }
};

module.exports = {
  getAdminStudents,
  getAdminStudentDetails,
  getAdminProfessors,
  getAdminProfessorDetails,
  getAdminAssignmentRecipients,
};
