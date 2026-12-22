
const pool = require("../config/db");

// Create a new group
const createGroup = async (req, res) => {
  const client = await pool.connect();

  try {
    const { group_name } = req.body;
    const userId = req.user.id;

    if (!group_name || !group_name.trim()) {
      return res.status(400).json({
        message: "Group name is required",
      });
    }

    await client.query("BEGIN");

    const existingMember = await client.query(
      "SELECT id FROM group_members WHERE user_id = $1",
      [userId]
    );

    if (existingMember.rows.length > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        message: "You already belong to a group",
      });
    }

    const groupResult = await client.query(
      `INSERT INTO groups (group_name, created_by)
       VALUES ($1, $2)
       RETURNING *`,
      [group_name.trim(), userId]
    );

    const group = groupResult.rows[0];

    await client.query(
      `INSERT INTO group_members (group_id, user_id)
       VALUES ($1, $2)`,
      [group.id, userId]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Group created successfully",
      group,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        message: "You already belong to a group",
      });
    }

    console.error("Create group error:", error.message);

    res.status(500).json({
      message: "Failed to create group",
    });
  } finally {
    client.release();
  }
};

// Add a student to a group using email or student ID
const addMember = async (req, res) => {
  try {
    const { identifier } = req.body;
    const groupId = req.params.groupId;
    const currentUserId = req.user.id;

    if (!identifier || !identifier.trim()) {
      return res.status(400).json({
        message: "Student email or ID is required",
      });
    }

    const groupResult = await pool.query(
      `SELECT id FROM groups
       WHERE id = $1 AND created_by = $2`,
      [groupId, currentUserId]
    );

    if (groupResult.rows.length === 0) {
      return res.status(404).json({
        message: "Group not found or you are not the group creator",
      });
    }

    const studentResult = await pool.query(
      `SELECT id, name, email, student_id, role
       FROM users
       WHERE email = $1 OR student_id = $1`,
      [identifier.trim()]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const student = studentResult.rows[0];

    if (student.role !== "student") {
      return res.status(400).json({
        message: "Only students can join groups",
      });
    }

    try {
      await pool.query(
        `INSERT INTO group_members (group_id, user_id)
         VALUES ($1, $2)`,
        [groupId, student.id]
      );
    } catch (insertError) {
      if (insertError.code === "23505") {
        return res.status(409).json({
          message: "Student already belongs to a group",
        });
      }

      throw insertError;
    }

    res.status(201).json({
      message: "Student added successfully",
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        student_id: student.student_id,
      },
    });
  } catch (error) {
    console.error("Add member error:", error.message);

    res.status(500).json({
      message: "Failed to add student",
    });
  }
};

// Rename a group (creator only)
const renameGroup = async (req, res) => {
  try {
    const { group_name } = req.body;
    const groupId = req.params.groupId;
    const userId = req.user.id;

    if (!group_name || !group_name.trim()) {
      return res.status(400).json({
        message: "Group name is required",
      });
    }

    const trimmedName = group_name.trim();

    if (trimmedName.length > 100) {
      return res.status(400).json({
        message: "Group name cannot exceed 100 characters",
      });
    }

    const result = await pool.query(
      `UPDATE groups
       SET group_name = $1
       WHERE id = $2 AND created_by = $3
       RETURNING *`,
      [trimmedName, groupId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Group not found or you are not the group creator",
      });
    }

    res.json({
      message: "Group renamed successfully",
      group: result.rows[0],
    });
  } catch (error) {
    console.error("Rename group error:", error.message);

    res.status(500).json({
      message: "Failed to rename group",
    });
  }
};

// Delete a group (creator only)
const deleteGroup = async (req, res) => {
  try {
    const groupId = req.params.groupId;
    const userId = req.user.id;

    const result = await pool.query(
      `DELETE FROM groups
       WHERE id = $1 AND created_by = $2
       RETURNING id, group_name`,
      [groupId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Group not found or you are not the group creator",
      });
    }

    res.json({
      message:
        "Group deleted successfully. Related membership, assignment links, and submission records were also deleted.",
      deletedGroup: result.rows[0],
    });
  } catch (error) {
    console.error("Delete group error:", error.message);

    res.status(500).json({
      message: "Failed to delete group",
    });
  }
};

// View group and its members
const getGroup = async (req, res) => {
  try {
    const groupId = req.params.groupId;

    const result = await pool.query(
      `SELECT
         g.id AS group_id,
         g.group_name,
         g.created_by,
         u.id AS user_id,
         u.student_id AS student_code,
         u.name,
         u.email
       FROM groups g
       JOIN group_members gm ON g.id = gm.group_id
       JOIN users u ON gm.user_id = u.id
       WHERE g.id = $1
       ORDER BY u.name`,
      [groupId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Group not found or has no members",
      });
    }

    const isMember = result.rows.some(
      (member) => Number(member.user_id) === Number(req.user.id)
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this group",
      });
    }

    res.json({
      group: {
        id: result.rows[0].group_id,
        group_name: result.rows[0].group_name,
        created_by: result.rows[0].created_by,
        members: result.rows.map((member) => ({
          id: member.user_id,
          name: member.name,
          email: member.email,
          student_id: member.student_code,
        })),
      },
    });
  } catch (error) {
    console.error("Get group error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve groups",
    });
  }
};

// Get all groups (admin only)
const getAllGroups = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.group_name,
         g.created_by,
         COUNT(gm.user_id)::int AS member_count
       FROM groups g
       LEFT JOIN group_members gm ON g.id = gm.group_id
       GROUP BY g.id, g.group_name, g.created_by
       ORDER BY g.id ASC`
    );

    res.json({
      count: result.rows.length,
      groups: result.rows,
    });
  } catch (error) {
    console.error("Get all groups error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve groups",
    });
  }
};

module.exports = {
  createGroup,
  addMember,
  getGroup,
  getAllGroups,
  renameGroup,
  deleteGroup,
};
