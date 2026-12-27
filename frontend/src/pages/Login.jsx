
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Users,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user || !user.role) {
        setError("Invalid server response. Please try again.");
        return;
      }

      login(user, token);

      if (user.role === "admin") {
        navigate("/admin-dashboard");
      } else if (user.role === "professor") {
        navigate("/professor-dashboard");
      } else if (user.role === "student") {
        navigate("/student-dashboard");
      } else {
        setError("Your account has an unsupported role.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080d1b] px-4 py-10 text-white sm:px-6">

      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[140px]" />
        <div className="absolute -right-40 top-1/4 h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute -bottom-48 left-1/3 h-[450px] w-[450px] rounded-full bg-blue-600/15 blur-[140px]" />

        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:55px_55px]" />
      </div>

      {/* Main container */}
      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/10 bg-[#10182b]/70 shadow-2xl shadow-black/40 backdrop-blur-2xl lg:grid-cols-2">

        {/* Left information panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-[#302b78] to-[#171c48] p-10 lg:flex xl:p-14">

          <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-violet-300/10 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur-xl">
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

          <div className="relative z-10 my-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-indigo-100 backdrop-blur-md">
              <Sparkles size={15} />
              YOUR CAMPUS, CONNECTED
            </div>

            <h2 className="max-w-lg text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-5xl">
              Learn together.
              <br />
              <span className="text-indigo-200">
                Achieve together.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-indigo-100/75">
              A smarter space for students, professors and administrators
              to collaborate, manage academic work and track progress.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <Users size={20} className="text-indigo-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Team collaboration
                  </p>
                  <p className="mt-1 text-xs text-indigo-100/60">
                    Work together with your project group.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <BookOpen size={20} className="text-indigo-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Academic management
                  </p>
                  <p className="mt-1 text-xs text-indigo-100/60">
                    Keep courses and assignments organized.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <ShieldCheck size={20} className="text-indigo-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Role-based access
                  </p>
                  <p className="mt-1 text-xs text-indigo-100/60">
                    Dedicated workspaces for every role.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">
            <p className="text-xs text-indigo-100/60">
              One platform. Better campus collaboration.
            </p>
          </div>
        </section>

        {/* Right login panel */}
        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">

          <div className="w-full max-w-md">

            {/* Mobile brand */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/25">
                <GraduationCap size={26} />
              </div>

              <div>
                <h1 className="text-xl font-extrabold text-white">
                  JoinEazy
                </h1>
                <p className="text-[10px] font-semibold tracking-[0.25em] text-indigo-300">
                  CAMPUS
                </p>
              </div>
            </div>

            <div className="mb-9">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                <Lock size={23} />
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Enter your credentials to access your campus workspace.
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300"
              >
                <span className="mt-0.5">!</span>
                <p>{error}</p>
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-300"
                >
                  Email address
                </label>

                <div className="group relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/[0.045] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-300"
                  >
                    Password
                  </label>
                </div>

                <div className="group relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/[0.045] py-4 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:bg-indigo-500/[0.06] focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-indigo-300"
                  >
                    {showPassword ? (
                      <Eye size={19} />
                    ) : (
                      <EyeOff size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group mt-3 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-900/30 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-900/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign in to JoinEazy
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Register */}
            <div className="mt-8 text-center">
              <p className="text-sm text-slate-500">
                Don't have a student account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-indigo-300 transition hover:text-white"
                >
                  Create account
                </Link>
              </p>
            </div>

            {/* Footer */}
            <div className="mt-10 border-t border-white/[0.07] pt-6 text-center">
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <CheckCircle2 size={13} className="text-emerald-400" />
                Secure campus access
              </div>

              <p className="mt-3 text-[10px] text-slate-600">
                © {new Date().getFullYear()} JoinEazy Campus. All rights reserved.
              </p>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
