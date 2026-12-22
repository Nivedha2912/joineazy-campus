
const express = require("express");
const router = express.Router();

const {
  createGroup,
  addMember,
  getGroup,
  getAllGroups,
  renameGroup,
  deleteGroup,
} = require("../controllers/groupController");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

// Get all groups (admin only)
router.get("/", verifyToken, verifyAdmin, getAllGroups);

// Create a group
router.post("/", verifyToken, createGroup);

// Add a student to a group
router.post("/:groupId/members", verifyToken, addMember);

// View group details and members
router.get("/:groupId", verifyToken, getGroup);

// Rename a group (creator only)
router.patch("/:groupId", verifyToken, renameGroup);

// Delete a group (creator only)
router.delete("/:groupId", verifyToken, deleteGroup);

module.exports = router;
