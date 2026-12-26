
const express = require("express");
const router = express.Router();

const {
  register,
  createProfessor,
  login,
} = require("../controllers/authController");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

// Student registration
router.post("/register", register);

// Admin-only professor creation
router.post(
  "/professors",
  verifyToken,
  verifyAdmin,
  createProfessor
);

// Login for all roles
router.post("/login", login);

module.exports = router;
