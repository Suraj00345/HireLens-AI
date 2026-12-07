import { Bell, Menu } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

const Navbar = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-border bg-surface/90 px-5 backdrop-blur-md md:px-8">
      <div>
        <h2 className="font-semibold text-forest">
          Welcome back, {user?.name?.split(" ")[0] || "there"}!
        </h2>
        <p className="mt-1 text-xs text-brown">
          Let's work on your next career move.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button className="rounded-full border border-border p-2 text-brown hover:bg-cream">
          <Bell size={19} />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest font-semibold text-cream">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
};

export default Navbar;