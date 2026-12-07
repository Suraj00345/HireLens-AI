import { useAuthStore } from "../store/authStore";
import { useState } from "react";
import { LogOut, UserRound, Mail, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brown">
          Account
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
          Your profile
        </h1>
        <p className="mt-2 text-sm text-brown">
          Manage your HireLens account information.
        </p>
      </div>
      <section className="rounded-2xl border border-border bg-surface p-6 md:p-8">
        <div className="flex items-center gap-4 border-b border-border pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest font-display text-2xl font-semibold text-cream">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-forest">
              {user?.name || "HireLens user"}
            </h2>
            <p className="mt-1 text-sm text-brown">Member account</p>
          </div>
        </div>
        <div className="space-y-5 py-6">
          <Info
            icon={<UserRound size={19} />}
            label="Full name"
            value={user?.name || "Not available"}
          />
          <Info
            icon={<Mail size={19} />}
            label="Email address"
            value={user?.email || "Not available"}
          />
          <Info
            icon={<ShieldCheck size={19} />}
            label="Account status"
            value="Authenticated"
          />
        </div>
        <div className="border-t border-border pt-6">
          <h3 className="font-semibold text-forest">Sign out</h3>
          <p className="mt-1 text-sm text-brown">
            You can sign back in at any time with your account credentials.
          </p>
          {!confirm ? (
            <button
              onClick={() => setConfirm(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <LogOut size={17} /> Log out
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-sm text-brown">Are you sure?</span>
              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
              >
                Yes, log out
              </button>
              <button
                onClick={() => setConfirm(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-brown"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="rounded-xl bg-sand p-3 text-forest">{icon}</span>
      <div>
        <p className="text-xs text-mutedBrown">{label}</p>
        <p className="mt-1 text-sm font-medium text-forest">{value}</p>
      </div>
    </div>
  );
}
