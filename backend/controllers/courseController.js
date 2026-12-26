const pool = require("../config/db");

// Create a course (professor only)
const createCourse = async (req, res) => {
  try {
    const { course_name, course_code, description } = req.body;
    const professorId = req.user.id;

    if (req.user.role !== "professor") {
      return res.status(403).json({
        message: "Only professors can create courses",
      });
    }

    if (!course_name?.trim() || !course_code?.trim()) {
      return res.status(400).json({
        message: "Course name and course code are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO courses
       (course_name, course_code, description, professor_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        course_name.trim(),
        course_code.trim().toUpperCase(),
        description?.trim() || null,
        professorId,
      ]
    );

    return res.status(201).json({
      message: "Course created successfully",
      course: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Course code already exists",
      });
    }

    console.error("Create course error:", error.message);

    return res.status(500).json({
      message: "Failed to create course",
    });
  }
};


// Get courses based on logged-in user's role
const getCourses = async (req, res) => {
  try {
    let result;

    if (req.user.role === "professor") {
      result = await pool.query(
        `SELECT c.*,
                COUNT(DISTINCT ce.student_id)::int AS student_count
         FROM courses c
         LEFT JOIN course_enrollments ce
           ON ce.course_id = c.id
         WHERE c.professor_id = $1
         GROUP BY c.id
         ORDER BY c.created_at DESC`,
        [req.user.id]
      );
    } else if (req.user.role === "student") {
      result = await pool.query(
        `SELECT c.*, u.name AS professor_name
         FROM courses c
         JOIN course_enrollments ce
           ON ce.course_id = c.id
         JOIN users u
           ON u.id = c.professor_id
         WHERE ce.student_id = $1
         ORDER BY c.course_name`,
        [req.user.id]
      );
    } else if (req.user.role === "admin") {
      result = await pool.query(
        `SELECT c.*, u.name AS professor_name,
                COUNT(DISTINCT ce.student_id)::int AS student_count
         FROM courses c
         JOIN users u ON u.id = c.professor_id
         LEFT JOIN course_enrollments ce
           ON ce.course_id = c.id
         GROUP BY c.id, u.name
         ORDER BY c.created_at DESC`
      );
    } else {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    return res.status(200).json({
      courses: result.rows,
    });
  } catch (error) {
    console.error("Get courses error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve courses",
    });
  }
};


// Get all available courses for students
const getAvailableCourses = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can view available courses",
      });
    }

    const result = await pool.query(
      `SELECT
         c.id,
         c.course_name,
         c.course_code,
         c.description,
         u.name AS professor_name,
         EXISTS (
           SELECT 1
           FROM course_enrollments ce
           WHERE ce.course_id = c.id
             AND ce.student_id = $1
         ) AS is_enrolled
       FROM courses c
       JOIN users u ON u.id = c.professor_id
       WHERE u.role = 'professor'
       ORDER BY c.course_name`,
      [req.user.id]
    );

    return res.status(200).json({
      courses: result.rows,
    });
  } catch (error) {
    console.error("Available courses error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve available courses",
    });
  }
};


// Enroll a student in a course
const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can enroll in courses",
      });
    }

    if (!/^\d+$/.test(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const course = await pool.query(
      `SELECT c.id
       FROM courses c
       JOIN users u ON u.id = c.professor_id
       WHERE c.id = $1 AND u.role = 'professor'`,
      [courseId]
    );

    if (course.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    const result = await pool.query(
      `INSERT INTO course_enrollments (course_id, student_id)
       VALUES ($1, $2)
       ON CONFLICT (course_id, student_id) DO NOTHING
       RETURNING *`,
      [courseId, req.user.id]
    );

    return res.status(200).json({
      message: result.rows.length
        ? "Successfully enrolled in course"
        : "You are already enrolled in this course",
    });
  } catch (error) {
    console.error("Course enrollment error:", error.message);

    return res.status(500).json({
      message: "Failed to enroll in course",
    });
  }
};


// Update a course (owner professor only)
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { course_name, course_code, description } = req.body;

    if (req.user.role !== "professor") {
      return res.status(403).json({
        message: "Only professors can update courses",
      });
    }

    const result = await pool.query(
      `UPDATE courses
       SET course_name = COALESCE($1, course_name),
           course_code = COALESCE($2, course_code),
           description = COALESCE($3, description)
       WHERE id = $4 AND professor_id = $5
       RETURNING *`,
      [
        course_name?.trim() || null,
        course_code?.trim().toUpperCase() || null,
        description ?? null,
        courseId,
        req.user.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found or you do not own this course",
      });
    }

    return res.status(200).json({
      message: "Course updated successfully",
      course: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Course code already exists",
      });
    }

    console.error("Update course error:", error.message);

    return res.status(500).json({
      message: "Failed to update course",
    });
  }
};


