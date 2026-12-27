
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const courseRoutes = require("./routes/courseRoutes");

// Import authentication middleware
const {
  verifyToken,
  verifyAdmin,
} = require("./middleware/authMiddleware");

const app = express();

// Allowed frontend origins
const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
  })
);

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "JoinEazy Campus API is running!",
  });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "PostgreSQL connected successfully!",
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Group management routes
app.use("/api/groups", groupRoutes);

// Assignment management routes
app.use("/api/assignments", assignmentRoutes);

// Submission confirmation routes
app.use("/api/submissions", submissionRoutes);

// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);

// Course management routes
app.use("/api/courses", courseRoutes);

// Protected student profile
app.get("/api/student/profile", verifyToken, (req, res) => {
  res.json({
    message: "Protected route accessed successfully!",
    user: req.user,
  });
});

// Protected admin dashboard test route
app.get(
  "/api/admin/dashboard",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    res.json({
      message: "Welcome to the admin dashboard!",
    });
  }
);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "API endpoint not found",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;

