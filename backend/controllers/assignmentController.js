
const pool = require("../config/db");

// Create a new assignment (admin only)
const createAssignment = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      title,
      description,
      due_date,
      onedrive_link,
      assigned_to_all,
      group_ids,
    } = req.body;

    if (!title || !title.trim() || !due_date || !onedrive_link) {
      return res.status(400).json({
        message: "Title, due date and OneDrive link are required",
      });
    }

    if (typeof assigned_to_all !== "boolean") {
      return res.status(400).json({
        message: "assigned_to_all must be true or false",
      });
    }

    if (
      !assigned_to_all &&
      (!Array.isArray(group_ids) || group_ids.length === 0)
    ) {
      return res.status(400).json({
        message: "Select at least one group",
      });
    }

    await client.query("BEGIN");

    const uniqueGroupIds = assigned_to_all
      ? []
      : [...new Set(group_ids.map(Number))];

    if (!assigned_to_all) {
      const groupCheck = await client.query(
        "SELECT id FROM groups WHERE id = ANY($1::int[])",
        [uniqueGroupIds]
      );

      if (groupCheck.rows.length !== uniqueGroupIds.length) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: "One or more selected groups do not exist",
        });
      }
    }

    const assignmentResult = await client.query(
      `INSERT INTO assignments
       (title, description, due_date, onedrive_link, created_by, assigned_to_all)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description || "",
        due_date,
        onedrive_link.trim(),
        req.user.id,
        assigned_to_all,
      ]
    );

    const assignment = assignmentResult.rows[0];

    for (const groupId of uniqueGroupIds) {
      await client.query(
        `INSERT INTO assignment_groups (assignment_id, group_id)
         VALUES ($1, $2)`,
        [assignment.id, groupId]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Assignment created successfully",
      assignment,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create assignment error:", error.message);

    res.status(500).json({
      message: "Failed to create assignment",
    });
  } finally {
    client.release();
  }
};

// Get assignments visible to the logged-in user
const getAssignments = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let result;

    if (userRole === "admin") {
      result = await pool.query(
        `SELECT
           a.*,
           COALESCE(
             ARRAY_AGG(ag.group_id)
             FILTER (WHERE ag.group_id IS NOT NULL),
             ARRAY[]::integer[]
           ) AS group_ids
         FROM assignments a
         LEFT JOIN assignment_groups ag
           ON ag.assignment_id = a.id
         GROUP BY a.id
         ORDER BY a.due_date ASC`
      );
    } else {
      result = await pool.query(
        `SELECT a.*
         FROM assignments a
         WHERE a.assigned_to_all = TRUE

         UNION

         SELECT a.*
         FROM assignments a
         INNER JOIN assignment_groups ag
           ON ag.assignment_id = a.id
         INNER JOIN group_members gm
           ON gm.group_id = ag.group_id
         WHERE gm.user_id = $1

         ORDER BY due_date ASC`,
        [userId]
      );
    }

    console.log(
      `Assignments requested by user ${userId} (${userRole}). Count: ${result.rows.length}`
    );

    res.json({
      count: result.rows.length,
      assignments: result.rows,
    });
  } catch (error) {
    console.error("Get assignments error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve assignments",
    });
  }
};

// Get one assignment
const getAssignmentById = async (req, res) => {
  try {
    const assignmentId = req.params.assignmentId;

    const result = await pool.query(
      "SELECT * FROM assignments WHERE id = $1",
      [assignmentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    const assignment = result.rows[0];

    if (req.user.role !== "admin" && !assignment.assigned_to_all) {
      const accessCheck = await pool.query(
        `SELECT 1
         FROM assignment_groups ag
         INNER JOIN group_members gm
           ON gm.group_id = ag.group_id
         WHERE ag.assignment_id = $1
           AND gm.user_id = $2`,
        [assignmentId, req.user.id]
      );

      if (accessCheck.rows.length === 0) {
        return res.status(403).json({
          message: "You do not have access to this assignment",
        });
      }
    }

    res.json({
      assignment,
    });
  } catch (error) {
    console.error("Get assignment error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve assignment",
    });
  }
};

// Update assignment (admin only)
const updateAssignment = async (req, res) => {
  const client = await pool.connect();

  try {
    const assignmentId = req.params.assignmentId;

    const {
      title,
      description,
      due_date,
      onedrive_link,
      assigned_to_all,
      group_ids,
    } = req.body;

    if (!title || !title.trim() || !due_date || !onedrive_link) {
      return res.status(400).json({
        message: "Title, due date and OneDrive link are required",
      });
    }

    if (typeof assigned_to_all !== "boolean") {
      return res.status(400).json({
        message: "assigned_to_all must be true or false",
      });
    }

    if (
      !assigned_to_all &&
      (!Array.isArray(group_ids) || group_ids.length === 0)
    ) {
      return res.status(400).json({
        message: "Select at least one group",
      });
    }

    await client.query("BEGIN");

    const existing = await client.query(
      "SELECT id FROM assignments WHERE id = $1",
      [assignmentId]
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    const uniqueGroupIds = assigned_to_all
      ? []
      : [...new Set(group_ids.map(Number))];

    if (!assigned_to_all) {
      const groupCheck = await client.query(
        "SELECT id FROM groups WHERE id = ANY($1::int[])",
        [uniqueGroupIds]
      );

      if (groupCheck.rows.length !== uniqueGroupIds.length) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: "One or more selected groups do not exist",
        });
      }
    }

    const result = await client.query(
      `UPDATE assignments
       SET title = $1,
           description = $2,
           due_date = $3,
           onedrive_link = $4,
           assigned_to_all = $5
       WHERE id = $6
       RETURNING *`,
      [
        title.trim(),
        description || "",
        due_date,
        onedrive_link.trim(),
        assigned_to_all,
        assignmentId,
      ]
    );

    await client.query(
      "DELETE FROM assignment_groups WHERE assignment_id = $1",
      [assignmentId]
    );

    for (const groupId of uniqueGroupIds) {
      await client.query(
        `INSERT INTO assignment_groups (assignment_id, group_id)
         VALUES ($1, $2)`,
        [assignmentId, groupId]
      );
    }

    await client.query("COMMIT");

    res.json({
      message: "Assignment updated successfully",
      assignment: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Update assignment error:", error.message);

    res.status(500).json({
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
