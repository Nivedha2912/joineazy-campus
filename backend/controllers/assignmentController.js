
const pool = require("../config/db");

// Create assignment (professor only)
const createAssignment = async (req, res) => {
  if (req.user.role !== "professor") {
    return res.status(403).json({
      message: "Only professors can create course assignments",
    });
  }

  const client = await pool.connect();

  try {
    const {
      title,
      description,
      due_date,
      onedrive_link,
      course_id,
      submission_type,
      group_ids = [],
    } = req.body;

    if (!title?.trim() || !due_date || !onedrive_link?.trim()) {
      return res.status(400).json({
        message: "Title, due date and OneDrive link are required",
      });
    }

    if (Number.isNaN(Date.parse(due_date))) {
      return res.status(400).json({
        message: "Enter a valid assignment deadline",
      });
    }

    if (!course_id || !["individual", "group"].includes(submission_type)) {
      return res.status(400).json({
        message: "Select a course and valid submission type",
      });
    }

    if (!Array.isArray(group_ids)) {
      return res.status(400).json({
        message: "Group selections must be provided as a list",
      });
    }

    const selectedGroupIds = [...new Set(group_ids.map(Number))];
    if (
      selectedGroupIds.some(
        (groupId) => !Number.isSafeInteger(groupId) || groupId <= 0
      ) ||
      (submission_type === "individual" && selectedGroupIds.length > 0)
    ) {
      return res.status(400).json({
        message: "Select valid eligible groups for group assignments only",
      });
    }

    await client.query("BEGIN");

    const courseCheck = await client.query(
      `SELECT id FROM courses
       WHERE id = $1 AND professor_id = $2`,
      [course_id, req.user.id]
    );

    if (!courseCheck.rows.length) {
      await client.query("ROLLBACK");
      return res.status(403).json({
        message: "You can only create assignments for your own courses",
      });
    }

    if (selectedGroupIds.length > 0) {
      const eligibleGroups = await client.query(
        `SELECT g.id
         FROM groups g
         JOIN course_enrollments ce
           ON ce.course_id = $1
          AND ce.student_id = g.created_by
         WHERE g.id = ANY($2::int[])
           AND EXISTS (
             SELECT 1
             FROM group_members gm
             WHERE gm.group_id = g.id
               AND gm.user_id = g.created_by
           )`,
        [course_id, selectedGroupIds]
      );

      if (eligibleGroups.rows.length !== selectedGroupIds.length) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Every selected group must have an enrolled leader in this course",
        });
      }
    }

    const result = await client.query(
      `INSERT INTO assignments
       (
         title, description, due_date, onedrive_link,
         created_by, assigned_to_all, course_id,
         professor_id, submission_type
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [
        title.trim(),
        description || "",
        due_date,
        onedrive_link.trim(),
        req.user.id,
        false,
        course_id,
        req.user.id,
        submission_type,
      ]
    );

    if (selectedGroupIds.length > 0) {
      await client.query(
        `INSERT INTO assignment_groups (assignment_id, group_id)
         SELECT $1, selected.group_id
         FROM unnest($2::int[]) AS selected(group_id)`,
        [result.rows[0].id, selectedGroupIds]
      );
    }

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Assignment created successfully",
      assignment: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create assignment error:", error.message);

    return res.status(500).json({
      message: "Failed to create assignment",
    });
  } finally {
    client.release();
  }
};

// Get assignments visible to logged-in user
const getAssignments = async (req, res) => {
  try {
    const { id: userId, role } = req.user;

    let result;

    if (role === "admin") {
      result = await pool.query(
        `SELECT a.*,
          c.course_name,
          c.course_code,
          professor.name AS professor_name,
          creator.name AS creator_name,
          COALESCE(
            ARRAY_AGG(ag.group_id)
            FILTER (WHERE ag.group_id IS NOT NULL),
            ARRAY[]::integer[]
          ) AS group_ids,
          CASE
            WHEN a.submission_type = 'individual' THEN
              (SELECT COUNT(DISTINCT ce.student_id)
               FROM course_enrollments ce
               WHERE ce.course_id = a.course_id)
            ELSE
              (SELECT COUNT(*)
               FROM groups g
               WHERE
                 (a.course_id IS NOT NULL AND EXISTS (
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
                     ))
                 OR
                 (a.course_id IS NULL AND (
                   a.assigned_to_all = TRUE
                   OR EXISTS (
                     SELECT 1
                     FROM assignment_groups target
                     WHERE target.assignment_id = a.id
                       AND target.group_id = g.id
                   )
                 )))
          END AS eligible_count,
          CASE
            WHEN a.submission_type = 'individual' THEN
              (SELECT COUNT(*)
               FROM individual_submissions isub
               JOIN course_enrollments ce
                 ON ce.course_id = a.course_id
                AND ce.student_id = isub.student_id
               WHERE isub.assignment_id = a.id)
            ELSE
              (SELECT COUNT(*)
               FROM submissions s
               JOIN groups g ON g.id = s.group_id
               WHERE s.assignment_id = a.id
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
          END AS submitted_count
         FROM assignments a
         LEFT JOIN assignment_groups ag ON ag.assignment_id = a.id
         LEFT JOIN courses c ON c.id = a.course_id
         LEFT JOIN users professor ON professor.id = COALESCE(a.professor_id, c.professor_id)
         LEFT JOIN users creator ON creator.id = a.created_by
         GROUP BY a.id, c.course_name, c.course_code, professor.name, creator.name
         ORDER BY a.due_date ASC`
      );
    } else if (role === "professor") {
      result = await pool.query(
        `SELECT a.*
         FROM assignments a
         LEFT JOIN courses c ON c.id = a.course_id
         WHERE (
           a.course_id IS NOT NULL
           AND c.professor_id = $1
         )
         OR (
           a.course_id IS NULL
           AND a.professor_id = $1
         )
         ORDER BY a.due_date ASC`,
        [userId]
      );
    } else {
      result = await pool.query(
        `SELECT DISTINCT a.*
         FROM assignments a
         LEFT JOIN assignment_groups ag ON ag.assignment_id = a.id
         LEFT JOIN group_members gm
           ON gm.group_id = ag.group_id AND gm.user_id = $1
         LEFT JOIN course_enrollments ce
           ON ce.course_id = a.course_id AND ce.student_id = $1
         WHERE (
           a.course_id IS NOT NULL
           AND (
             (
               a.submission_type = 'individual'
               AND ce.student_id IS NOT NULL
             )
             OR (
               a.submission_type = 'group'
               AND EXISTS (
                 SELECT 1
                 FROM group_members eligible_member
                 JOIN groups eligible_group
                   ON eligible_group.id = eligible_member.group_id
                 JOIN course_enrollments leader_enrollment
                   ON leader_enrollment.course_id = a.course_id
                  AND leader_enrollment.student_id = eligible_group.created_by
                 WHERE eligible_member.user_id = $1
                   AND (
                     NOT EXISTS (
                       SELECT 1
                       FROM assignment_groups targets
                       WHERE targets.assignment_id = a.id
                     )
                     OR EXISTS (
                       SELECT 1
                       FROM assignment_groups targets
                       WHERE targets.assignment_id = a.id
                         AND targets.group_id = eligible_group.id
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
             OR gm.user_id IS NOT NULL
           )
         )
         ORDER BY a.due_date ASC`,
        [userId]
      );
    }

    return res.json({
      count: result.rows.length,
      assignments: result.rows,
    });
  } catch (error) {
    console.error("Get assignments error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve assignments",
    });
  }
};

// Get one assignment
const getAssignmentById = async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId;

    const result = await pool.query(
      `SELECT a.*, c.professor_id AS course_professor_id
       FROM assignments a
       LEFT JOIN courses c ON c.id = a.course_id
       WHERE a.id = $1`,
      [assignmentId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    const assignment = result.rows[0];
    const { id, role } = req.user;

    if (role === "admin") {
      return res.json({ assignment });
    }

    if (role === "professor") {
      const ownsAssignmentCourse = assignment.course_id
        ? Number(assignment.course_professor_id) === Number(id)
        : Number(assignment.professor_id) === Number(id);
      if (!ownsAssignmentCourse) {
        return res.status(403).json({
          message: "You do not have access to this assignment",
        });
      }
      return res.json({ assignment });
    }

    let accessCheck;
    if (assignment.course_id && assignment.submission_type === "individual") {
      accessCheck = await pool.query(
        `SELECT 1
         FROM course_enrollments
         WHERE course_id = $1 AND student_id = $2`,
        [assignment.course_id, id]
      );
    } else if (assignment.course_id) {
      accessCheck = await pool.query(
        `SELECT 1
         FROM group_members gm
         JOIN groups g ON g.id = gm.group_id
         JOIN course_enrollments ce
           ON ce.course_id = $1
          AND ce.student_id = g.created_by
         WHERE gm.user_id = $2
           AND (
             NOT EXISTS (
               SELECT 1
               FROM assignment_groups targets
               WHERE targets.assignment_id = $3
             )
             OR EXISTS (
               SELECT 1
               FROM assignment_groups targets
               WHERE targets.assignment_id = $3
                 AND targets.group_id = g.id
             )
           )`,
        [assignment.course_id, id, assignmentId]
      );
    } else if (assignment.assigned_to_all) {
      return res.json({ assignment });
    } else {
      accessCheck = await pool.query(
        `SELECT 1
         FROM assignment_groups ag
         JOIN group_members gm ON gm.group_id = ag.group_id
         WHERE ag.assignment_id = $1 AND gm.user_id = $2`,
        [assignmentId, id]
      );
    }

    if (!accessCheck.rows.length) {
      return res.status(403).json({
        message: "You do not have access to this assignment",
      });
    }

    return res.json({ assignment });
  } catch (error) {
    console.error("Get assignment error:", error.message);
    return res.status(500).json({
      message: "Failed to retrieve assignment",
    });
  }
};

// Update assignment (owning professor only)
const updateAssignment = async (req, res) => {
  if (req.user.role !== "professor") {
    return res.status(403).json({
      message: "Only professors can update course assignments",
    });
  }

  const client = await pool.connect();

  try {
    const assignmentId = req.params.assignmentId;
    const {
      title,
      description,
      due_date,
      onedrive_link,
    } = req.body;

    if (!title?.trim() || !due_date || !onedrive_link?.trim()) {
      return res.status(400).json({
        message: "Title, due date and OneDrive link are required",
      });
    }

    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT a.*, c.professor_id AS course_professor_id
       FROM assignments a
       LEFT JOIN courses c ON c.id = a.course_id
       WHERE a.id = $1`,
      [assignmentId]
    );

    if (!existing.rows.length) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    const assignment = existing.rows[0];

    const ownsAssignmentCourse = assignment.course_id
      ? Number(assignment.course_professor_id) === Number(req.user.id)
      : Number(assignment.professor_id) === Number(req.user.id);
    if (!ownsAssignmentCourse) {
      await client.query("ROLLBACK");
      return res.status(403).json({
        message: "You can only edit assignments for your own courses",
      });
    }

    const updated = await client.query(
      `UPDATE assignments
       SET title = $1,
           description = $2,
           due_date = $3,
           onedrive_link = $4
       WHERE id = $5
         AND (
           (
             course_id IS NOT NULL
             AND EXISTS (
               SELECT 1
               FROM courses c
               WHERE c.id = assignments.course_id
                 AND c.professor_id = $6
             )
           )
           OR (course_id IS NULL AND professor_id = $6)
         )
       RETURNING *`,
      [
        title.trim(),
        description || "",
        due_date,
        onedrive_link.trim(),
        assignmentId,
        req.user.id,
      ]
    );

    if (!updated.rows.length) {
      await client.query("ROLLBACK");
      return res.status(403).json({
        message: "You can only update assignments for your own courses",
      });
    }

    await client.query("COMMIT");

    return res.json({
      message: "Assignment updated successfully",
      assignment: updated.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Update assignment error:", error.message);

    return res.status(500).json({
      message: "Failed to update assignment",
    });
  } finally {
    client.release();
  }
};

module.exports = {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
};
