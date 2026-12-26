
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Users,
  ClipboardList,
  FileCheck,
  Plus,
  X,
  Pencil,
  Clock3,
  CheckCircle2,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../components/DashboardShell";
import AnimatedNumber from "../components/AnimatedNumber";
import ProfessorSubmissionAnalytics from "../components/ProfessorSubmissionAnalytics";

const initialCourseForm = {
  course_name: "",
  course_code: "",
  description: "",
};

const initialAssignmentForm = {
  title: "",
  description: "",
  course_id: "",
  due_date: "",
  submission_type: "individual",
  onedrive_link: "",
  group_ids: [],
  assign_to_all_groups: true,
};

function toDateTimeInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

function requestProfessorDashboard() {
  return api.get("/dashboard/professor").then((response) => response.data);
}

function dashboardErrorMessage(error) {
  return error.response?.data?.message || "Unable to load professor dashboard.";
}

function ProfessorDashboard() {
  const { user } = useAuth();
  const location = useLocation();

  const [dashboard, setDashboard] = useState(null);
  const [activeFormLocation, setActiveFormLocation] = useState(null);
  const courses = dashboard?.courses || [];
  const legacyAssignments = dashboard?.legacyAssignments || [];
  const activeForm =
    activeFormLocation?.key === location.key ? activeFormLocation.form : "";
  const setActiveForm = (form) =>
    setActiveFormLocation({ form, key: location.key });
  const dashboardViewByHash = {
    "#courses": "courses",
    "#assignments": "assignments",
    "#individual-analytics": "individual-analytics",
    "#group-analytics": "group-analytics",
  };
  const view =
    location.pathname === "/professor-courses"
      ? "courses"
      : location.pathname === "/professor-assignments"
        ? "assignments"
        : location.pathname === "/professor-dashboard"
          ? dashboardViewByHash[location.hash] || "dashboard"
          : "dashboard";
  const pageTitle = {
    dashboard: "Overview",
    courses: "Courses",
    assignments: "Assignments",
    "individual-analytics": "Individual Analytics",
    "group-analytics": "Group Analytics",
  }[view];
  const allAssignments = courses.flatMap((course) =>
    (course.assignments || []).map((assignment) => ({
      ...assignment,
      course_name: course.course_name,
      course_code: course.course_code,
    }))
  );
  const individualAssignments = allAssignments.filter(
    (assignment) => assignment.submission_type === "individual"
  );
  const groupAssignments = allAssignments.filter(
    (assignment) => assignment.submission_type === "group"
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [editingAssignmentId, setEditingAssignmentId] = useState(null);
  const [courseFilter, setCourseFilter] = useState("all");
  const [assignmentTypeFilter, setAssignmentTypeFilter] = useState("all");
  const [submissionFilter, setSubmissionFilter] = useState("all");

  const [courseForm, setCourseForm] = useState(initialCourseForm);

  const [assignmentForm, setAssignmentForm] = useState(initialAssignmentForm);

  const fetchDashboard = async () => {
    try {
      setDashboard(await requestProfessorDashboard());
    } catch (err) {
      setError(dashboardErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    requestProfessorDashboard()
      .then((data) => {
        if (isMounted) setDashboard(data);
      })
      .catch((err) => {
        if (isMounted) setError(dashboardErrorMessage(err));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      if (editingCourseId) {
        await api.put(`/courses/${editingCourseId}`, courseForm);
      } else {
        await api.post("/courses", courseForm);
      }

      setSuccess(
        editingCourseId ? "Course updated successfully!" : "Course created successfully!"
      );
      setCourseForm(initialCourseForm);
      setEditingCourseId(null);

      setActiveForm("");
      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create course."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!assignmentForm.course_id) {
      setError("Please select a course.");
      return;
    }
    if (
      assignmentForm.submission_type === "group" &&
      !assignmentForm.assign_to_all_groups &&
      assignmentForm.group_ids.length === 0
    ) {
      setError("Select at least one eligible group or choose all eligible groups.");
      return;
    }

    setSaving(true);

    try {
    const payload = {
        ...assignmentForm,
        course_id: Number(assignmentForm.course_id),
        assigned_to_all: false,
      group_ids:
        assignmentForm.submission_type === "group" &&
        !assignmentForm.assign_to_all_groups
          ? assignmentForm.group_ids
          : [],
    };
    if (editingAssignmentId) {
      await api.put(`/assignments/${editingAssignmentId}`, payload);
    } else {
      await api.post("/assignments", payload);
    }

    setSuccess(
      editingAssignmentId
        ? "Assignment updated successfully!"
        : "Assignment created successfully!"
    );

    setAssignmentForm(initialAssignmentForm);
    setEditingAssignmentId(null);

      setActiveForm("");
      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create assignment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEditCourse = (course) => {
    setError("");
    setSuccess("");
    setEditingCourseId(course.id);
    setCourseForm({
      course_name: course.course_name || "",
      course_code: course.course_code || "",
      description: course.description || "",
    });
    setActiveForm("course");
  };

  const handleEditAssignment = (assignment) => {
    setError("");
    setSuccess("");
    setEditingAssignmentId(assignment.id);
    setAssignmentForm({
      title: assignment.title || "",
      description: assignment.description || "",
      course_id: String(assignment.course_id || ""),
      due_date: toDateTimeInput(assignment.due_date),
      submission_type: assignment.submission_type || "individual",
      onedrive_link: assignment.onedrive_link || "",
      group_ids: assignment.group_ids || [],
      assign_to_all_groups: !(assignment.group_ids?.length > 0),
    });
    setActiveForm("assignment");
  };

  const closeForm = () => {
    setActiveForm("");
    setEditingCourseId(null);
    setEditingAssignmentId(null);
    setCourseForm(initialCourseForm);
    setAssignmentForm(initialAssignmentForm);
  };

  const stats = [
    {
      label: "Courses Taught",
      value: dashboard?.statistics?.totalCourses ?? "—",
      icon: BookOpen,
    },
    {
      label: "Unique Students",
      value: dashboard?.statistics?.totalEligibleStudents ?? "—",
      icon: Users,
    },
    {
      label: "Course Assignments",
      value: dashboard?.statistics?.totalAssignments ?? "—",
      icon: ClipboardList,
    },
    {
      label: "Individual Course Assignments",
      value: dashboard?.statistics?.totalIndividualAssignments ?? "—",
      icon: FileCheck,
    },
    {
      label: "Group Course Assignments",
      value: dashboard?.statistics?.totalGroupAssignments ?? "—",
      icon: Users,
    },
    {
      label: "Eligible Groups",
      value: dashboard?.statistics?.totalEligibleGroups ?? "—",
      icon: Users,
    },
    {
      label: "Completed Submissions",
      value: dashboard?.statistics?.completedSubmissions ?? "—",
      icon: CheckCircle2,
    },
    {
      label: "Pending Work",
      value: dashboard?.statistics?.pendingSubmissions ?? "—",
      icon: Clock3,
    },
    {
      label: "Overall Completion",
      value:
        dashboard?.statistics?.completionPercentage == null
          ? "—"
          : `${dashboard.statistics.completionPercentage}%`,
      icon: BarChart3,
    },
    {
      label: "Admin Assignments (Read-only)",
      value:
        dashboard?.legacyAssignments == null
          ? "—"
          : legacyAssignments.length,
      icon: ClipboardList,
    },
  ];
  const filteredAssignments = allAssignments.filter((assignment) => {
    if (
      courseFilter !== "all" &&
      String(assignment.course_id) !== courseFilter
    ) {
      return false;
    }
    if (
      assignmentTypeFilter !== "all" &&
      assignment.submission_type !== assignmentTypeFilter
    ) {
      return false;
    }

    if (submissionFilter === "pending" && assignment.pending_count === 0) {
      return false;
    }
    if (
      submissionFilter === "submitted" &&
      assignment.submitted_count === 0
    ) {
      return false;
    }
    if (
      submissionFilter === "complete" &&
      (!assignment.eligible_count || assignment.pending_count > 0)
    ) {
      return false;
    }
    return true;
  });
  const formatDeadline = (value) => {
    if (!value) return "Deadline unavailable";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Deadline unavailable"
      : date.toLocaleString();
  };

  const inputClass =
    "w-full bg-[#0B1730] border border-[#304466] rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  const labelClass = "block text-sm font-medium text-slate-300 mb-2";

  return (
    <DashboardShell role="professor" pageTitle={pageTitle}>
      <main className="space-y-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-blue-400 text-xs font-bold tracking-widest mb-2">
              PROFESSOR WORKSPACE
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Welcome, {user?.name || "Professor"}
            </h2>
            <p className="text-slate-400 mt-2">
              {view === "dashboard"
                ? "Your teaching activity and course progress."
                : view === "courses"
                  ? "Courses owned and managed by you."
                  : view === "assignments"
                    ? "Manage your course assignments and monitor admin-created legacy work."
                    : `Review ${view === "group-analytics" ? "eligible group" : "enrolled student"} submission progress.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {view === "courses" && (
            <button
              onClick={() => {
                setError("");
                setSuccess("");
                setEditingCourseId(null);
                setCourseForm(initialCourseForm);
                setActiveForm(activeForm === "course" ? "" : "course");
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 font-semibold transition hover:bg-indigo-400"
            >
              <Plus size={18} />
              Create Course
            </button>
            )}
            {view === "assignments" && (
            <button
              onClick={() => {
                setError("");
                setSuccess("");
                setEditingAssignmentId(null);
                setAssignmentForm(initialAssignmentForm);
                setActiveForm(
                  activeForm === "assignment" ? "" : "assignment"
                );
              }}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-4 py-3 font-semibold transition hover:bg-white/10"
            >
              <Plus size={18} />
              Create Assignment
            </button>
            )}
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
            {success}
          </div>
        )}

        {view === "courses" && activeForm === "course" && (
          <section className="glass-card space-y-5 p-5 sm:p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">
                  {editingCourseId ? "Edit Course" : "Create New Course"}
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Add a course to your teaching workspace.
                </p>
              </div>
              <button
                onClick={closeForm}
                className="text-slate-400 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCourseSubmit} className="space-y-5">
              <div>
                <label className={labelClass}>Course Name</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. Artificial Intelligence"
                  value={courseForm.course_name}
                  onChange={(e) =>
                    setCourseForm({
                      ...courseForm,
                      course_name: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Course Code</label>
                <input
                  required
                  className={inputClass}
                  placeholder="e.g. AIDS101"
                  value={courseForm.course_code}
                  onChange={(e) =>
                    setCourseForm({
                      ...courseForm,
                      course_code: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows="3"
                  className={inputClass}
                  placeholder="Describe the course..."
                  value={courseForm.description}
                  onChange={(e) =>
                    setCourseForm({
                      ...courseForm,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-400 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingCourseId
                    ? "Save Course"
                    : "Create Course"}
              </button>
            </form>
          </section>
        )}

        {view === "assignments" && activeForm === "assignment" && (
          <section className="glass-card space-y-5 p-5 sm:p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">
                  {editingAssignmentId ? "Edit Assignment" : "Create New Assignment"}
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Assign academic work to one of your courses.
                </p>
              </div>
              <button
                onClick={closeForm}
                className="text-slate-400 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            {courses.length === 0 ? (
              <p className="text-amber-300">
                Create a course first before creating an assignment.
              </p>
            ) : (
              <form onSubmit={handleAssignmentSubmit} className="space-y-5">
                <div>
                  <label className={labelClass}>Assignment Title</label>
                  <input
                    required
                    className={inputClass}
                    placeholder="e.g. Machine Learning Project"
                    value={assignmentForm.title}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        title: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Select Course</label>
                  <select
                    required
                    disabled={Boolean(editingAssignmentId)}
                    className={inputClass}
                    value={assignmentForm.course_id}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        course_id: e.target.value,
                        group_ids: [],
                      })
                    }
                  >
                    <option value="">Choose a course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.course_code} - {course.course_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    required
                    rows="4"
                    className={inputClass}
                    placeholder="Describe the assignment requirements..."
                    value={assignmentForm.description}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Due Date</label>
                    <input
                      required
                      type="datetime-local"
                      className={inputClass}
                      value={assignmentForm.due_date}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          due_date: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Submission Type</label>
                    <select
                      disabled={Boolean(editingAssignmentId)}
                      className={inputClass}
                      value={assignmentForm.submission_type}
                      onChange={(e) =>
                        setAssignmentForm({
                          ...assignmentForm,
                          submission_type: e.target.value,
                          group_ids: [],
                          assign_to_all_groups: true,
                        })
                      }
                    >
                      <option value="individual">Individual</option>
                      <option value="group">Group</option>
                    </select>
                  </div>
                </div>

                {assignmentForm.submission_type === "group" && (
                  <fieldset className="rounded-xl border border-white/10 p-4">
                    <legend className="px-2 text-sm font-medium text-slate-200">
                      Eligible group recipients
                    </legend>
                    {editingAssignmentId ? (
                      <p className="text-sm text-slate-400">
                        Recipient targeting is preserved when editing so existing group acknowledgments remain valid.
                      </p>
                    ) : (
                      <>
                        <label className="flex items-center gap-3 text-sm text-slate-300">
                          <input
                            type="checkbox"
                            checked={assignmentForm.assign_to_all_groups}
                            onChange={(event) =>
                              setAssignmentForm({
                                ...assignmentForm,
                                assign_to_all_groups: event.target.checked,
                                group_ids: [],
                              })
                            }
                            className="h-4 w-4 accent-indigo-400"
                          />
                          Assign to all eligible groups in this course
                        </label>
                        {!assignmentForm.assign_to_all_groups && (
                          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                            {courses.find(
                              (course) =>
                                String(course.id) === assignmentForm.course_id
                            )?.eligible_groups?.length ? (
                              courses
                                .find(
                                  (course) =>
                                    String(course.id) === assignmentForm.course_id
                                )
                                .eligible_groups.map((group) => (
                                  <label
                                    key={group.id}
                                    className="flex items-center gap-3 text-sm text-slate-300"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={assignmentForm.group_ids.includes(
                                        group.id
                                      )}
                                      onChange={(event) =>
                                        setAssignmentForm((current) => ({
                                          ...current,
                                          group_ids: event.target.checked
                                            ? [...current.group_ids, group.id]
                                            : current.group_ids.filter(
                                                (groupId) => groupId !== group.id
                                              ),
                                        }))
                                      }
                                      className="h-4 w-4 accent-indigo-400"
                                    />
                                    <span>
                                      {group.group_name} · Leader: {group.leader_name}
                                    </span>
                                  </label>
                                ))
                            ) : (
                              <p className="text-sm text-slate-500">
                                This course has no groups with an enrolled leader.
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </fieldset>
                )}

                <div>
                  <label className={labelClass}>Assignment PDF / OneDrive Link</label>
                  <input
                    type="url"
                    required
                    className={inputClass}
                    placeholder="https://..."
                    value={assignmentForm.onedrive_link}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        onedrive_link: e.target.value,
                      })
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-400 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingAssignmentId
                      ? "Save Assignment"
                      : "Create Assignment"}
                </button>
              </form>
            )}
          </section>
        )}

        {loading ? (
          <div className="text-center py-16 text-slate-400">
            Loading your dashboard...
          </div>
        ) : !dashboard ? (
          <div className="glass-card p-8 text-center">
            <p className="font-semibold text-white">Dashboard data unavailable</p>
            <p className="mt-2 text-sm text-slate-400">
              Retry to load your courses and teaching statistics.
            </p>
            <button
              type="button"
              onClick={() => {
                setError("");
                setLoading(true);
                fetchDashboard();
              }}
              className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {view === "dashboard" && (
              <>
                <section>
                  <div className="mb-5">
                    <h3 className="text-lg font-bold">Teaching Overview</h3>
                    <p className="text-sm text-slate-400">
                      Teaching totals cover your courses and their assignments; legacy Admin-created assignments are monitored separately.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {stats.map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <div key={stat.label} className="glass-card p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm text-slate-400">{stat.label}</p>
                              <p className="mt-3 text-3xl font-bold">
                                <AnimatedNumber value={stat.value} />
                              </p>
                            </div>
                            <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400">
                              <Icon size={25} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-2">
                  {[
                    {
                      type: "individual",
                      title: "Individual Assignment Analytics",
                      assignments: individualAssignments,
                      href: "/professor-dashboard#individual-analytics",
                      completed: dashboard.statistics?.individualCompletedSubmissions,
                      pending: dashboard.statistics?.individualPendingSubmissions,
                    },
                    {
                      type: "group",
                      title: "Group Assignment Analytics",
                      assignments: groupAssignments,
                      href: "/professor-dashboard#group-analytics",
                      completed: dashboard.statistics?.groupCompletedSubmissions,
                      pending: dashboard.statistics?.groupPendingSubmissions,
                    },
                  ].map((analytics) => (
                    <Link
                      key={analytics.type}
                      to={analytics.href}
                      className="glass-card p-5 transition hover:border-indigo-400/30 hover:bg-white/[0.04] sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-white">{analytics.title}</h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {analytics.assignments.length} assignments · {analytics.completed ?? "—"} submitted · {analytics.pending ?? "—"} pending
                          </p>
                        </div>
                        <BarChart3 className="shrink-0 text-indigo-300" size={21} />
                      </div>
                      <span className="mt-4 inline-block text-xs font-semibold text-indigo-300">
                        Open separate analytics →
                      </span>
                    </Link>
                  ))}
                </section>

                <Link
                  to="/professor-assignments"
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/20"
                >
                  <ClipboardList size={17} />
                  Manage course assignments
                </Link>
              </>
            )}

            {view === "courses" && (
              <section>
                <div className="mb-5">
                  <h3 className="text-lg font-bold">My Courses</h3>
                  <p className="text-sm text-slate-400">Courses managed by you.</p>
                </div>
                {courses.length === 0 ? (
                  <div className="glass-card p-10 text-center">
                    <BookOpen size={42} className="mx-auto mb-4 text-slate-500" />
                    <h4 className="text-lg font-semibold">No courses created yet</h4>
                    <p className="mt-2 text-sm text-slate-400">Create your first course to get started.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {courses.map((course) => (
                      <article key={course.id} className="glass-card p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400"><BookOpen size={24} /></div>
                          <span className="rounded-full bg-blue-500/15 px-3 py-2 text-xs font-bold text-blue-300">{course.course_code}</span>
                        </div>
                        <h4 className="mt-4 text-lg font-bold">{course.course_name}</h4>
                        <p className="mt-2 min-h-10 text-sm text-slate-400">{course.description || "No course description provided."}</p>
                        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-sm">
                          <p className="text-slate-400"><Users size={16} className="mr-2 inline text-indigo-300" />{course.student_count} enrolled</p>
                          <p className="text-slate-400"><ClipboardList size={16} className="mr-2 inline text-indigo-300" />{course.assignment_count} assignments</p>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-400">
                          <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-cyan-200">
                            {course.individual_assignment_count} individual
                          </span>
                          <span className="rounded-full bg-violet-400/10 px-2.5 py-1 text-violet-200">
                            {course.group_assignment_count} group
                          </span>
                        </div>
                        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                          {[
                            {
                              label: "Individual",
                              submitted: course.individual_submitted_count,
                              pending: course.individual_pending_count,
                              progress: course.individual_progress_percentage,
                              color: "bg-cyan-400",
                            },
                            {
                              label: "Group",
                              submitted: course.group_submitted_count,
                              pending: course.group_pending_count,
                              progress: course.group_progress_percentage,
                              color: "bg-violet-400",
                            },
                          ].map((progress) => (
                            <div key={progress.label}>
                              <div className="flex justify-between gap-3 text-xs">
                                <span className="text-slate-300">
                                  {progress.label}: {progress.submitted} submitted · {progress.pending} pending
                                </span>
                                <span className="text-slate-400">
                                  {progress.progress == null ? "—" : `${progress.progress}%`}
                                </span>
                              </div>
                              {progress.progress != null && (
                                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                                  <div
                                    className={`h-full rounded-full ${progress.color}`}
                                    style={{ width: `${progress.progress}%` }}
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleEditCourse(course)}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/[0.06]"
                          >
                            <Pencil size={14} /> Edit course
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {view === "assignments" && (
              <section>
                <div className="mb-5">
                  <h3 className="text-lg font-bold">Course Assignments</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Track actual student submissions and eligible group acknowledgements for your courses.
                  </p>
                </div>
                <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  <label className="text-xs font-medium text-slate-400">
                    Course
                    <select
                      value={courseFilter}
                      onChange={(event) => setCourseFilter(event.target.value)}
                      className={`${inputClass} mt-2`}
                    >
                      <option value="all">All courses</option>
                      {courses.map((course) => (
                        <option key={course.id} value={String(course.id)}>
                          {course.course_code} · {course.course_name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-medium text-slate-400">
                    Assignment type
                    <select
                      value={assignmentTypeFilter}
                      onChange={(event) =>
                        setAssignmentTypeFilter(event.target.value)
                      }
                      className={`${inputClass} mt-2`}
                    >
                      <option value="all">Individual and group</option>
                      <option value="individual">Individual</option>
                      <option value="group">Group</option>
                    </select>
                  </label>
                  <label className="text-xs font-medium text-slate-400">
                    Submission status
                    <select
                      value={submissionFilter}
                      onChange={(event) => setSubmissionFilter(event.target.value)}
                      className={`${inputClass} mt-2`}
                    >
                      <option value="all">All statuses</option>
                      <option value="pending">Has pending work</option>
                      <option value="submitted">Has submissions</option>
                      <option value="complete">Fully submitted</option>
                    </select>
                  </label>
                </div>

                <div className="space-y-8">
                  <section className="space-y-4">
                    <div>
                      <h4 className="text-base font-semibold text-white">
                        Professor-Created Assignments
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        Editable assignments belonging to courses you teach.
                      </p>
                    </div>
                    {courses.length === 0 ? (
                      <div className="glass-card p-8 text-center">
                        <p className="text-sm text-slate-400">
                          Create a course before adding course assignments.
                        </p>
                        <Link
                          to="/professor-courses"
                          className="mt-4 inline-flex rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-400"
                        >
                          Go to Courses
                        </Link>
                      </div>
                    ) : filteredAssignments.length === 0 ? (
                      <div className="glass-card p-8 text-center">
                        <p className="font-semibold text-slate-200">
                          {allAssignments.length === 0
                            ? "No assignments created for this course yet"
                            : "No assignments match these filters"}
                        </p>
                        <p className="mt-2 text-sm text-slate-400">
                          {allAssignments.length === 0
                            ? "Use Create Assignment to add work to one of your courses."
                            : "Try changing the course or submission-status filter."}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredAssignments.map((assignment) => (
                          <article key={assignment.id} className="glass-card overflow-hidden p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h5 className="text-base font-semibold text-white">{assignment.title}</h5>
                                  <span className="rounded-full border border-indigo-300/20 bg-indigo-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase text-indigo-200">
                                    {assignment.submission_type}
                                  </span>
                                </div>
                                <p className="mt-2 text-sm text-cyan-200">
                                  {assignment.course_name} · {assignment.course_code}
                                </p>
                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">
                                  {assignment.description || "No description provided."}
                                </p>
                                <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                  <Clock3 size={14} /> Deadline: {formatDeadline(assignment.due_date)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditAssignment(assignment)}
                                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/[0.06]"
                              >
                                <Pencil size={14} /> Edit
                              </button>
                            </div>

                            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                              <div>
                                <div className="flex justify-between gap-3 text-xs">
                                  <span className="text-slate-300">
                                    {assignment.submitted_count} submitted · {assignment.pending_count} pending
                                  </span>
                                  <span className="text-slate-400">
                                    {assignment.progress_percentage == null
                                      ? "No eligible recipients"
                                      : `${assignment.progress_percentage}%`}
                                  </span>
                                </div>
                                {assignment.progress_percentage != null && (
                                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                                    <div
                                      className="h-full rounded-full bg-indigo-400"
                                      style={{ width: `${assignment.progress_percentage}%` }}
                                    />
                                  </div>
                                )}
                              </div>
                              <span className="text-xs text-slate-500">
                                {assignment.submission_type === "group" ? "Eligible groups" : "Enrolled students"}: {assignment.eligible_count}
                              </span>
                            </div>

                            <details className="mt-5 border-t border-white/10 pt-4">
                              <summary className="w-fit cursor-pointer text-xs font-medium text-indigo-300 hover:text-indigo-200">
                                {assignment.submission_type === "group" ? "View eligible groups" : "View enrolled students"} ({assignment.recipients?.length ?? 0})
                              </summary>
                              {assignment.recipients?.length ? (
                                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                                  {assignment.recipients.map((recipient) => (
                                    <li key={recipient.id} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs">
                                      <span className="min-w-0 text-slate-300">
                                        {assignment.submission_type === "group"
                                          ? <>{recipient.group_name} <span className="text-slate-500">· Leader: {recipient.leader_name}</span></>
                                          : <>{recipient.name}{recipient.student_id ? ` · ${recipient.student_id}` : ""}</>}
                                      </span>
                                      <span className={`shrink-0 ${recipient.submitted ? "text-emerald-300" : "text-amber-300"}`}>
                                        {recipient.submitted ? <><CheckCircle2 size={13} className="mr-1 inline" />Submitted</> : "Pending"}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-3 text-xs text-slate-500">No eligible recipients are currently enrolled.</p>
                              )}
                            </details>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-semibold text-white">
                          Admin-Created Assignments
                        </h4>
                        <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase text-amber-200">
                          Read-only
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Legacy platform assignments remain unchanged. Recipient counts and names below include only eligible groups connected to your course cohorts.
                      </p>
                    </div>
                    {dashboard?.legacyAssignments == null ? (
                      <div className="glass-card p-6 text-sm text-amber-200">
                        Legacy assignment monitoring data is unavailable.
                      </div>
                    ) : legacyAssignments.length === 0 ? (
                      <div className="glass-card p-6 text-sm text-slate-400">
                        No course-less Admin-created assignments are available for monitoring.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {legacyAssignments.map((assignment) => (
                          <article key={assignment.id} className="glass-card overflow-hidden p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h5 className="text-base font-semibold text-white">{assignment.title}</h5>
                                  <span className="rounded-full border border-violet-300/20 bg-violet-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase text-violet-200">
                                    {assignment.submission_type}
                                  </span>
                                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-semibold text-amber-200">
                                    Created by: Admin
                                  </span>
                                </div>
                                <p className="mt-2 text-sm text-slate-400">
                                  No course association
                                </p>
                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">
                                  {assignment.description || "No description provided."}
                                </p>
                                <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                  <Clock3 size={14} /> Deadline: {formatDeadline(assignment.due_date)}
                                </p>
                              </div>
                            </div>

                            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                              <div>
                                <div className="flex justify-between gap-3 text-xs">
                                  <span className="text-slate-300">
                                    {assignment.submitted_count} submitted · {assignment.pending_count} pending
                                  </span>
                                  <span className="text-slate-400">
                                    {assignment.progress_percentage == null
                                      ? "No eligible groups in your course cohorts"
                                      : `${assignment.progress_percentage}%`}
                                  </span>
                                </div>
                                {assignment.progress_percentage != null && (
                                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                                    <div
                                      className="h-full rounded-full bg-amber-300"
                                      style={{ width: `${assignment.progress_percentage}%` }}
                                    />
                                  </div>
                                )}
                              </div>
                              <span className="text-xs text-slate-500">
                                Eligible groups in your course cohorts: {assignment.eligible_count}
                              </span>
                            </div>

                            <details className="mt-5 border-t border-white/10 pt-4">
                              <summary className="w-fit cursor-pointer text-xs font-medium text-indigo-300 hover:text-indigo-200">
                                View eligible groups ({assignment.recipients?.length ?? 0})
                              </summary>
                              {assignment.recipients?.length ? (
                                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                                  {assignment.recipients.map((recipient) => (
                                    <li key={recipient.id} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs">
                                      <span className="min-w-0 text-slate-300">
                                        {recipient.group_name}
                                        <span className="text-slate-500"> · Leader: {recipient.leader_name}</span>
                                      </span>
                                      <span className={`shrink-0 ${recipient.submitted ? "text-emerald-300" : "text-amber-300"}`}>
                                        {recipient.submitted ? "Submitted" : "Pending"}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="mt-3 text-xs text-slate-500">
                                  This assignment has no eligible groups in your course cohorts.
                                </p>
                              )}
                            </details>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              </section>
            )}

            {view === "individual-analytics" && (
              <ProfessorSubmissionAnalytics
                type="individual"
                assignments={individualAssignments}
              />
            )}

            {view === "group-analytics" && (
              <ProfessorSubmissionAnalytics
                type="group"
                assignments={groupAssignments}
              />
            )}
          </>
        )}

        <footer className="border-t border-white/10 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} JoinEazy Campus · Professor Workspace
        </footer>
      </main>
    </DashboardShell>
  );
}

export default ProfessorDashboard;

