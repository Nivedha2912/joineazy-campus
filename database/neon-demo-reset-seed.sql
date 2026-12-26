-- JoinEazy Campus demo reset and seed for Neon SQL Editor.
-- Replace __EXPECTED_NEON_DATABASE_NAME__ with the exact database name
-- returned by SELECT current_database() in the intended Neon SQL Editor.
-- This script is data-only and does not alter the schema.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

DO $preflight$
DECLARE
  missing_columns TEXT;
  public_table_count INTEGER;
BEGIN
  IF current_database() <> '__EXPECTED_NEON_DATABASE_NAME__' THEN
    RAISE EXCEPTION 'Wrong target database; reset aborted.';
  END IF;

  SELECT COUNT(*)::INTEGER
    INTO public_table_count
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE';

  IF public_table_count <> 9 THEN
    RAISE EXCEPTION 'Unexpected public table count; reset aborted.';
  END IF;

  SELECT string_agg(required.table_name || '.' || required.column_name, ', ')
    INTO missing_columns
  FROM (
    VALUES
      ('users', 'id'),
      ('users', 'name'),
      ('users', 'email'),
      ('users', 'student_id'),
      ('users', 'password_hash'),
      ('users', 'role'),
      ('courses', 'id'),
      ('courses', 'course_name'),
      ('courses', 'course_code'),
      ('courses', 'description'),
      ('courses', 'professor_id'),
      ('course_enrollments', 'course_id'),
      ('course_enrollments', 'student_id'),
      ('groups', 'id'),
      ('groups', 'group_name'),
      ('groups', 'created_by'),
      ('group_members', 'group_id'),
      ('group_members', 'user_id'),
      ('assignments', 'id'),
      ('assignments', 'title'),
      ('assignments', 'description'),
      ('assignments', 'due_date'),
      ('assignments', 'onedrive_link'),
      ('assignments', 'created_by'),
      ('assignments', 'assigned_to_all'),
      ('assignments', 'course_id'),
      ('assignments', 'professor_id'),
      ('assignments', 'submission_type'),
      ('assignment_groups', 'assignment_id'),
      ('assignment_groups', 'group_id'),
      ('submissions', 'assignment_id'),
      ('submissions', 'group_id'),
      ('submissions', 'confirmed_by'),
      ('individual_submissions', 'assignment_id'),
      ('individual_submissions', 'student_id')
  ) AS required(table_name, column_name)
  LEFT JOIN information_schema.columns actual
    ON actual.table_schema = 'public'
   AND actual.table_name = required.table_name
   AND actual.column_name = required.column_name
  WHERE actual.column_name IS NULL;

  IF missing_columns IS NOT NULL THEN
    RAISE EXCEPTION 'Required Task 2 columns are missing: %', missing_columns;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'users'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid, true) ILIKE '%professor%'
  ) THEN
    RAISE EXCEPTION 'Professor role constraint is missing; reset aborted.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'assignments'
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid, true) ILIKE '%individual%'
      AND pg_get_constraintdef(c.oid, true) ILIKE '%group%'
  ) THEN
    RAISE EXCEPTION 'Assignment type constraint is missing; reset aborted.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND NOT c.convalidated
  ) THEN
    RAISE EXCEPTION 'An unvalidated public constraint exists; reset aborted.';
  END IF;
END
$preflight$;

DELETE FROM individual_submissions;
DELETE FROM submissions;
DELETE FROM assignment_groups;
DELETE FROM group_members;
DELETE FROM course_enrollments;
DELETE FROM assignments;
DELETE FROM groups;
DELETE FROM courses;
DELETE FROM users;

