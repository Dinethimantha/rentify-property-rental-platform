
import { useEffect, useState } from "react";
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
  RefreshCw,
  Bell,
  ClipboardCheck,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";
import toast from "react-hot-toast";

const statisticCards = [
  {
    title: "Total Properties",
    key: "totalProperties",
    icon: Building2,
    color: "bg-[#F5EFE6] text-[#A85C49]",
  },
  {
    title: "Total Tenants",
    key: "totalTenants",
    icon: Users,
    color: "bg-[#EAF2E9] text-[#43805B]",
  },
  {
    title: "Monthly Revenue",
    key: "monthlyRevenue",
    icon: TrendingUp,
    color: "bg-[#F9EDE7] text-[#C66B50]",
    currency: true,
  },
  {
    title: "Pending Requests",
    key: "pendingApplications",
    icon: CalendarDays,
    color: "bg-[#F7F0DF] text-[#A47B35]",
  },
];

const activityIcons = {
  rental_application: FileText,
  rental_agreement: ClipboardCheck,
  rent_payment: CreditCard,
  maintenance_request: Wrench,
  property_inspection: ClipboardCheck,
  property: Building2,
  system: Bell,
};

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-LK")}`;
}

function formatTime(date) {
  if (!date) return "";

  return new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/admin/dashboard");

      if (response.data.success) {
        setDashboard(response.data.dashboard);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statistics = dashboard?.statistics || {};
  const activities = dashboard?.recentActivities || [];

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
            Here's what's happening with your rental platform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDashboard(true)}
          disabled={refreshing || loading}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#EAE2DC] bg-white px-5 py-3 text-sm font-semibold text-[#482D3F] transition hover:bg-[#F5EFE6] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Dashboard
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="text-center">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-[#C66B50]"
            />
            <p className="mt-3 text-sm text-[#968B8D]">
              Loading dashboard data...
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statisticCards.map((item) => {
              const Icon = item.icon;
              const value = statistics[item.key] ?? 0;

              return (
                <div
                  key={item.key}
                  className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                    >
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
                    {item.currency
                      ? formatCurrency(value)
                      : Number(value).toLocaleString("en-LK")}
                  </h3>

                  <p className="mt-3 text-[10px] text-[#A99FA0]">
                    Live data from your database
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Available Properties",
                value: statistics.availableProperties,
              },
              {
                title: "Pending Properties",
                value: statistics.pendingProperties,
              },
              {
                title: "Approved Applications",
                value: statistics.approvedApplications,
              },
              {
                title: "Unread Notifications",
                value: statistics.unreadNotifications,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EAE2DC] bg-white px-5 py-4"
              >
                <p className="text-xs text-[#968B8D]">
                  {item.title}
                </p>
                <p className="mt-2 text-xl font-bold text-[#482D3F]">
                  {(item.value ?? 0).toLocaleString("en-LK")}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#482D3F]">
                    Recent Activities
                  </h3>

                  <p className="mt-1 text-xs text-[#968B8D]">
                    Latest notifications across your platform
                  </p>
                </div>

                <span className="rounded-lg bg-[#F5EFE6] px-3 py-1.5 text-xs font-semibold text-[#986044]">
                  {activities.length} Activities
                </span>
              </div>

              {activities.length === 0 ? (
                <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                  <Bell size={30} className="text-[#C6B9B5]" />
                  <p className="mt-3 text-sm font-semibold text-[#482D3F]">
                    No recent activities
                  </p>
                  <p className="mt-1 text-xs text-[#968B8D]">
                    New platform activities will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {activities.map((activity) => {
                    const Icon =
                      activityIcons[activity.type] || Bell;

                    return (
                      <div
                        key={activity._id}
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
                              {formatTime(activity.createdAt)}
                            </span>
                          </div>

                          <p className="mt-1 text-xs leading-5 text-[#968B8D]">
                            {activity.message}
                          </p>

                          <span className="mt-2 inline-block rounded-md bg-[#F5EFE6] px-2 py-1 text-[10px] font-medium capitalize text-[#986044]">
                            {activity.type.replaceAll("_", " ")}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl bg-[#482D3F] p-6 text-white shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                <Building2 size={22} />
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Manage your properties
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#DCCBCF]">
                Keep track of your property listings, rental
                applications and tenant activities from one place.
              </p>

              <button
                type="button"
                onClick={() =>
                  (window.location.href = "/admin/properties")
                }
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#C66B50] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5941]"
              >
                Explore Properties
                <ArrowUpRight size={17} />
              </button>

              <div className="mt-8 border-t border-white/15 pt-5">
                <p className="text-xs text-[#DCCBCF]">
                  Total registered users
                </p>

                <p className="mt-1 text-lg font-bold">
                  {(statistics.totalUsers ?? 0).toLocaleString("en-LK")}
                </p>
              </div>
            </section>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default AdminDashboard;
