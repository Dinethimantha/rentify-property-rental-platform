
import {
  Building2,
  Users,
  TrendingUp,
  CalendarDays,
  ArrowUpRight,
  FileText,
  CreditCard,
  Wrench,
  Plus,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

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
    description:
      "A tenant submitted an application for Modern Apartment.",
    time: "10 minutes ago",
    type: "Application",
    icon: FileText,
  },
  {
    title: "Rent payment submitted",
    description:
      "A rent payment has been submitted for verification.",
    time: "1 hour ago",
    type: "Payment",
    icon: CreditCard,
  },
  {
    title: "Maintenance request received",
    description: "A tenant reported a plumbing issue.",
    time: "Yesterday",
    type: "Maintenance",
    icon: Wrench,
  },
];

function AdminDashboard() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <DashboardLayout title="Dashboard">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-[#968B8D]">
            {today}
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

                <ArrowUpRight
                  size={18}
                  className="text-[#C66B50]"
                />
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
        <section className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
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
            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div
                  key={activity.title}
                  className="flex gap-3 border-b border-[#F0EBE6] pb-5 last:border-0 last:pb-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                    <Icon size={19} />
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
              );
            })}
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
            Keep track of your property listings, rental applications
            and tenant activities from one place.
          </p>

          <button
            type="button"
            className="mt-6 flex items-center gap-2 rounded-xl bg-[#C66B50] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5941]"
          >
            Explore Properties
            <ArrowUpRight size={17} />
          </button>

          <div className="mt-8 border-t border-white/15 pt-5">
            <p className="text-xs text-[#DCCBCF]">
              Your rental workspace
            </p>

            <p className="mt-1 text-lg font-bold">
              Everything in one place.
            </p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;
