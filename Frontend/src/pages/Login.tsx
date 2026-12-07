import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ScanText, ArrowRight } from "lucide-react";

import { loginUser } from "../services/authService";
import { useAuthStore } from "../store/authStore";

const Login = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const data = await loginUser({
        email: email.trim(),
        password,
      });

      login(data.user, data.token);
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-surface shadow-soft lg:grid-cols-2">
        {/* Left Side */}
        <div className="hidden min-h-[650px] flex-col justify-between bg-forest p-12 text-cream lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-cream p-2 text-forest">
              <ScanText size={25} />
            </div>
            <span className="font-display text-2xl font-bold">HireLens</span>
          </Link>

          <div className="max-w-md">
            <span className="mb-5 inline-block rounded-full border border-white/20 px-4 py-2 text-xs text-cream/80">
              YOUR AI CAREER STUDIO
            </span>

            <h1 className="font-display text-5xl font-semibold leading-tight">
              Your next opportunity starts with a better resume.
            </h1>

            <p className="mt-6 leading-7 text-cream/65">
              Analyze your resume, understand your skill gaps, and prepare
              confidently for your next interview.
            </p>

            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-2">
                {["S", "A", "R"].map((letter) => (
                  <div
                    key={letter}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-forest bg-sand font-semibold text-forest"
                  >
                    {letter}
                  </div>
                ))}
              </div>
              <p className="text-sm text-cream/70">
                Build a stronger career profile.
              </p>
            </div>
          </div>

          <p className="text-xs text-cream/40">
            © 2026 HireLens AI. All rights reserved.
          </p>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-10 flex items-center gap-2 lg:hidden">
              <ScanText className="text-forest" size={28} />
              <span className="font-display text-2xl font-bold text-forest">
                HireLens
              </span>
            </Link>

            <p className="text-sm font-semibold uppercase tracking-widest text-brown">
              Welcome back
            </p>

            <h2 className="mt-3 font-display text-4xl font-semibold text-forest">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-brown">
              Continue your journey towards your dream career.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-forest">
                  Email address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 transition focus-within:border-forest">
                  <Mail size={19} className="text-mutedBrown" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-mutedBrown/70"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-forest">
                    Password
                  </label>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 transition focus-within:border-forest">
                  <Lock size={19} className="text-mutedBrown" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-mutedBrown/70"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-mutedBrown"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-4 text-sm font-semibold text-cream transition hover:bg-forestLight disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-brown">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-forest hover:underline"
              >
                Create account
              </Link>
            </p>

            <p className="mt-10 text-center text-xs text-mutedBrown">
              Your career journey deserves a smarter start.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
