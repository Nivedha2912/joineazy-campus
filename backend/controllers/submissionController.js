
const pool = require("../config/db");

// Confirm an individual or group assignment submission.
const confirmSubmission = async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    const assignmentId = Number(req.params.assignmentId);
    const userId = req.user.id;

    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
      return res.status(400).json({
        message: "Invalid assignment ID",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const assignmentResult = await client.query(
      `SELECT id, course_id, submission_type, assigned_to_all
       FROM assignments
       WHERE id = $1`,
      [assignmentId]
    );

    if (assignmentResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    const assignment = assignmentResult.rows[0];

    if (assignment.submission_type === "individual") {
      if (!assignment.course_id) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(400).json({
          message: "Individual assignment is not linked to a course",
        });
      }

      const enrollmentResult = await client.query(
        `SELECT 1
         FROM course_enrollments
         WHERE course_id = $1 AND student_id = $2`,
        [assignment.course_id, userId]
      );

      if (enrollmentResult.rows.length === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(403).json({
          message: "You must be enrolled in this course to submit this assignment",
        });
      }

      const submissionResult = await client.query(
        `INSERT INTO individual_submissions (assignment_id, student_id)
         VALUES ($1, $2)
         ON CONFLICT (assignment_id, student_id) DO NOTHING
         RETURNING *`,
        [assignmentId, userId]
      );

      if (submissionResult.rows.length === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(409).json({
          message: "You have already submitted this assignment",
        });
      }

      await client.query("COMMIT");
      transactionStarted = false;

      return res.status(201).json({
        message: "Individual submission confirmed successfully",
        submission: submissionResult.rows[0],
      });
    }

    if (assignment.submission_type !== "group") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "Unsupported assignment submission type",
      });
    }

    const groupResult = await client.query(
      `SELECT gm.group_id, g.created_by
       FROM group_members gm
       INNER JOIN groups g ON g.id = gm.group_id
       WHERE gm.user_id = $1`,
      [userId]
    );

    if (groupResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "You must belong to a group before confirming submission",
      });
    }

    const group = groupResult.rows[0];
    const groupId = group.group_id;

    if (Number(group.created_by) !== Number(userId)) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(403).json({
        message: "Only your group leader can confirm submissions",
      });
    }

    if (assignment.course_id) {
      const enrollmentResult = await client.query(
        `SELECT 1
         FROM course_enrollments
         WHERE course_id = $1 AND student_id = $2`,
        [assignment.course_id, userId]
      );

      if (enrollmentResult.rows.length === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(403).json({
          message: "You must be enrolled in this course to submit this assignment",
        });
      }

      const groupTargets = await client.query(
        `SELECT group_id
         FROM assignment_groups
         WHERE assignment_id = $1`,
        [assignmentId]
      );

      if (
        groupTargets.rows.length > 0 &&
        !groupTargets.rows.some(
          (target) => Number(target.group_id) === Number(groupId)
        )
      ) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(403).json({
          message: "Your group is not assigned this assignment",
        });
      }
    } else if (!assignment.assigned_to_all) {
      const accessResult = await client.query(
        `SELECT 1
         FROM assignment_groups
         WHERE assignment_id = $1
           AND group_id = $2`,
        [assignmentId, groupId]
      );

      if (accessResult.rows.length === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(403).json({
          message: "Your group is not assigned this assignment",
        });
      }
    }

    const submissionResult = await client.query(
      `INSERT INTO submissions
       (assignment_id, group_id, confirmed_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (assignment_id, group_id) DO NOTHING
       RETURNING *`,
      [assignmentId, groupId, userId]
    );

    if (submissionResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "Your group has already confirmed this submission",
      });
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      message: "Submission confirmed successfully",
      submission: submissionResult.rows[0],
    });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Submission rollback error:", rollbackError.message);
      }
    }

    console.error("Submission confirmation error:", error.message);

    return res.status(500).json({
      message: "Failed to confirm submission",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};

// Get all submission confirmation records (admin only).
const getSubmissionRecords = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         s.id AS submission_id,
         'group' AS submission_type,
         a.title AS assignment_title,
         c.course_name,
         g.id AS group_id,
         g.group_name,
         u.name AS confirmed_by_name,
         u.student_id AS confirmed_by_student_id,
         s.confirmed_at AS submitted_at
       FROM submissions s
       INNER JOIN assignments a ON s.assignment_id = a.id
       INNER JOIN groups g ON s.group_id = g.id
       INNER JOIN users u ON s.confirmed_by = u.id
       LEFT JOIN courses c ON c.id = a.course_id
       WHERE a.submission_type = 'group'

       UNION ALL

       SELECT
         isub.id AS submission_id,
         'individual' AS submission_type,
         a.title AS assignment_title,
         c.course_name,
         NULL::integer AS group_id,
         NULL::text AS group_name,
         u.name AS confirmed_by_name,
         u.student_id AS confirmed_by_student_id,
         isub.submitted_at
       FROM individual_submissions isub
       INNER JOIN assignments a ON isub.assignment_id = a.id
       INNER JOIN users u ON isub.student_id = u.id
       LEFT JOIN courses c ON c.id = a.course_id
       WHERE a.submission_type = 'individual'
       ORDER BY submitted_at DESC`
    );

    return res.status(200).json({
      submissions: result.rows,
    });
  } catch (error) {
    console.error("Get submission records error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve submission records",
    });
  }
};

module.exports = {
  confirmSubmission,
  getSubmissionRecords,
};
