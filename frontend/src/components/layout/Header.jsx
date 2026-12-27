
import {
  Bell,
  Search,
  UserRound,
  ChevronDown,
  Menu,
} from "lucide-react";

function Header({ title, onMenuClick }) {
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
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-[#685563] transition hover:bg-[#F5EFE6]"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#C66B50]" />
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
            <p className="text-xs font-bold text-[#482D3F]">
              Admin User
            </p>
            <p className="text-[10px] text-[#968B8D]">
              Administrator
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
