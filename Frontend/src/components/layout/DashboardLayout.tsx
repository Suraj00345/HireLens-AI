import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Sidebar />

      <div className="min-h-screen lg:pl-64">
        <Navbar />

        <main className="mx-auto max-w-[1500px] p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;