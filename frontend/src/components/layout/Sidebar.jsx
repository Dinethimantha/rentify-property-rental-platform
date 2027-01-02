
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

import {
  House,
  LayoutDashboard,
  Building2,
  FileText,
  FileCheck,
  CreditCard,
  Wrench,
  ClipboardCheck,
  Bell,
  Settings,
  LogOut,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "Properties", icon: Building2, path: "/admin/properties" },
  { label: "Applications", icon: FileText, path: "/admin/applications" },
  { label: "Agreements", icon: FileCheck, path: "/admin/agreements" },
  { label: "Rent Payments", icon: CreditCard, path: "/admin/rent-payments" },
  { label: "Maintenance", icon: Wrench, path: "/admin/maintenance" },
  { label: "Inspections", icon: ClipboardCheck, path: "/admin/inspections" },
  { label: "Notifications", icon: Bell, path: "/admin/notifications" },
];

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be signed out of your Rentify account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Sign Out",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      focusCancel: true,
      confirmButtonColor: "#482D3F",
      cancelButtonColor: "#8B8589",
      background: "#FFFCF8",
      color: "#29262B",
      customClass: {
        popup: "rentify-swal-popup",
        title: "rentify-swal-title",
        confirmButton: "rentify-swal-confirm",
        cancelButton: "rentify-swal-cancel",
      },
    });

    if (result.isConfirmed) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      onClose();
      navigate("/login", { replace: true });

      await Swal.fire({
        title: "Signed Out!",
        text: "You have been successfully signed out.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#482D3F",
        background: "#FFFCF8",
        color: "#29262B",
      });
    }
  };

  const settingsActive = location.pathname === "/admin/settings";

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[270px] flex-col overflow-hidden bg-[#482D3F] text-white transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[70px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C66B50]">
              <House size={23} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-[2px]">
                RENTIFY
              </h1>
              <p className="text-[9px] tracking-[1.5px] text-[#DCCBCF]">
                YOUR HOME, YOUR STORY
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="shrink-0 px-5 pb-2 pt-5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#BDAAB6]">
            Main Menu
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-hidden px-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className={`flex h-[39px] w-full items-center gap-3 rounded-xl px-4 text-left text-[13px] font-medium transition ${
                  active
                    ? "bg-[#C66B50] text-white shadow-lg shadow-black/10"
                    : "text-[#E4D9E0] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={1.9} />
                <span>{item.label}</span>

                {item.label === "Notifications" && (
                  <span className="ml-auto rounded-full bg-[#D6AD72] px-2 py-0.5 text-[10px] font-bold text-[#482D3F]">
                    3
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => handleNavigate("/admin/settings")}
            className={`flex h-[38px] w-full items-center gap-3 rounded-xl px-4 text-[13px] transition ${
              settingsActive
                ? "bg-[#C66B50] text-white"
                : "text-[#E4D9E0] hover:bg-white/10 hover:text-white"
            }`}
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-[38px] w-full items-center gap-3 rounded-xl px-4 text-[13px] text-[#E4D9E0] transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Sign Out
          </button>

          <div className="mt-2 rounded-xl bg-white/10 px-3 py-2.5">
            <p className="text-xs font-semibold">
              Need assistance?
            </p>

            <p className="mt-1 text-[10px] leading-4 text-[#DCCBCF]">
              Our support team is here to help you.
            </p>

            <button
              type="button"
              className="mt-1.5 text-[11px] font-semibold text-[#E8B18D] transition hover:text-white"
            >
              Contact Support
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
