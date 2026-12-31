
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Search,
  UserRound,
  ChevronDown,
  Menu,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

function Header({ title, onMenuClick }) {
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/notifications/unread-count");

      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to load unread notification count:", error);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();

    const fetchUser = async () => {
      try {
        const response = await api.get("/auth/me");

        if (response.data.user) {
          setUser(response.data.user);
          localStorage.setItem(
            "user",
            JSON.stringify(response.data.user)
          );
        }
      } catch (error) {
        console.error("Failed to load admin profile:", error);
      }
    };

    fetchUser();

    const interval = setInterval(fetchUnreadCount, 30000);

    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const displayName = user?.name || "Admin User";

  const displayRole =
    user?.role === "admin"
      ? "Administrator"
      : user?.role || "Administrator";

  const handleNotificationsClick = () => {
    navigate("/admin/notifications");
  };

  return (
    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#EAE2DC] bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-lg p-2 text-[#482D3F] hover:bg-[#F5EFE6] lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <p className="text-xs text-[#968B8D]">
            Workspace / Overview
          </p>
          <h2 className="text-lg font-bold text-[#482D3F]">
            {title}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-xl bg-[#F8F5F1] px-3 py-2.5 md:flex">
          <Search size={17} className="text-[#968B8D]" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-40 bg-transparent text-xs outline-none placeholder:text-[#A99FA0]"
          />
        </div>

        <button
          type="button"
          onClick={handleNotificationsClick}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          title="View notifications"
          className="relative rounded-xl p-2.5 text-[#685563] transition hover:bg-[#F5EFE6]"
        >
          <Bell size={21} />

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#C66B50] px-1 text-[9px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="hidden h-8 w-px bg-[#EAE2DC] sm:block" />

        <button
          type="button"
          className="flex items-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAD8CE] text-[#482D3F]">
            <UserRound size={20} />
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-[130px] truncate text-xs font-bold text-[#482D3F]">
              {displayName}
            </p>
            <p className="text-[10px] capitalize text-[#968B8D]">
              {displayRole}
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-[#968B8D] sm:block"
          />
        </button>
      </div>
    </header>
  );
}

export default Header;
