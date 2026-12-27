
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Student registration
const register = async (req, res) => {
  try {
    const { name, email, student_id, password } = req.body;

    if (!name || !email || !student_id || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedStudentId = student_id.trim();

    const existingUser = await pool.query(
      `SELECT id FROM users
       WHERE LOWER(TRIM(email)) = $1 OR student_id = $2`,
      [normalizedEmail, normalizedStudentId]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "Email or student ID already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users
       (name, email, student_id, password_hash, role)
       VALUES ($1, $2, $3, $4, 'student')
       RETURNING id, name, email, student_id, role`,
      [
        name.trim(),
        normalizedEmail,
        normalizedStudentId,
        passwordHash,
      ]
    );

    return res.status(201).json({
      message: "Registration successful",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

// Admin creates professor accounts
const createProfessor = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await pool.query(
      `SELECT id FROM users
       WHERE LOWER(TRIM(email)) = $1`,
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users
       (name, email, student_id, password_hash, role)
       VALUES ($1, $2, NULL, $3, 'professor')
       RETURNING id, name, email, role`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
      ]
    );

    return res.status(201).json({
      message: "Professor account created successfully",
      professor: result.rows[0],
    });
  } catch (error) {
    console.error("Create professor error:", error.message);

    return res.status(500).json({
      message: "Professor account creation failed",
    });
  }
};

// Login for students, admins and professors
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      `SELECT * FROM users
       WHERE LOWER(TRIM(email)) = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing");

      return res.status(500).json({
        message: "Server authentication configuration error",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        student_id: user.student_id,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

module.exports = {
  register,
  createProfessor,
  login,
};
