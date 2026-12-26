
BEGIN;

-- ==========================================
-- 1. UPDATE USER ROLES
-- ==========================================

ALTER TABLE public.users
DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users
ADD CONSTRAINT users_role_check
CHECK (role IN ('student', 'admin', 'professor'));


-- ==========================================
-- 2. CREATE COURSES
-- ==========================================

CREATE TABLE IF NOT EXISTS public.courses (
    id SERIAL PRIMARY KEY,
    course_name VARCHAR(200) NOT NULL,
    course_code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    professor_id INTEGER NOT NULL
        REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 3. CREATE COURSE ENROLLMENTS
-- ==========================================

CREATE TABLE IF NOT EXISTS public.course_enrollments (
    id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL
        REFERENCES public.courses(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (course_id, student_id)
);


-- ==========================================
-- 4. CONNECT ASSIGNMENTS TO COURSES
-- ==========================================

ALTER TABLE public.assignments
ADD COLUMN IF NOT EXISTS course_id INTEGER
REFERENCES public.courses(id) ON DELETE SET NULL;

ALTER TABLE public.assignments
ADD COLUMN IF NOT EXISTS professor_id INTEGER
REFERENCES public.users(id) ON DELETE SET NULL;


-- ==========================================
-- 5. ADD ASSIGNMENT SUBMISSION TYPE
-- ==========================================

ALTER TABLE public.assignments
ADD COLUMN IF NOT EXISTS submission_type VARCHAR(20)
NOT NULL DEFAULT 'group';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'assignments_submission_type_check'
          AND conrelid = 'public.assignments'::regclass
    ) THEN
        ALTER TABLE public.assignments
        ADD CONSTRAINT assignments_submission_type_check
        CHECK (submission_type IN ('individual', 'group'));
    END IF;
END $$;


-- ==========================================
-- 6. CREATE INDIVIDUAL SUBMISSIONS
-- ==========================================

CREATE TABLE IF NOT EXISTS public.individual_submissions (
    id SERIAL PRIMARY KEY,
    assignment_id INTEGER NOT NULL
        REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,
    submission_link TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (assignment_id, student_id)
);


-- ==========================================
-- 7. ADD PERFORMANCE INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_courses_professor
ON public.courses(professor_id);

CREATE INDEX IF NOT EXISTS idx_enrollments_student
ON public.course_enrollments(student_id);

CREATE INDEX IF NOT EXISTS idx_assignments_course
ON public.assignments(course_id);

CREATE INDEX IF NOT EXISTS idx_assignments_professor
ON public.assignments(professor_id);

CREATE INDEX IF NOT EXISTS idx_individual_submissions_assignment
ON public.individual_submissions(assignment_id);


COMMIT;