INSERT INTO users (name, email, student_id, password_hash, role)
VALUES
  ('Platform Administrator', 'admin@example.com', NULL, '$2b$10$LzdiDLlJCXUuScCYdZWIdeh35A077E2EJ.JR1wGunRERbhsGlmbIy', 'admin'),
  ('Dr. Arjun Kumar', 'arjun.kumar@example.com', NULL, '$2b$10$4FTgqVrOnKZaKi8soYrDDe0S.nXpE6yzmlQZYogqE7uxeLqUNqyly', 'professor'),
  ('Dr. Priya Sharma', 'priya.sharma@example.com', NULL, '$2b$10$Q42XsfAX0Yt7NTwZK0ml4OHes9LmMzpntEgQF5n4qolL3cZKt2TnK', 'professor'),
  ('Ananya Iyer', 'ananya.iyer@example.com', 'DEMO-STU-001', '$2b$10$IbQp/b0haCBk5FGFhJXFZus2WLJS4L0EuPdcXHRCrSnkajCVpA/IK', 'student'),
  ('Rahul Menon', 'rahul.menon@example.com', 'DEMO-STU-002', '$2b$10$leA75lFmri0LTUIeGvgcU.QtBc/ZZEYR0hXjxBlVA9mTnFr991PAW', 'student'),
  ('Meera Krishnan', 'meera.krishnan@example.com', 'DEMO-STU-003', '$2b$10$AwJTwdZh1xyns5DLJH/D.u5ipsXHv7mjiOYf34jhDU5qFvYXbbDUC', 'student'),
  ('Karthik Raj', 'karthik.raj@example.com', 'DEMO-STU-004', '$2b$10$T1K7hoWDL/n8iftk2mvL6.3ykwQ0ctonxS86.eBjoi3Wn7ttBlP8q', 'student'),
  ('Divya Nair', 'divya.nair@example.com', 'DEMO-STU-005', '$2b$10$d2iauXbJkd5/YrtEVIyrQ.P1ox4.aaOvW2rYAZclhEw/8wbmslvQW', 'student');

INSERT INTO courses (course_name, course_code, description, professor_id)
SELECT seed.course_name, seed.course_code, seed.description, professor.id
FROM (
  VALUES
    ('Data Science Fundamentals',
     'DS101',
     'Foundations of data analysis, visualization, and evidence-based reasoning.',
     'arjun.kumar@example.com'),
    ('Introduction to Artificial Intelligence',
     'AIDS101',
     'Core artificial intelligence concepts, machine learning, and responsible practice.',
     'arjun.kumar@example.com'),
    ('Database Management Systems',
     'DBMS101',
     'Relational modeling, SQL, normalization, and reliable data management.',
     'priya.sharma@example.com')
) AS seed(course_name, course_code, description, professor_email)
JOIN users professor ON professor.email = seed.professor_email;

INSERT INTO groups (group_name, created_by)
SELECT seed.group_name, leader.id
FROM (
  VALUES
    ('Innovators', 'ananya.iyer@example.com'),
    ('Data Explorers', 'karthik.raj@example.com')
) AS seed(group_name, leader_email)
JOIN users leader ON leader.email = seed.leader_email;

INSERT INTO group_members (group_id, user_id)
SELECT g.id, member.id
FROM (
  VALUES
    ('Innovators', 'ananya.iyer@example.com'),
    ('Innovators', 'rahul.menon@example.com'),
    ('Innovators', 'meera.krishnan@example.com'),
    ('Data Explorers', 'karthik.raj@example.com'),
    ('Data Explorers', 'divya.nair@example.com')
) AS seed(group_name, member_email)
JOIN groups g ON g.group_name = seed.group_name
JOIN users member ON member.email = seed.member_email;

INSERT INTO course_enrollments (course_id, student_id)
SELECT c.id, student.id
FROM (
  VALUES
    ('DS101', 'ananya.iyer@example.com'),
    ('DS101', 'rahul.menon@example.com'),
    ('DS101', 'meera.krishnan@example.com'),
    ('DS101', 'karthik.raj@example.com'),
    ('DS101', 'divya.nair@example.com'),
    ('AIDS101', 'ananya.iyer@example.com'),
    ('AIDS101', 'rahul.menon@example.com'),
    ('AIDS101', 'meera.krishnan@example.com'),
    ('DBMS101', 'karthik.raj@example.com'),
    ('DBMS101', 'divya.nair@example.com')
) AS seed(course_code, student_email)
JOIN courses c ON c.course_code = seed.course_code
JOIN users student ON student.email = seed.student_email;

INSERT INTO assignments
  (title, description, due_date, onedrive_link, created_by,
   assigned_to_all, course_id, professor_id, submission_type)
SELECT seed.title, seed.description, seed.due_date, NULL,
       professor.id, FALSE, c.id, professor.id, seed.submission_type
