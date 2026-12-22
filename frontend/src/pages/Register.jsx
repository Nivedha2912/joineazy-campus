
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  User,
  Mail,
  Lock,
  Hash,
  ArrowRight,
  Users,
  BookOpen,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    student_id: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please check again.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registrationData } = formData;

      await api.post("/auth/register", registrationData);

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    height: "52px",
    padding: "12px 48px",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "12px",
    backgroundColor: "#0f172a",
    color: "#ffffff",
    WebkitTextFillColor: "#ffffff",
    caretColor: "#ffffff",
    fontSize: "14px",
    fontFamily: "Inter, sans-serif",
    opacity: 1,
    outline: "none",
    boxShadow: "none",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "8px",
    color: "#cbd5e1",
    fontSize: "14px",
    fontWeight: 500,
  };

  const iconStyle = {
    position: "absolute",
    left: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#94a3b8",
    pointerEvents: "none",
  };

  const passwordToggleStyle = {
    position: "absolute",
    right: "15px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#94a3b8",
    cursor: "pointer",
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b18] text-white lg:grid lg:grid-cols-2">

      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

      {/* Left panel */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-white/5 bg-gradient-to-br from-[#0c1429] via-[#0b1122] to-[#080d1c] p-12 lg:flex">

        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px]" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-2xl border border-indigo-400/30 bg-indigo-500/20 p-3 text-indigo-300">
            <GraduationCap size={28} />
          </div>
          <div>
            <h1 className="text-xl font-bold">
              JoinEazy <span className="text-indigo-400">Campus</span>
            </h1>
            <p className="text-xs text-slate-400">
              Academic Management Platform
            </p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold tracking-widest text-indigo-300">
            START YOUR CAMPUS JOURNEY
          </span>

          <h2 className="mt-8 text-5xl font-bold leading-tight">
            Create your account.
            <span className="block bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Join your team.
            </span>
            Get things done.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Join your campus workspace to collaborate with classmates,
            access assignments and follow your project progress.
          </p>

          <div className="mt-12 space-y-5">
            {[
              {
                icon: Users,
                title: "Connect with classmates",
                description: "Build and manage project groups",
              },
              {
                icon: BookOpen,
                title: "Access your assignments",
                description: "Keep academic work organised",
              },
              {
                icon: ShieldCheck,
                title: "Student account access",
                description: "Your own campus workspace",
              },
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.03] p-4 transition duration-300 hover:border-indigo-400/30 hover:bg-white/[0.06]"
                >
                  <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3 text-indigo-300">
                    <Icon size={21} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative text-xs text-slate-600">
          © JoinEazy Campus Management System
        </p>
      </section>

      {/* Registration form */}
      <section className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">

          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/15 text-indigo-300 lg:hidden">
              <GraduationCap size={30} />
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Get Started
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              Create your account
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Enter your student details to get started.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-9"
          >
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                <AlertCircle size={18} className="shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                <CheckCircle2 size={18} className="shrink-0" />
                {success}
              </div>
            )}

            {/* Full name */}
            <div>
              <label style={labelStyle}>Full Name</label>
              <div className="relative">
                <User size={19} style={iconStyle} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label style={labelStyle}>Email Address</label>
              <div className="relative">
                <Mail size={19} style={iconStyle} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Student ID */}
            <div>
              <label style={labelStyle}>Student ID</label>
              <div className="relative">
                <Hash size={19} style={iconStyle} />
                <input
                  type="text"
                  name="student_id"
                  value={formData.student_id}
                  onChange={handleChange}
                  placeholder="Enter your student ID"
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={labelStyle}>Password</label>
              <div className="relative">
                <Lock size={19} style={iconStyle} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                  autoComplete="new-password"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={passwordToggleStyle}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label style={labelStyle}>Confirm Password</label>
              <div className="relative">
                <Lock size={19} style={iconStyle} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  required
                  autoComplete="new-password"
                  style={{
                    ...inputStyle,
                    borderColor:
                      formData.confirmPassword &&
                      formData.password !== formData.confirmPassword
                        ? "rgba(248,113,113,0.7)"
                        : "rgba(255,255,255,0.15)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={passwordToggleStyle}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {formData.confirmPassword && (
                <p
                  className={`mt-2 text-xs ${
                    formData.password === formData.confirmPassword
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {formData.password === formData.confirmPassword
                    ? "Passwords match."
                    : "Passwords do not match."}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 font-semibold text-white shadow-lg shadow-indigo-900/30 transition duration-300 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>

            <p className="text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-indigo-400 hover:text-cyan-300"
              >
                Sign In
              </Link>
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Student Registration · JoinEazy Campus
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;
