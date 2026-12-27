
const express = require("express");
const router = express.Router();

const {
  createCourse,
  getCourses,
  getAvailableCourses,
  enrollInCourse,
  updateCourse,
  getStudentCourseDetails,
} = require("../controllers/courseController");

const { verifyToken } = require("../middleware/authMiddleware");

// View available courses
router.get("/available", verifyToken, getAvailableCourses);

// View details and assignments for an enrolled course
router.get("/:courseId/details", verifyToken, getStudentCourseDetails);

// View courses based on logged-in user's role
router.get("/", verifyToken, getCourses);

// Create a course
router.post("/", verifyToken, createCourse);

// Enroll in a course
router.post("/:courseId/enroll", verifyToken, enrollInCourse);

// Update a course
router.put("/:courseId", verifyToken, updateCourse);

module.exports = router;
