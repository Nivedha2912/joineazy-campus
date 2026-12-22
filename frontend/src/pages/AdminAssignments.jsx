
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, BookOpen, CalendarDays, Users, Link2,
  Plus, Pencil, Save, X, ExternalLink, RefreshCw,
  GraduationCap, ClipboardList, CheckCircle2,
  Layers, Sparkles, Clock, FileText
} from "lucide-react";
import api from "../services/api";

const initialForm = {
  title: "",
  description: "",
  due_date: "",
  onedrive_link: "",
  assigned_to_all: true,
  group_ids: [],
};

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-[#0b1224]/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10";

function AdminAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      setError("");
      const [assignmentResponse, groupResponse] = await Promise.all([
        api.get("/assignments"),
        api.get("/groups"),
      ]);

      setAssignments(assignmentResponse.data.assignments || []);
      setGroups(groupResponse.data.groups || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load assignments and groups."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleGroupSelection = (groupId) => {
    setFormData((previous) => {
      const selected = previous.group_ids.some(
        (id) => String(id) === String(groupId)
      );

      return {
        ...previous,
        group_ids: selected
          ? previous.group_ids.filter(
              (id) => String(id) !== String(groupId)
            )
          : [...previous.group_ids, groupId],
      };
    });
  };

  const resetForm = () => {
    setFormData({ ...initialForm });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.assigned_to_all && formData.group_ids.length === 0) {
      setError("Select at least one group.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...formData,
        due_date: new Date(formData.due_date).toISOString(),
        group_ids: formData.assigned_to_all ? [] : formData.group_ids,
      };

      if (editingId) {
        await api.put(`/assignments/${editingId}`, payload);
        setSuccess("Assignment updated successfully.");
      } else {
        await api.post("/assignments", payload);
        setSuccess("Assignment created successfully.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save assignment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (assignment) => {
    setError("");
    setSuccess("");

    const localDate = new Date(assignment.due_date);
    const timezoneOffset = localDate.getTimezoneOffset() * 60000;
    const formattedDate = new Date(
      localDate.getTime() - timezoneOffset
    ).toISOString().slice(0, 16);

    setFormData({
      title: assignment.title,
      description: assignment.description || "",
      due_date: formattedDate,
      onedrive_link: assignment.onedrive_link,
      assigned_to_all: assignment.assigned_to_all,
      group_ids: assignment.group_ids || [],
    });

    setEditingId(assignment.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d1b] text-white">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-4 animate-spin text-cyan-400"
            size={34}
          />
          <p className="text-sm text-slate-400">
            Loading assignment workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080d1b] text-white">
      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-violet-600/10 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.07] bg-[#0b1222]/90 backdrop-blur-2xl lg:flex">
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-6 py-7">
          <div className="rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 p-2.5 shadow-lg shadow-cyan-500/20">
            <GraduationCap size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">JoinEazy</h1>
            <p className="text-[11px] tracking-wide text-slate-500">
              CAMPUS MANAGEMENT
            </p>
          </div>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Workspace
          </p>

          <Link
            to="/admin-dashboard"
            className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            <ArrowLeft size={18} />
            Dashboard
          </Link>

          <div className="flex items-center gap-3 rounded-xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/15 to-blue-500/10 px-4 py-3 text-sm font-semibold text-cyan-300 shadow-lg shadow-cyan-950/20">
            <ClipboardList size={18} />
            Assignments
          </div>
        </div>

        <div className="mt-auto border-t border-white/[0.07] p-5">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
            <div className="mb-2 flex items-center gap-2 text-cyan-300">
              <Sparkles size={15} />
              <span className="text-xs font-semibold">Admin workspace</span>
            </div>
            <p className="text-xs leading-5 text-slate-500">
              Manage academic tasks, deadlines and group distribution.
            </p>
          </div>
          <p className="mt-4 text-center text-[10px] tracking-widest text-slate-600">
            JOINEAZY CAMPUS
          </p>
        </div>
      </aside>

      {/* Main area */}
      <div className="relative z-10 lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.07] bg-[#080d1b]/80 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
              Administration / Workspace
            </p>
            <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
              Assignment Management
            </h2>
          </div>

          <Link
            to="/admin-dashboard"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300 sm:px-4 sm:text-sm"
          >
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </Link>
        </header>

        <main className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
          {/* Hero */}
          <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#111d35] via-[#142344] to-[#17204a] p-7 shadow-2xl shadow-black/20 sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] text-cyan-300">
                  <Sparkles size={13} />
                  ADMIN WORKSPACE
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Manage Assignments
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                  Create academic tasks, set deadlines and distribute
                  assignments to all students or selected project groups.
                </p>
              </div>

              <div className="hidden rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-xl backdrop-blur-xl sm:block">
                <BookOpen size={48} className="text-cyan-300" />
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/30">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Total Assignments</p>
                <div className="rounded-xl bg-cyan-400/10 p-2.5 text-cyan-300">
                  <BookOpen size={20} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-bold text-white">
                {assignments.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Academic tasks created
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-violet-400/30">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Available Groups</p>
                <div className="rounded-xl bg-violet-400/10 p-2.5 text-violet-300">
                  <Users size={20} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-bold text-white">
                {groups.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Project teams available
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-emerald-400/30">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Assignment Mode</p>
                <div className="rounded-xl bg-emerald-400/10 p-2.5 text-emerald-300">
                  <Layers size={20} />
                </div>
              </div>
              <p className="mt-4 text-2xl font-bold text-white">
                Group / All
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Flexible distribution
              </p>
            </div>
          </section>

          {/* Alerts */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              <X size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          {/* Create / Edit form */}
          <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#101a2d]/80 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-300">
                    {editingId ? <Pencil size={18} /> : <Plus size={18} />}
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    {editingId ? "Edit Assignment" : "Create New Assignment"}
                  </h3>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Enter the assignment information and distribution settings.
                </p>
              </div>
              {editingId && (
                <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] font-bold text-amber-300">
                  EDITING
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-7">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-slate-300">
                    Assignment Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g. AI and Machine Learning Project"
                    className={inputStyle}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <FileText size={15} className="text-cyan-400" />
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Describe the task, requirements and expected outcome..."
                    className={`${inputStyle} resize-y`}
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <CalendarDays size={15} className="text-cyan-400" />
                    Due Date
                  </label>
                  <input
                    type="datetime-local"
                    name="due_date"
                    value={formData.due_date}
                    onChange={handleChange}
                    required
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Link2 size={15} className="text-cyan-400" />
                    OneDrive Link
                  </label>
                  <input
                    type="url"
                    name="onedrive_link"
                    value={formData.onedrive_link}
                    onChange={handleChange}
                    required
                    placeholder="https://..."
                    className={inputStyle}
                  />
                </div>
              </div>

              {/* Distribution */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0b1224]/70 p-5">
                <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
                  <Users size={18} className="text-cyan-300" />
                  Assignment Distribution
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      formData.assigned_to_all
                        ? "border-cyan-400/40 bg-cyan-400/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={formData.assigned_to_all}
                      onChange={() =>
                        setFormData((previous) => ({
                          ...previous,
                          assigned_to_all: true,
                          group_ids: [],
                        }))
                      }
                      className="h-4 w-4 accent-cyan-400"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        All Students
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Distribute to everyone
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      !formData.assigned_to_all
                        ? "border-violet-400/40 bg-violet-400/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={!formData.assigned_to_all}
                      onChange={() =>
                        setFormData((previous) => ({
                          ...previous,
                          assigned_to_all: false,
                        }))
                      }
                      className="h-4 w-4 accent-violet-400"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Specific Groups
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Choose project teams
                      </p>
                    </div>
                  </label>
                </div>

                {!formData.assigned_to_all && (
                  <div className="mt-5 border-t border-white/[0.07] pt-5">
                    <h5 className="mb-3 text-xs font-semibold text-slate-300">
                      Select Groups
                    </h5>

                    {groups.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No groups available.
                      </p>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {groups.map((group) => (
                          <label
                            key={group.id}
                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.04]"
                          >
                            <input
                              type="checkbox"
                              checked={formData.group_ids.some(
                                (id) => String(id) === String(group.id)
                              )}
                              onChange={() => handleGroupSelection(group.id)}
                              className="h-4 w-4 accent-cyan-400"
                            />
                            <div>
                              <p className="text-sm font-semibold text-white">
                                {group.group_name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {group.member_count} members
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Form buttons */}
              <div className="flex flex-wrap gap-3 border-t border-white/[0.07] pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Assignment"
                      : "Create Assignment"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
                  >
                    <X size={17} />
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Existing assignments */}
          <section>
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-white">
                    Existing Assignments
                  </h3>
                  <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-bold text-cyan-300">
                    {assignments.length}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  View, edit and access previously created assignments.
                </p>
              </div>

              <button
                onClick={loadData}
                className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/30 hover:text-cyan-300"
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {assignments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center">
                <BookOpen
                  className="mx-auto mb-3 text-slate-500"
                  size={35}
                />
                <p className="font-semibold text-slate-300">
                  No assignments created yet.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Create your first assignment using the form above.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {assignments.map((assignment) => (
                  <article
                    key={assignment.id}
                    className="group rounded-2xl border border-white/[0.08] bg-[#101a2d]/80 p-6 shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:shadow-cyan-950/20"
                  >
                    <div className="mb-5 flex items-start justify-between gap-3">
                      <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/10 p-3 text-cyan-300">
                        <BookOpen size={22} />
                      </div>
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                        Active
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-white transition group-hover:text-cyan-200">
                      {assignment.title}
                    </h4>

                    <p className="mt-2 min-h-10 text-sm leading-6 text-slate-400">
                      {assignment.description ||
                        "No description provided."}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-4">
                      <div className="flex items-start gap-3 text-xs text-slate-400">
                        <Clock
                          size={16}
                          className="mt-0.5 shrink-0 text-cyan-400"
                        />
                        <span>
                          Due:{" "}
                          {new Date(assignment.due_date).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-start gap-3 text-xs text-slate-400">
                        <Users
                          size={16}
                          className="mt-0.5 shrink-0 text-violet-400"
                        />
                        <span>
                          {assignment.assigned_to_all
                            ? "Assigned to all students"
                            : `Group IDs: ${(assignment.group_ids || []).join(", ")}`}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={assignment.onedrive_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-3 py-3 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-400/20"
                      >
                        <ExternalLink size={15} />
                        Open OneDrive
                      </a>

                      <button
                        onClick={() => handleEdit(assignment)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-3 text-xs font-semibold text-slate-200 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-violet-300"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="border-t border-white/[0.07] py-5 text-center text-[10px] tracking-wide text-slate-600">
            JOINEAZY CAMPUS · ADMINISTRATION WORKSPACE
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AdminAssignments;
