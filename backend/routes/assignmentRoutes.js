
const express = require("express");
const router = express.Router();

const {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
} = require("../controllers/assignmentController");

const { verifyToken } = require("../middleware/authMiddleware");
const {
  allowProfessorAssignmentManagement,
} = require("../middleware/assignmentManagement");

router.get("/", verifyToken, getAssignments);

router.get("/:assignmentId", verifyToken, getAssignmentById);

router.post(
  "/",
  verifyToken,
  allowProfessorAssignmentManagement,
  createAssignment
);

router.put(
  "/:assignmentId",
  verifyToken,
  allowProfessorAssignmentManagement,
  updateAssignment
);

module.exports = router;
