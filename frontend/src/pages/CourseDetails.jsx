
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ExternalLink,
  GraduationCap,
  FileText,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import StudentShell from "../components/StudentShell";
import DeadlineBadge from "../components/DeadlineBadge";

function formatDate(dateValue) {
  if (!dateValue) return "No due date";

  const datePart = String(dateValue).split("T")[0];
  const [year, month, day] = datePart.split("-").map(Number);

  if (!year || !month || !day) return "Date unavailable";

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function CourseDetails() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCourseDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/courses/${courseId}/details`
        );

        if (!isMounted) return;

        setCourse(response.data.course);
        setAssignments(response.data.assignments || []);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Unable to load course details. Please try again."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCourseDetails();

    return () => {
      isMounted = false;
    };
  }, [courseId]);

  if (loading) {
    return (
      <StudentShell pageTitle="Course Details">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-400/20 border-t-indigo-400" />
            <p className="text-slate-300">Loading course details...</p>
          </div>
        </div>
      </StudentShell>
    );
  }

  if (error) {
    return (
      <StudentShell pageTitle="Course Details">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-400/20 bg-red-400/5 p-6">
          <AlertCircle className="mb-3 text-red-400" size={28} />
          <h2 className="text-xl font-semibold">Could not load course</h2>
          <p className="mt-2 text-sm text-slate-300">{error}</p>

          <button
            onClick={() => navigate("/student-dashboard#courses")}
            className="mt-6 rounded-lg bg-indigo-500 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            Back to courses
          </button>
        </div>
      </StudentShell>
    );
  }

  if (!course) return null;

  return (
    <StudentShell pageTitle="Course Details">
      <div className="mx-auto max-w-5xl space-y-8">
        <button
          onClick={() => navigate("/student-dashboard#courses")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to courses
        </button>

        <section className="glass-card p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-400/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
                <BookOpen size={14} />
                ENROLLED COURSE
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {course.course_name}
              </h1>

              <p className="mt-3 text-sm text-slate-400">
                Course code: {course.course_code}
              </p>
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-400/10 text-indigo-300">
              <GraduationCap size={30} />
            </div>
          </div>

          {course.description && (
            <p className="mt-6 max-w-3xl leading-7 text-slate-300">
              {course.description}
            </p>
          )}

          <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Professor
              </p>
              <p className="mt-2 font-medium text-slate-200">
                {course.professor_name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Course assignments
              </p>
              <p className="mt-2 font-medium text-slate-200">
                {assignments.length} assignment
                {assignments.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
              <FileText size={22} />
            </div>

            <div>
              <h2 className="text-2xl font-bold">Course assignments</h2>
              <p className="mt-1 text-sm text-slate-400">
                Assignments published for this course.
              </p>
            </div>
          </div>

          {assignments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-12 text-center">
              <FileText
                className="mx-auto mb-4 text-slate-500"
                size={34}
              />
              <h3 className="text-lg font-semibold text-slate-200">
                No assignments yet
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Your professor has not added any assignments to this course.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment) => (
                <article
                  key={assignment.id}
                  className="glass-card p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                        <FileText size={20} />
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {assignment.title}
                        </h3>

                        {assignment.description && (
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                            {assignment.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
                      <CalendarDays size={16} />
                      <span>{formatDate(assignment.due_date)}</span>
                      <DeadlineBadge
                        dueDate={assignment.due_date}
                        completed={assignment.submitted}
                      />
                      {!assignment.submitted && (
                        <span className="rounded-full border border-slate-400/15 bg-slate-400/[0.07] px-3 py-1.5 text-xs font-semibold text-slate-300">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                    {assignment.submission_type && (
                      <span className="rounded-full bg-slate-700/60 px-3 py-1 text-xs font-medium capitalize text-slate-300">
                        {assignment.submission_type} submission
                      </span>
                    )}

                    {assignment.onedrive_link && (
                      <a
                        href={assignment.onedrive_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-500/10 px-3 py-2 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
                      >
                        Open resources
                        <ExternalLink size={15} />
                      </a>
                    )}

                    {assignment.submitted_at && (
                      <span className="text-xs text-slate-500">
                        Submitted{" "}
                        {new Date(assignment.submitted_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </StudentShell>
  );
}

export default CourseDetails;
