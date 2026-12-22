
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  ArrowRight,
  BookOpen,
  Users,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", formData);
      const { token, user } = response.data;

      login(user, token);

      if (user.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    height: "52px",
    padding: "12px 48px",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px",
    backgroundColor: "#0f172a",
    color: "#ffffff",
    WebkitTextFillColor: "#ffffff",
    caretColor: "#ffffff",
    fontSize: "14px",
    fontFamily: "Inter, sans-serif",
    outline: "none",
    opacity: 1,
    colorScheme: "dark",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "9px",
    color: "#cbd5e1",
    fontSize: "14px",
    fontWeight: 500,
  };

  const iconStyle = {
    position: "absolute",
    left: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#64748b",
    pointerEvents: "none",
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b18] text-white lg:grid lg:grid-cols-2">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

      {/* Left branding section */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-white/5 bg-gradient-to-br from-[#0c1429] via-[#0b1122] to-[#080d1c] p-12 lg:flex">
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px]" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-2xl border border-indigo-400/30 bg-indigo-500/20 p-3 text-indigo-300 shadow-lg shadow-indigo-500/10">
            <GraduationCap size={28} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              JoinEazy <span className="text-indigo-400">Campus</span>
            </h1>
            <p className="text-xs text-slate-400">
              Academic Management Platform
            </p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold tracking-widest text-indigo-300">
            YOUR CAMPUS. ONE PLATFORM.
          </span>

          <h2 className="mt-8 text-5xl font-bold leading-tight tracking-tight">
            Learn together.
            <span className="block bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Build together.
            </span>
            Achieve together.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Manage student groups, access assignments and track academic
            progress in one organised workspace.
          </p>

          <div className="mt-12 space-y-5">
            {[
              {
                icon: <Users size={21} />,
                title: "Collaborate with groups",
                description: "Work together on projects",
              },
              {
                icon: <BookOpen size={21} />,
                title: "Manage assignments",
                description: "Keep tasks and deadlines organised",
              },
              {
                icon: <ShieldCheck size={21} />,
                title: "Secure access",
                description: "Separate student and admin accounts",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.03] p-4 transition duration-300 hover:border-indigo-400/30 hover:bg-white/[0.06]"
              >
                <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3 text-indigo-300">
                  {feature.icon}
                </div>
                <div>
                  <p className="font-semibold text-slate-100">
                    {feature.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-slate-600">
          © JoinEazy Campus Management System
        </p>
      </section>

      {/* Right login section */}
      <section className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/15 text-indigo-300 shadow-lg shadow-indigo-500/10 lg:hidden">
              <GraduationCap size={30} />
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Welcome Back
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
              Sign in to your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Enter your credentials to continue to your campus workspace.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-9"
          >
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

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
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#818cf8";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255,255,255,0.12)";
                  }}
                />
              </div>
            </div>

            {/* Password visibility toggle */}
            <div>
              <label style={labelStyle}>Password</label>
              <div className="relative">
                <Lock size={19} style={iconStyle} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  style={inputStyle}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#818cf8";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(255,255,255,0.12)";
                  }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? (
                    <Eye size={19} />
                  ) : (
                    <EyeOff size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 font-semibold text-white shadow-lg shadow-indigo-900/30 transition duration-300 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500">NEW TO JOINEAZY?</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <p className="text-center text-sm text-slate-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-indigo-400 transition hover:text-cyan-300"
              >
                Create an account
              </Link>
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            Secure campus access · JoinEazy Campus
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
