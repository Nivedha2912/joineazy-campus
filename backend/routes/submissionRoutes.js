
const express = require("express");
const router = express.Router();

const {
  confirmSubmission,
  getSubmissionRecords,
} = require("../controllers/submissionController");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

// Admin: View all submission confirmation records
router.get(
  "/records",
  verifyToken,
  verifyAdmin,
  getSubmissionRecords
);

// Student: Confirm group assignment submission
router.post(
  "/:assignmentId/confirm",
  verifyToken,
  (req, res, next) => {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can confirm submissions",
      });
    }

    next();
  },
  confirmSubmission
);

module.exports = router;
