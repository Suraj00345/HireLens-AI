import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ScanText,
  ArrowRight,
} from "lucide-react";

import { registerUser } from "../services/authService";
import { useAuthStore } from "../store/authStore";

const Register = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const data = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      login(data.user, data.token);
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-surface shadow-soft lg:grid-cols-2">
        {/* Left Side */}
        <div className="hidden min-h-[720px] flex-col justify-between bg-forest p-12 text-cream lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-cream p-2 text-forest">
              <ScanText size={25} />
            </div>
            <span className="font-display text-2xl font-bold">HireLens</span>
          </Link>

          <div>
            <p className="mb-5 text-sm uppercase tracking-widest text-cream/60">
              A smarter way to grow
            </p>

            <h1 className="font-display text-5xl font-semibold leading-tight">
              Turn your potential into your next opportunity.
            </h1>

            <p className="mt-6 max-w-md leading-7 text-cream/65">
              Get personalized resume insights, improve your professional
              profile and practice interviews with AI.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "AI-powered resume analysis",
                "Personalized improvement suggestions",
                "Interactive interview preparation",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cream/15 text-cream">
                    ✓
                  </span>
                  <span className="text-sm text-cream/80">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-cream/40">
            © 2026 HireLens AI. All rights reserved.
          </p>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
              <ScanText className="text-forest" size={28} />
              <span className="font-display text-2xl font-bold text-forest">
                HireLens
              </span>
            </Link>

            <p className="text-sm font-semibold uppercase tracking-widest text-brown">
              Get started for free
            </p>

            <h2 className="mt-3 font-display text-4xl font-semibold text-forest">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-brown">
              Set up your account and start building your career profile.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-forest">
                  Full name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-forest">
                  <User size={19} className="text-mutedBrown" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-mutedBrown/70"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-forest">
                  Email address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-forest">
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
                <label className="mb-2 block text-sm font-medium text-forest">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-forest">
                  <Lock size={19} className="text-mutedBrown" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-mutedBrown/70"
                    required
                    minLength={6}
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

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-forest">
                  Confirm password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-forest">
                  <Lock size={19} className="text-mutedBrown" />

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-mutedBrown/70"
                    required
                  />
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
                {loading ? "Creating account..." : "Create account"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-brown">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-forest hover:underline"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-8 text-center text-xs leading-5 text-mutedBrown">
              By creating an account, you agree to use HireLens responsibly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