// Get details and assignments for an enrolled student
const getStudentCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can access this page",
      });
    }

    if (!/^\d+$/.test(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    // Verify student enrollment
    const courseResult = await pool.query(
      `SELECT
         c.id,
         c.course_name,
         c.course_code,
         c.description,
         u.name AS professor_name
       FROM courses c
       JOIN users u ON u.id = c.professor_id
       JOIN course_enrollments ce ON ce.course_id = c.id
       WHERE c.id = $1
         AND ce.student_id = $2`,
      [courseId, studentId]
    );

    if (courseResult.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found or you are not enrolled",
      });
    }

    // Retrieve course assignments with the current student's submission status.
    const assignmentResult = await pool.query(
      `SELECT
         a.id,
         a.title,
         a.description,
         a.due_date,
         a.onedrive_link,
         a.submission_type,
         a.created_at,
         CASE
           WHEN a.submission_type = 'individual' THEN EXISTS (
             SELECT 1
             FROM individual_submissions isub
             WHERE isub.assignment_id = a.id
               AND isub.student_id = $2
           )
           ELSE group_submission.id IS NOT NULL
         END AS submitted,
         CASE
           WHEN a.submission_type = 'individual' THEN (
             SELECT isub.submitted_at
             FROM individual_submissions isub
             WHERE isub.assignment_id = a.id
               AND isub.student_id = $2
             LIMIT 1
           )
           ELSE group_submission.confirmed_at
         END AS submitted_at
       FROM assignments a
       LEFT JOIN LATERAL (
         SELECT s.id, s.confirmed_at
         FROM submissions s
         JOIN groups g ON g.id = s.group_id
         JOIN group_members gm ON gm.group_id = g.id
         WHERE s.assignment_id = a.id
           AND gm.user_id = $2
           AND EXISTS (
             SELECT 1
             FROM course_enrollments leader_enrollment
             WHERE leader_enrollment.course_id = a.course_id
               AND leader_enrollment.student_id = g.created_by
           )
           AND (
             NOT EXISTS (
               SELECT 1
               FROM assignment_groups target
               WHERE target.assignment_id = a.id
             )
             OR EXISTS (
               SELECT 1
               FROM assignment_groups target
               WHERE target.assignment_id = a.id
                 AND target.group_id = g.id
             )
           )
         LIMIT 1
       ) group_submission ON TRUE
       WHERE a.course_id = $1
         AND (
           a.submission_type = 'individual'
           OR EXISTS (
             SELECT 1
             FROM group_members gm
             JOIN groups g ON g.id = gm.group_id
             JOIN course_enrollments leader_enrollment
               ON leader_enrollment.course_id = a.course_id
              AND leader_enrollment.student_id = g.created_by
             WHERE gm.user_id = $2
               AND (
                 NOT EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = a.id
                 )
                 OR EXISTS (
                   SELECT 1
                   FROM assignment_groups target
                   WHERE target.assignment_id = a.id
                     AND target.group_id = g.id
                 )
               )
           )
         )
       ORDER BY a.due_date ASC`,
      [courseId, studentId]
    );

    return res.status(200).json({
      course: courseResult.rows[0],
      assignments: assignmentResult.rows,
    });
  } catch (error) {
    console.error("Student course details error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve course details",
    });
  }
};


module.exports = {
  createCourse,
  getCourses,
  getAvailableCourses,
  enrollInCourse,
  updateCourse,
  getStudentCourseDetails,
};
