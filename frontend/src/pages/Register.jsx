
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
      const registrationData = { ...formData };
      delete registrationData.confirmPassword;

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

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080d1b] px-4 py-10 text-white sm:px-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[140px]" />
        <div className="absolute -right-40 top-1/4 h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute -bottom-48 left-1/3 h-[450px] w-[450px] rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:55px_55px]" />
      </div>

      {/* Left panel */}
      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/10 bg-[#10182b]/70 shadow-2xl shadow-black/40 backdrop-blur-2xl lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-[#302b78] to-[#171c48] p-10 lg:flex xl:p-14">

        <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-violet-300/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white shadow-lg backdrop-blur-xl">
            <GraduationCap size={27} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              JoinEazy
            </h1>
            <p className="text-[10px] font-semibold tracking-[0.28em] text-indigo-200">
              CAMPUS
            </p>
          </div>
        </div>

        <div className="relative z-10 my-12 max-w-lg">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-indigo-100">
            START YOUR CAMPUS JOURNEY
          </span>

          <h2 className="mt-8 text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Create your account.
            <span className="block text-indigo-200">
              Join your team.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Join your campus workspace to collaborate with classmates,
            access assignments and follow your project progress.
          </p>

          <div className="mt-10 space-y-5">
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
                  className="flex items-center gap-4"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-indigo-200">
                    <Icon size={21} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-indigo-100/60">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 border-t border-white/15 pt-6 text-xs text-indigo-100/60">
          © JoinEazy Campus Management System
        </p>
      </section>

      {/* Registration form */}
      <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">
        <div className="w-full max-w-md">

          <div className="mb-8">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/25">
                <GraduationCap size={26} />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white">JoinEazy</h1>
                <p className="text-[10px] font-semibold tracking-[0.25em] text-indigo-300">
                  CAMPUS
                </p>
              </div>
            </div>

            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
              <User size={23} />
            </div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
              GET STARTED
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Create your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Enter your student details to get started.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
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
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-300">Full Name</label>
              <div className="group relative">
                <User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-300">Email address</label>
              <div className="group relative">
                <Mail size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            {/* Student ID */}
            <div>
              <label htmlFor="student_id" className="mb-2 block text-sm font-semibold text-slate-300">Student ID</label>
              <div className="group relative">
                <Hash size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  id="student_id"
                  type="text"
                  name="student_id"
                  value={formData.student_id}
                  onChange={handleChange}
                  placeholder="Enter your student ID"
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-300">Password</label>
              <div className="group relative">
                <Lock size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.045] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-4 focus:ring-indigo-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-indigo-300"
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-slate-300">Confirm Password</label>
              <div className="group relative">
                <Lock size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  required
                  autoComplete="new-password"
                  className={`w-full rounded-xl border bg-white/[0.045] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:ring-4 ${
                    formData.confirmPassword &&
                    formData.password !== formData.confirmPassword
                      ? "border-rose-400/70 focus:border-rose-400 focus:ring-rose-500/10"
                      : "border-white/10 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-indigo-500/10"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-indigo-300"
                >
                  {showConfirmPassword ? <Eye size={18} /> : <EyeOff size={18} />}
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
              className="group mt-3 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-900/30 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-900/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
            </button>

            <p className="text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-indigo-300 transition hover:text-white"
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
    </div>
  );
}

export default Register;
