BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Reuses the Task 2 onedrive_link field where present. Only matching existing
-- assignments are updated; this migration never inserts or deletes assignments.
DO $preflight$
BEGIN
  IF to_regclass('public.courses') IS NULL
     OR to_regclass('public.assignments') IS NULL THEN
    RAISE EXCEPTION 'Required courses or assignments table is missing.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'courses'
      AND column_name = 'course_code'
  ) OR NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'assignments'
      AND column_name = 'course_id'
  ) OR NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'assignments'
      AND column_name = 'title'
  ) THEN
    RAISE EXCEPTION 'Required assignment-to-course columns are missing.';
  END IF;
END
$preflight$;

ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS onedrive_link TEXT;

DO $ambiguity_check$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM (
      VALUES
        ('DS101', 'Exploratory Data Analysis',
         ARRAY['Exploratory Data Analysis', 'Exploratory Data Analysis and Insight Report']::TEXT[]),
        ('DS101', 'Campus Data Insights',
         ARRAY['Campus Data Insights', 'Campus Data Insights Team Project']::TEXT[]),
        ('AIDS101', 'Machine Learning Model Evaluation',
         ARRAY['Machine Learning Model Evaluation']::TEXT[]),
        ('AIDS101', 'Responsible AI Case Study',
         ARRAY['Responsible AI Case Study']::TEXT[])
    ) AS target(course_code, display_title, title_aliases)
    JOIN public.courses c ON c.course_code = target.course_code
    JOIN public.assignments a
      ON a.course_id = c.id
     AND a.title = ANY(target.title_aliases)
    GROUP BY target.course_code, target.display_title
    HAVING COUNT(DISTINCT a.id) > 1
  ) THEN
    RAISE EXCEPTION 'A target title matches multiple assignments in its course; no links were changed.';
  END IF;
END
$ambiguity_check$;

UPDATE public.assignments a
SET onedrive_link = target.url
FROM (
  VALUES
    ('DS101', 'Exploratory Data Analysis',
     ARRAY['Exploratory Data Analysis', 'Exploratory Data Analysis and Insight Report']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQCqZqpNJJq1S5e6lWxgDTe3ASLVZqKlrny4FuApWExVbOM?e=vQBku2'),
    ('DS101', 'Campus Data Insights',
     ARRAY['Campus Data Insights', 'Campus Data Insights Team Project']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQDCyuQeq_5vRILIbdlQ9FutAQnPEZ7PcPcohhw5j7SPWzw?e=jBqB9g'),
    ('AIDS101', 'Machine Learning Model Evaluation',
     ARRAY['Machine Learning Model Evaluation']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQBnx3fHRahlTbrYvZBRGgIdAR7VMMuRDrjupLcBRFo5WCY?e=glWdjo'),
    ('AIDS101', 'Responsible AI Case Study',
     ARRAY['Responsible AI Case Study']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQAs98070rB-QrwDNubuWyTmAUqiqu2gG4O7jj1ci6SGEWA?e=fxqlTB')
) AS target(course_code, display_title, title_aliases, url)
JOIN public.courses c ON c.course_code = target.course_code
WHERE a.course_id = c.id
  AND a.title = ANY(target.title_aliases);

COMMIT;

SELECT target.course_code,
       target.display_title,
       COUNT(DISTINCT c.id)::INTEGER AS matching_courses,
       COUNT(DISTINCT a.id)::INTEGER AS matching_assignments,
       COUNT(DISTINCT a.id)
         FILTER (WHERE a.onedrive_link = target.url)::INTEGER
         AS assignments_with_requested_pdf
FROM (
  VALUES
    ('DS101', 'Exploratory Data Analysis',
     ARRAY['Exploratory Data Analysis', 'Exploratory Data Analysis and Insight Report']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQCqZqpNJJq1S5e6lWxgDTe3ASLVZqKlrny4FuApWExVbOM?e=vQBku2'),
    ('DS101', 'Campus Data Insights',
     ARRAY['Campus Data Insights', 'Campus Data Insights Team Project']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQDCyuQeq_5vRILIbdlQ9FutAQnPEZ7PcPcohhw5j7SPWzw?e=jBqB9g'),
    ('AIDS101', 'Machine Learning Model Evaluation',
     ARRAY['Machine Learning Model Evaluation']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQBnx3fHRahlTbrYvZBRGgIdAR7VMMuRDrjupLcBRFo5WCY?e=glWdjo'),
    ('AIDS101', 'Responsible AI Case Study',
     ARRAY['Responsible AI Case Study']::TEXT[],
     'https://1drv.ms/b/c/e30faeb6184e85b1/IQAs98070rB-QrwDNubuWyTmAUqiqu2gG4O7jj1ci6SGEWA?e=fxqlTB')
) AS target(course_code, display_title, title_aliases, url)
LEFT JOIN public.courses c ON c.course_code = target.course_code
LEFT JOIN public.assignments a
  ON a.course_id = c.id
 AND a.title = ANY(target.title_aliases)
GROUP BY target.course_code, target.display_title
ORDER BY target.course_code, target.display_title;
