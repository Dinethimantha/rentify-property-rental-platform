
import { useState } from "react";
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
  Search,
  Menu,
  X,
  UserRound,
  ChevronDown,
  Plus,
  ArrowUpRight,
  Users,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Properties", icon: Building2 },
  { label: "Applications", icon: FileText },
  { label: "Agreements", icon: FileCheck },
  { label: "Rent Payments", icon: CreditCard },
  { label: "Maintenance", icon: Wrench },
  { label: "Inspections", icon: ClipboardCheck },
  { label: "Notifications", icon: Bell },
];

const statistics = [
  {
    title: "Total Properties",
    value: "24",
    change: "+12.5%",
    description: "Compared to last month",
    icon: Building2,
  },
  {
    title: "Total Tenants",
    value: "18",
    change: "+8.2%",
    description: "Compared to last month",
    icon: Users,
  },
  {
    title: "Monthly Revenue",
    value: "Rs. 485,000",
    change: "+15.3%",
    description: "Compared to last month",
    icon: TrendingUp,
  },
  {
    title: "Pending Requests",
    value: "06",
    change: "Needs attention",
    description: "Applications awaiting review",
    icon: CalendarDays,
  },
];

const activities = [
  {
    title: "New rental application received",
    description: "A tenant submitted an application for Modern Apartment.",
    time: "10 minutes ago",
    type: "Application",
  },
  {
    title: "Rent payment submitted",
    description: "A rent payment has been submitted for verification.",
    time: "1 hour ago",
    type: "Payment",
  },
  {
    title: "Maintenance request received",
    description: "A tenant reported a plumbing issue.",
    time: "Yesterday",
    type: "Maintenance",
  },
];

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="min-h-screen bg-[#F8F5F1] text-[#29262B]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#482D3F] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C66B50]">
              <House size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-[2px]">RENTIFY</h1>
              <p className="text-[10px] tracking-[1.5px] text-[#DCCBCF]">
                YOUR HOME, YOUR STORY
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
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
            const active = activePage === item.label;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setActivePage(item.label);
                  setSidebarOpen(false);
                }}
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
            onClick={() => setActivePage("Settings")}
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
            <p className="text-xs font-semibold">Need assistance?</p>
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

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#EAE2DC] bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#482D3F] hover:bg-[#F5EFE6] lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs text-[#968B8D]">Workspace / Overview</p>
              <h2 className="text-lg font-bold text-[#482D3F]">
                {activePage}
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
                <p className="text-[10px] text-[#968B8D]">Administrator</p>
              </div>

              <ChevronDown size={15} className="hidden text-[#968B8D] sm:block" />
            </button>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-158px)] max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-1 text-sm text-[#968B8D]">
                Sunday, December 27, 2026
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-[#482D3F] sm:text-3xl">
                Welcome back, Admin!
              </h2>
              <p className="mt-2 text-sm text-[#968B8D]">
                Here&apos;s what&apos;s happening with your rental platform.
              </p>
            </div>

            <button
              type="button"
              className="flex items-center justify-center gap-2 self-start rounded-xl bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#C66B50]/20 transition hover:bg-[#AD5941]"
            >
              <Plus size={18} />
              Add New Property
            </button>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                      <Icon size={21} />
                    </div>
                    <ArrowUpRight size={18} className="text-[#C66B50]" />
                  </div>

                  <p className="mt-5 text-sm font-medium text-[#968B8D]">
                    {item.title}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-[#482D3F]">
                    {item.value}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#F1E7DD] px-2 py-1 text-[10px] font-bold text-[#986044]">
                      {item.change}
                    </span>
                    <span className="text-[10px] text-[#A99FA0]">
                      {item.description}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#482D3F]">
                    Recent Activities
                  </h3>
                  <p className="mt-1 text-xs text-[#968B8D]">
                    Latest updates from your platform
                  </p>
                </div>

                <button
                  type="button"
                  className="text-xs font-semibold text-[#C66B50] hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="space-y-5">
                {activities.map((activity, index) => (
                  <div
                    key={activity.title}
                    className="flex gap-3 border-b border-[#F0EBE6] pb-5 last:border-0 last:pb-0"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                      {index === 0 && <FileText size={19} />}
                      {index === 1 && <CreditCard size={19} />}
                      {index === 2 && <Wrench size={19} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[#482D3F]">
                          {activity.title}
                        </h4>
                        <span className="text-[10px] text-[#A99FA0]">
                          {activity.time}
                        </span>
                      </div>

                      <p className="mt-1 text-xs leading-5 text-[#968B8D]">
                        {activity.description}
                      </p>
                      <span className="mt-2 inline-block rounded-md bg-[#F5EFE6] px-2 py-1 text-[10px] font-medium text-[#986044]">
                        {activity.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-[#482D3F] p-6 text-white shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                <Building2 size={22} />
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Manage your properties
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#DCCBCF]">
                Keep track of your property listings, rental applications and
                tenant activities from one place.
              </p>

              <button
                type="button"
                onClick={() => setActivePage("Properties")}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#C66B50] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5941]"
              >
                Explore Properties
                <ArrowUpRight size={17} />
              </button>

              <div className="mt-8 border-t border-white/15 pt-5">
                <p className="text-xs text-[#DCCBCF]">
                  Your rental workspace
                </p>
                <p className="mt-1 text-lg font-bold">Everything in one place.</p>
              </div>
            </section>
          </div>
        </main>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-[#EAE2DC] bg-white px-5 py-5 text-center sm:flex-row sm:px-9">
          <p className="text-xs text-[#968B8D]">
            © 2026 Rentify. All rights reserved.
          </p>

          <div className="flex items-center gap-5 text-xs text-[#968B8D]">
            <button type="button" className="hover:text-[#C66B50]">
              Privacy Policy
            </button>
            <button type="button" className="hover:text-[#C66B50]">
              Terms of Service
            </button>
            <button type="button" className="hover:text-[#C66B50]">
              Help Center
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
