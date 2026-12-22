
const pool = require("../config/db");

// Confirm that a group has submitted an assignment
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

    // Find the student's group
    const groupResult = await client.query(
      `SELECT group_id
       FROM group_members
       WHERE user_id = $1`,
      [userId]
    );

    if (groupResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "You must belong to a group before confirming submission",
      });
    }

    const groupId = groupResult.rows[0].group_id;

    // Check whether the assignment exists
    const assignmentResult = await client.query(
      `SELECT id, assigned_to_all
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

    // Check whether this group has access to the assignment
    if (!assignment.assigned_to_all) {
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

    // Record the group submission
    const submissionResult = await client.query(
      `INSERT INTO submissions
       (assignment_id, group_id, confirmed_by, confirmed_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       RETURNING *`,
      [assignmentId, groupId, userId]
    );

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

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Your group has already confirmed this submission",
      });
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

// Get all submission confirmation records (admin only)
const getSubmissionRecords = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         s.id AS submission_id,
         a.title AS assignment_title,
         g.id AS group_id,
         g.group_name AS group_name,
         u.name AS confirmed_by_name,
         u.student_id AS confirmed_by_student_id,
         s.confirmed_at
       FROM submissions s
       INNER JOIN assignments a
         ON s.assignment_id = a.id
       INNER JOIN groups g
         ON s.group_id = g.id
       INNER JOIN users u
         ON s.confirmed_by = u.id
       ORDER BY s.confirmed_at DESC`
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
