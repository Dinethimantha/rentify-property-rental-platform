
import { useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

function DashboardLayout({
  children,
  title = "Dashboard",
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState(title);

  const handleNavigate = (page) => {
    setActivePage(page);
  };

  return (
    <div className="min-h-screen bg-[#F8F5F1] text-[#29262B]">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[270px]">
        <Header
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto min-h-[calc(100vh-158px)] w-full max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default DashboardLayout;
