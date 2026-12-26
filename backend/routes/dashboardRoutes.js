
const express = require("express");
const router = express.Router();

const {
  getStudentDashboard,
  getAdminDashboard,
  getProfessorDashboard,
  getGroupProgress,
} = require("../controllers/dashboardController");

const {
  getAdminStudents,
  getAdminStudentDetails,
  getAdminProfessors,
  getAdminProfessorDetails,
  getAdminAssignmentRecipients,
} = require("../controllers/adminMonitoringController");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

// Student dashboard
router.get(
  "/student",
  verifyToken,
  (req, res, next) => {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Student access only",
      });
    }
    next();
  },
  getStudentDashboard
);

// Admin dashboard
router.get(
  "/admin",
  verifyToken,
  verifyAdmin,
  getAdminDashboard
);

// Admin student monitoring
router.get(
  "/admin/students",
  verifyToken,
  verifyAdmin,
  getAdminStudents
);

router.get(
  "/admin/students/:studentId",
  verifyToken,
  verifyAdmin,
  getAdminStudentDetails
);

// Admin professor monitoring
router.get(
  "/admin/professors",
  verifyToken,
  verifyAdmin,
  getAdminProfessors
);

router.get(
  "/admin/professors/:professorId",
  verifyToken,
  verifyAdmin,
  getAdminProfessorDetails
);

// Admin assignment recipients
router.get(
  "/admin/assignments/:assignmentId/recipients",
  verifyToken,
  verifyAdmin,
  getAdminAssignmentRecipients
);

// Professor dashboard
router.get(
  "/professor",
  verifyToken,
  (req, res, next) => {
    if (req.user.role !== "professor") {
      return res.status(403).json({
        message: "Professor access only",
      });
    }
    next();
  },
  getProfessorDashboard
);

// Group progress (admin only)
router.get(
  "/groups/progress",
  verifyToken,
  verifyAdmin,
  getGroupProgress
);

// Compatibility route for frontend requests
router.get(
  "/group-progress",
  verifyToken,
  verifyAdmin,
  getGroupProgress
);

module.exports = router;
