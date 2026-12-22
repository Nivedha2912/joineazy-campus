
const express = require("express");

const router = express.Router();

const {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
} = require("../controllers/assignmentController");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

// View assignments (students and admins)
router.get("/", verifyToken, getAssignments);

// View one assignment (students and admins)
router.get("/:assignmentId", verifyToken, getAssignmentById);

// Create assignment (admin only)
router.post("/", verifyToken, verifyAdmin, createAssignment);

// Update assignment (admin only)
router.put("/:assignmentId", verifyToken, verifyAdmin, updateAssignment);

module.exports = router;
