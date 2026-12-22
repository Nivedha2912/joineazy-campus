
const express = require("express");

const router = express.Router();

const {
  getStudentDashboard,
  getAdminDashboard,
  getGroupProgress,
} = require("../controllers/dashboardController");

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

// Group submission progress (admin only)
router.get(
  "/group-progress",
  verifyToken,
  verifyAdmin,
  getGroupProgress
);

module.exports = router;
