import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileSearch,
  Sparkles,
  MessageSquare,
  Mic,
  History,
  Settings,
  LogOut,
  ScanText,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";

const Sidebar = () => {
  const logout = useAuthStore((state) => state.logout);

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Resume Analyzer", path: "/analyzer", icon: FileSearch },
    { name: "Resume Improver", path: "/improver", icon: Sparkles },
    { name: "AI Assistant", path: "/chat", icon: MessageSquare },
    { name: "Interview Prep", path: "/interview", icon: Mic },
    { name: "History", path: "/history", icon: History },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col bg-forest px-5 py-7 text-cream lg:flex">
      <div className="mb-12 flex items-center gap-3">
        <div className="rounded-xl bg-cream p-2 text-forest">
          <ScanText size={25} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold">HireLens</h1>
          <p className="text-xs text-cream/60">Your AI Career Studio</p>
        </div>
      </div>

      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-cream/40">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-cream font-semibold text-forest"
                  : "text-cream/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/15 pt-5">
        <NavLink
          to="/profile"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-cream/70 hover:bg-white/10"
        >
          <Settings size={19} />
          Settings
        </NavLink>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-cream/70 hover:bg-white/10"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