FROM (
  VALUES
    ('Exploratory Data Analysis and Insight Report',
     'Select a suitable dataset, document cleaning decisions, analyze key patterns, and submit a concise report with clearly labeled visualizations. Submit your own report through the course workflow.',
     TIMESTAMP '2027-01-20 23:59:00',
     'DS101', 'individual'),
    ('Machine Learning Model Evaluation',
     'Train a baseline model, select appropriate evaluation metrics, compare results, and explain limitations. Submit your own analysis and reproducible evaluation summary.',
     TIMESTAMP '2027-01-27 23:59:00',
     'AIDS101', 'individual'),
    ('Relational Schema Design and SQL Queries',
     'Model a small information system, justify normalization choices, and provide tested SQL queries for representative data operations. Submit your individual schema and query explanations.',
     TIMESTAMP '2027-02-03 23:59:00',
     'DBMS101', 'individual'),
    ('Campus Data Insights Team Project',
     'As a group, define an answerable question, analyze a suitable dataset, and prepare a short report with documented methods and visual evidence. The group leader confirms submission for the team.',
     TIMESTAMP '2027-02-10 23:59:00',
     'DS101', 'group'),
    ('Responsible AI Case Study',
     'As a group, examine an AI use case, identify potential risks and affected stakeholders, and recommend proportionate safeguards. The group leader confirms submission for the team.',
     TIMESTAMP '2027-02-17 23:59:00',
     'AIDS101', 'group'),
    ('Collaborative Database Application',
     'Design a normalized relational model, implement representative SQL operations, and document integrity rules for a small application. The group leader confirms submission for the team.',
     TIMESTAMP '2027-02-24 23:59:00',
     'DBMS101', 'group')
) AS seed(title, description, due_date, course_code, submission_type)
JOIN courses c ON c.course_code = seed.course_code
JOIN users professor ON professor.id = c.professor_id;

INSERT INTO assignment_groups (assignment_id, group_id)
SELECT a.id, g.id
FROM (
  VALUES
    ('Campus Data Insights Team Project', 'Innovators'),
    ('Campus Data Insights Team Project', 'Data Explorers'),
    ('Responsible AI Case Study', 'Innovators'),
    ('Collaborative Database Application', 'Data Explorers')
) AS seed(assignment_title, group_name)
JOIN assignments a ON a.title = seed.assignment_title
JOIN groups g ON g.group_name = seed.group_name;

INSERT INTO individual_submissions (assignment_id, student_id)
SELECT a.id, student.id
FROM (
  VALUES
    ('Exploratory Data Analysis and Insight Report', 'ananya.iyer@example.com'),
    ('Exploratory Data Analysis and Insight Report', 'rahul.menon@example.com'),
    ('Exploratory Data Analysis and Insight Report', 'meera.krishnan@example.com'),
    ('Machine Learning Model Evaluation', 'ananya.iyer@example.com'),
    ('Machine Learning Model Evaluation', 'meera.krishnan@example.com'),
    ('Relational Schema Design and SQL Queries', 'karthik.raj@example.com')
) AS seed(assignment_title, student_email)
JOIN assignments a ON a.title = seed.assignment_title
JOIN users student ON student.email = seed.student_email;

INSERT INTO submissions (assignment_id, group_id, confirmed_by)
SELECT a.id, g.id, leader.id
FROM (
  VALUES
    ('Campus Data Insights Team Project', 'Innovators', 'ananya.iyer@example.com'),
    ('Collaborative Database Application', 'Data Explorers', 'karthik.raj@example.com')
) AS seed(assignment_title, group_name, leader_email)
JOIN assignments a ON a.title = seed.assignment_title
JOIN groups g ON g.group_name = seed.group_name
JOIN users leader
  ON leader.email = seed.leader_email
 AND leader.id = g.created_by;

