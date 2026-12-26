
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StudentShell from "../components/StudentShell";
import {
  Users,
  UserPlus,
  ShieldCheck,
  Mail,
  Hash,
  UsersRound,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Loader2,
  Crown,
  ArrowUpRight,
  User,
  Users2,
  Pencil,
  Trash2,
  X,
  Save,
  AlertTriangle,
} from "lucide-react";

function Groups() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [groupName, setGroupName] = useState("");
  const [identifier, setIdentifier] = useState("");

  const [editingName, setEditingName] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadGroup = async () => {
    try {
      setError("");

      const dashboardResponse = await api.get("/dashboard/student");
      const groupInfo = dashboardResponse.data.group;

      if (!groupInfo) {
        setGroup(null);
        return;
      }

      const groupResponse = await api.get(
        `/groups/${groupInfo.group_id}`
      );

      setGroup(groupResponse.data.group);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load group information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroup();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setCreating(true);

    try {
      await api.post("/groups", {
        group_name: groupName,
      });

      setGroupName("");
      setSuccess("Your group was created successfully!");

      await loadGroup();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create group."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!group) return;

    setError("");
    setSuccess("");
    setAdding(true);

    try {
      await api.post(`/groups/${group.id}/members`, {
        identifier,
      });

      setIdentifier("");
      setSuccess("Student added to your group successfully!");

      await loadGroup();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to add student."
      );
    } finally {
      setAdding(false);
    }
  };

  const handleRenameGroup = async (e) => {
    e.preventDefault();

    if (!group || !newGroupName.trim()) {
      setError("Please enter a valid group name.");
      return;
    }

    setError("");
    setSuccess("");
    setRenaming(true);

    try {
      await api.patch(`/groups/${group.id}`, {
        group_name: newGroupName.trim(),
      });

      setEditingName(false);
      setSuccess("Group name updated successfully!");

      await loadGroup();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to rename group."
      );
    } finally {
      setRenaming(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!group) return;

    setError("");
    setSuccess("");
    setDeleting(true);

    try {
      await api.delete(`/groups/${group.id}`);

      setShowDeleteConfirm(false);

      navigate("/student-dashboard", {
        replace: true,
        state: {
          message: "Your group was deleted successfully.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete group."
      );

      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  const startEditing = () => {
    setNewGroupName(group.group_name);
    setEditingName(true);
    setError("");
    setSuccess("");
  };

  const cancelEditing = () => {
    setEditingName(false);
    setNewGroupName("");
  };

  const isCreator =
    String(group?.created_by) === String(user?.id);

  if (loading) {
    return (
      <StudentShell pageTitle="My Groups">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="text-center">
            <Loader2
              className="mx-auto animate-spin text-indigo-400"
              size={34}
            />
            <p className="mt-4 text-sm text-slate-400">
              Loading your group...
            </p>
          </div>
        </div>
      </StudentShell>
    );
  }

  return (
    <StudentShell pageTitle="My Groups">
      <div className="mx-auto max-w-6xl space-y-7">

            {/* Hero */}
            <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#182742] to-[#151b33] p-6 sm:p-8">

              <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border border-white/[0.06]" />
              <div className="absolute -right-2 -top-8 h-48 w-48 rounded-full border border-white/[0.06]" />

              <div className="absolute -bottom-20 -right-8 text-white/[0.04]">
                <UsersRound size={230} />
              </div>

              <div className="relative z-10 max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-indigo-200">
                  <Sparkles size={14} />
                  TEAM COLLABORATION
                </div>

                <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  Your Group
                  <span className="block bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
                    Workspace
                  </span>
                </h1>

                <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
                  Build your team, connect with classmates and
                  collaborate on academic assignments in one place.
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck size={16} className="text-indigo-300" />
                  Your collaborative campus space
                </div>
              </div>
            </section>

            {/* Notifications */}
            {error && (
              <div className="flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                {success}
              </div>
            )}

            {/* No group */}
            {!group ? (
              <section className="rounded-3xl border border-white/[0.09] bg-white/[0.035] p-7 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-10">

                <div className="mx-auto max-w-lg text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300 shadow-lg shadow-indigo-950/30">
                    <UsersRound size={36} />
                  </div>

                  <h2 className="mt-6 text-2xl font-bold tracking-tight">
                    Create Your First Group
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    You haven't joined a group yet. Create your own
                    team and start collaborating with registered students.
                  </p>
                </div>

                <form
                  onSubmit={handleCreateGroup}
                  className="mx-auto mt-9 max-w-lg space-y-4"
                >
                  <label className="block text-sm font-semibold text-slate-300">
                    Group Name
                  </label>

                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="e.g. AI Project Team"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#0b1120]/80 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <button
                    type="submit"
                    disabled={creating}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:shadow-indigo-600/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creating ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : (
                      <Plus size={19} />
                    )}
                    {creating ? "Creating Group..." : "Create Group"}
                  </button>
                </form>
              </section>
            ) : (
              <>
                {/* Group overview */}
                <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.035] shadow-xl shadow-black/10 backdrop-blur-xl">

                  <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500" />

                  <div className="flex flex-col justify-between gap-7 p-6 sm:p-8 lg:flex-row lg:items-center">

                    <div className="flex min-w-0 items-center gap-5">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                        <UsersRound size={32} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">
                          YOUR TEAM
                        </p>

                        {!editingName ? (
                          <>
                            <h2 className="mt-2 break-words text-2xl font-bold tracking-tight">
                              {group.group_name}
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                              Group ID: #{group.id}
                            </p>
                          </>
                        ) : (
                          <form
                            onSubmit={handleRenameGroup}
                            className="mt-3 flex flex-col gap-2 sm:flex-row"
                          >
                            <input
                              type="text"
                              value={newGroupName}
                              onChange={(e) =>
                                setNewGroupName(e.target.value)
                              }
                              maxLength={100}
                              required
                              autoFocus
                              placeholder="Enter new group name"
                              className="min-w-0 flex-1 rounded-xl border border-indigo-400/30 bg-[#0b1120] px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
                            />

                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={renaming || !newGroupName.trim()}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                              >
                                {renaming ? (
                                  <Loader2 size={16} className="animate-spin" />
                                ) : (
                                  <Save size={16} />
                                )}
                                Save
                              </button>

                              <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={renaming}
                                className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-slate-300 transition hover:bg-white/10"
                                aria-label="Cancel rename"
                              >
                                <X size={18} />
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
                        <CheckCircle2 size={17} />
                        Active Group
                      </div>

                      <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-300">
                        <Users size={17} />
                        {group.members?.length || 0} Members
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] bg-white/[0.02] px-6 py-5 sm:px-8">
                    <ShieldCheck size={18} className="text-indigo-300" />

                    <p className="text-sm text-slate-400">
                      {isCreator
                        ? "You created this group and are its leader."
                        : "You are a member of this group."}
                    </p>

                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-wider ${
                        isCreator
                          ? "border-amber-300/25 bg-amber-300/10 text-amber-200"
                          : "border-sky-300/20 bg-sky-300/10 text-sky-200"
                      }`}
                    >
                      {isCreator ? "LEADER" : "MEMBER"}
                    </span>
                  </div>

                  {/* Creator controls */}
                  {isCreator && (
                    <div className="flex flex-col gap-3 border-t border-white/[0.07] bg-white/[0.02] p-5 sm:flex-row sm:justify-end sm:px-8">
                      <button
                        type="button"
                        onClick={startEditing}
                        disabled={editingName || deleting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-5 py-3 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/20 disabled:opacity-50"
                      >
                        <Pencil size={17} />
                        Rename Group
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        disabled={deleting || editingName}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                        Delete Group
                      </button>
                    </div>
                  )}
                </section>

                {/* Members */}
                <section>
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
                        COLLABORATION
                      </p>

                      <h2 className="mt-2 text-2xl font-bold tracking-tight">
                        Team Members
                      </h2>

                      <p className="mt-2 text-sm text-slate-400">
                        Meet the students working together in your group.
                      </p>
                    </div>

                    <span className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300">
                      {group.members?.length || 0} Total Members
                    </span>
                  </div>

                  {group.members?.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {group.members.map((member) => {
                        const creator =
                          String(member.id) === String(group.created_by);

                        return (
                          <div
                            key={member.id}
                            className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:bg-indigo-500/[0.06] hover:shadow-xl hover:shadow-indigo-950/20"
                          >
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-xl font-bold text-indigo-200 transition group-hover:scale-105">
                              {member.name?.charAt(0)?.toUpperCase() || "S"}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate font-bold text-white">
                                  {member.name}
                                </h3>

                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-bold tracking-wider ${
                                    creator
                                      ? "border-amber-400/20 bg-amber-400/10 text-amber-300"
                                      : "border-sky-400/20 bg-sky-400/10 text-sky-200"
                                  }`}
                                >
                                  {creator && <Crown size={10} />}
                                  {creator ? "LEADER" : "MEMBER"}
                                </span>
                              </div>

                              <p className="mt-2 flex items-center gap-2 truncate text-xs text-slate-400">
                                <Mail size={13} className="shrink-0 text-indigo-300" />
                                <span className="truncate">{member.email}</span>
                              </p>

                              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                <Hash size={13} className="text-slate-500" />
                                {member.student_id || "ID unavailable"}
                              </p>
                            </div>

                            <ArrowUpRight
                              size={17}
                              className="shrink-0 text-slate-600 transition group-hover:text-indigo-300"
                            />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-10 text-center">
                      <Users2 size={35} className="mx-auto text-slate-600" />
                      <p className="mt-4 text-sm text-slate-400">
                        No group members found.
                      </p>
                    </div>
                  )}
                </section>

                {/* Add member */}
                {isCreator && (
                  <section className="rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/[0.08] to-violet-500/[0.04] p-6 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-8">

                    <div className="flex items-start gap-4">
                      <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-3.5 text-indigo-300">
                        <UserPlus size={25} />
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                          GROW YOUR TEAM
                        </p>

                        <h2 className="mt-2 text-xl font-bold">
                          Invite a Team Member
                        </h2>

                        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                          Add an existing registered student using their
                          email address or student ID.
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleAddMember}
                      className="mt-7 flex flex-col gap-3 sm:flex-row"
                    >
                      <div className="relative min-w-0 flex-1">
                        <User
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />

                        <input
                          type="text"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="Enter email or student ID"
                          required
                          className="w-full rounded-xl border border-white/10 bg-[#0b1120]/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={adding}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:shadow-indigo-600/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {adding ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <UserPlus size={18} />
                        )}
                        {adding ? "Adding..." : "Add Member"}
                      </button>
                    </form>

                    <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                      <ShieldCheck size={14} className="text-indigo-300" />
                      Only registered student accounts can be added.
                    </p>
                  </section>
                )}
              </>
            )}

            {/* Delete confirmation dialog */}
            {showDeleteConfirm && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-group-title"
              >
                <div className="w-full max-w-md rounded-3xl border border-red-400/20 bg-[#111827] p-7 shadow-2xl shadow-black/50">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400">
                    <AlertTriangle size={30} />
                  </div>

                  <h2
                    id="delete-group-title"
                    className="mt-5 text-center text-xl font-bold"
                  >
                    Delete This Group?
                  </h2>

                  <p className="mt-3 text-center text-sm leading-7 text-slate-400">
                    Are you sure you want to permanently delete{" "}
                    <span className="font-semibold text-white">
                      {group?.group_name}
                    </span>
                    ?
                  </p>

                  <div className="mt-5 rounded-xl border border-red-400/20 bg-red-500/[0.07] p-4">
                    <p className="text-xs font-semibold text-red-300">
                      Warning: This action cannot be undone.
                    </p>

                    <p className="mt-2 text-xs leading-6 text-slate-400">
                      All group membership records, assignment links,
                      and submission records belonging to this group
                      will also be permanently deleted. Student accounts
                      and assignments will remain.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={deleting}
                      className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteGroup}
                      disabled={deleting}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deleting ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                      {deleting ? "Deleting..." : "Yes, Delete Group"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <footer className="border-t border-white/[0.07] py-7 text-center">
              <p className="text-xs text-slate-500">
                © {new Date().getFullYear()} JoinEazy Campus.
                Built for better campus collaboration.
              </p>
            </footer>
      </div>
    </StudentShell>
  );
}

export default Groups;
