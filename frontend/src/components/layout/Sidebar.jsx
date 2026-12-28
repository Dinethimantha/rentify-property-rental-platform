
import { useLocation, useNavigate } from "react-router-dom";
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#482D3F] text-white transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C66B50]">
              <House size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-[2px]">
                RENTIFY
              </h1>
              <p className="text-[10px] tracking-[1.5px] text-[#DCCBCF]">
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
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-7">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#BDAAB6]">
            Main Menu
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? "bg-[#C66B50] text-white shadow-lg shadow-black/10"
                    : "text-[#E4D9E0] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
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

        <div className="space-y-1 border-t border-white/10 px-4 py-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#E4D9E0] transition hover:bg-white/10"
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#E4D9E0] transition hover:bg-white/10"
          >
            <LogOut size={19} />
            Sign Out
          </button>

          <div className="mt-4 rounded-xl bg-white/10 p-3">
            <p className="text-xs font-semibold">
              Need assistance?
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#DCCBCF]">
              Our support team is here to help you.
            </p>
            <button
              type="button"
              className="mt-3 text-xs font-semibold text-[#E8B18D] hover:text-white"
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