DO $validation$
BEGIN
  IF (SELECT COUNT(*) FROM users) <> 8
     OR (SELECT COUNT(*) FROM users WHERE role = 'admin') <> 1
     OR (SELECT COUNT(*) FROM users WHERE role = 'professor') <> 2
     OR (SELECT COUNT(*) FROM users WHERE role = 'student') <> 5
     OR (SELECT COUNT(DISTINCT password_hash) FROM users) <> 8
     OR EXISTS (
       SELECT 1 FROM users
       WHERE password_hash !~ '^\$2[aby]\$10\$[./A-Za-z0-9]{53}$'
     ) THEN
    RAISE EXCEPTION 'User count validation failed.';
  END IF;

  IF (SELECT COUNT(*) FROM courses) <> 3
     OR (SELECT COUNT(*) FROM course_enrollments) <> 10
     OR (SELECT COUNT(*) FROM groups) <> 2
     OR (SELECT COUNT(*) FROM group_members) <> 5 THEN
    RAISE EXCEPTION 'Course, enrollment, or group count validation failed.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM groups g
    LEFT JOIN group_members gm ON gm.group_id = g.id
    GROUP BY g.group_name
    HAVING (g.group_name = 'Innovators' AND COUNT(gm.user_id) <> 3)
        OR (g.group_name = 'Data Explorers' AND COUNT(gm.user_id) <> 2)
  ) OR (SELECT COUNT(*) FROM groups
        WHERE group_name IN ('Innovators', 'Data Explorers')) <> 2 THEN
    RAISE EXCEPTION 'Group membership distribution validation failed.';
  END IF;

  IF (SELECT COUNT(*) FROM assignments) <> 6
     OR (SELECT COUNT(*) FROM assignments WHERE submission_type = 'individual') <> 3
     OR (SELECT COUNT(*) FROM assignments WHERE submission_type = 'group') <> 3
     OR (SELECT COUNT(*) FROM assignment_groups) <> 4
     OR (SELECT COUNT(*) FROM individual_submissions) <> 6
     OR (SELECT COUNT(*) FROM submissions) <> 2 THEN
    RAISE EXCEPTION 'Assignment or submission count validation failed.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM groups g
    WHERE NOT EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = g.id AND gm.user_id = g.created_by
    )
  ) THEN
    RAISE EXCEPTION 'A group leader is not a group member.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM courses c
    JOIN users professor ON professor.id = c.professor_id
    WHERE professor.role <> 'professor'
  ) OR EXISTS (
    SELECT 1
    FROM assignments a
    JOIN courses c ON c.id = a.course_id
    WHERE a.professor_id <> c.professor_id
       OR a.created_by <> c.professor_id
  ) THEN
    RAISE EXCEPTION 'Course or assignment ownership validation failed.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM assignment_groups ag
    JOIN assignments a ON a.id = ag.assignment_id
    JOIN groups g ON g.id = ag.group_id
    WHERE a.submission_type <> 'group'
       OR NOT EXISTS (
         SELECT 1 FROM group_members gm
         WHERE gm.group_id = g.id AND gm.user_id = g.created_by
       )
       OR NOT EXISTS (
         SELECT 1 FROM course_enrollments ce
         WHERE ce.course_id = a.course_id AND ce.student_id = g.created_by
       )
  ) THEN
    RAISE EXCEPTION 'Group assignment recipient validation failed.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM submissions s
    JOIN groups g ON g.id = s.group_id
    JOIN assignments a ON a.id = s.assignment_id
    WHERE s.confirmed_by <> g.created_by
       OR a.submission_type <> 'group'
       OR NOT EXISTS (
         SELECT 1 FROM assignment_groups ag
         WHERE ag.assignment_id = a.id AND ag.group_id = g.id
       )
  ) THEN
    RAISE EXCEPTION 'Group acknowledgment validation failed.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM individual_submissions s
    JOIN assignments a ON a.id = s.assignment_id
    WHERE a.submission_type <> 'individual'
       OR NOT EXISTS (
         SELECT 1 FROM course_enrollments ce
         WHERE ce.course_id = a.course_id AND ce.student_id = s.student_id
       )
  ) THEN
    RAISE EXCEPTION 'Individual submission validation failed.';
  END IF;
END
$validation$;

COMMIT;

SELECT role, COUNT(*)::INTEGER AS count
FROM users
GROUP BY role
ORDER BY role;

SELECT submission_type, COUNT(*)::INTEGER AS count
FROM assignments
GROUP BY submission_type
ORDER BY submission_type;

SELECT
  (SELECT COUNT(*) FROM courses) AS courses,
  (SELECT COUNT(*) FROM course_enrollments) AS course_enrollments,
  (SELECT COUNT(*) FROM groups) AS groups,
  (SELECT COUNT(*) FROM group_members) AS group_members,
  (SELECT COUNT(*) FROM assignments) AS assignments,
  (SELECT COUNT(*) FROM assignment_groups) AS assignment_group_targets,
  (SELECT COUNT(*) FROM individual_submissions) AS individual_submissions,
  (SELECT COUNT(*) FROM submissions) AS group_submissions;
