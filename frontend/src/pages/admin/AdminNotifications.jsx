
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Bell,
  CheckCheck,
  Clock,
  FileText,
  CreditCard,
  Wrench,
  ClipboardCheck,
  Building2,
  Trash2,
  Check,
  RefreshCw,
  UserRound,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const typeLabels = {
  property: "Property",
  rental_application: "Application",
  rental_agreement: "Agreement",
  rent_payment: "Payment",
  maintenance_request: "Maintenance",
  property_inspection: "Inspection",
  system: "System",
};

const typeStyles = {
  property: "bg-[#F5EFE6] text-[#A85C49]",
  rental_application: "bg-blue-50 text-blue-700",
  rental_agreement: "bg-purple-50 text-purple-700",
  rent_payment: "bg-emerald-50 text-emerald-700",
  maintenance_request: "bg-orange-50 text-orange-700",
  property_inspection: "bg-amber-50 text-amber-700",
  system: "bg-gray-100 text-gray-700",
};

const typeIcons = {
  property: Building2,
  rental_application: FileText,
  rental_agreement: FileText,
  rent_payment: CreditCard,
  maintenance_request: Wrench,
  property_inspection: ClipboardCheck,
  system: Bell,
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/notifications", {
        params: {
          page: 1,
          limit: 100,
        },
      });

      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        notification.title?.toLowerCase().includes(searchValue) ||
        notification.message?.toLowerCase().includes(searchValue) ||
        notification.sender?.name?.toLowerCase().includes(searchValue);

      const matchesRead =
        readFilter === "All" ||
        (readFilter === "Unread" && !notification.isRead) ||
        (readFilter === "Read" && notification.isRead);

      const matchesType =
        typeFilter === "All" || notification.type === typeFilter;

      return matchesSearch && matchesRead && matchesType;
    });
  }, [notifications, search, readFilter, typeFilter]);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const markAsRead = async (id) => {
    try {
      setActionLoading(id);

      await api.patch(`/notifications/${id}/read`);

      setNotifications((current) =>
        current.map((notification) =>
          notification._id === id
            ? {
                ...notification,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : notification
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to mark notification as read."
      );
    } finally {
      setActionLoading("");
    }
  };

  const markAllAsRead = async () => {
    try {
      setActionLoading("all");

      await api.patch("/notifications/read-all");

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt || new Date().toISOString(),
        }))
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to mark all notifications as read."
      );
    } finally {
      setActionLoading("");
    }
  };

  const deleteNotification = async (id) => {
    try {
      setActionLoading(id);

      await api.delete(`/notifications/${id}`);

      setNotifications((current) =>
        current.filter((notification) => notification._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete notification."
      );
    } finally {
      setActionLoading("");
    }
  };

  const summaryCards = [
    {
      label: "Total Notifications",
      value: notifications.length,
      icon: Bell,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Unread Notifications",
      value: unreadCount,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Read Notifications",
      value: notifications.length - unreadCount,
      icon: CheckCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <DashboardLayout title="Notifications">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Notifications
          </h2>
          <p className="mt-2 text-sm text-[#968B8D]">
            Stay updated with platform activities and important events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE2DC] bg-white px-4 py-3 text-sm font-semibold text-[#685563] transition hover:bg-[#FCFAF8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || actionLoading === "all"}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3A50] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={17} />
            {actionLoading === "all" ? "Updating..." : "Mark All as Read"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>

          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#968B8D]">
                    {card.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-[#482D3F]">
                    {card.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#EAE2DC] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#F0EBE6] p-5 sm:p-6">
          <div>
            <h3 className="font-bold text-[#482D3F]">
              All Notifications
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Review and manage your notification activity.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search notifications..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#A99FA0] sm:w-56"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <SlidersHorizontal size={17} className="text-[#968B8D]" />
              <select
                value={readFilter}
                onChange={(event) => setReadFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Notifications</option>
                <option value="Unread">Unread</option>
                <option value="Read">Read</option>
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Bell size={17} className="text-[#968B8D]" />
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Types</option>
                <option value="property">Property</option>
                <option value="rental_application">Application</option>
                <option value="rental_agreement">Agreement</option>
                <option value="rent_payment">Payment</option>
                <option value="maintenance_request">Maintenance</option>
                <option value="property_inspection">Inspection</option>
                <option value="system">System</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#F0EBE6]">
          {loading ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <RefreshCw size={30} className="animate-spin text-[#A85C49]" />
              <p className="mt-3 text-sm text-[#968B8D]">
                Loading notifications...
              </p>
            </div>
          ) : filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => {
              const Icon = typeIcons[notification.type] || Bell;
              const style =
                typeStyles[notification.type] ||
                "bg-gray-100 text-gray-700";
              const label =
                typeLabels[notification.type] || "System";

              return (
                <div
                  key={notification._id}
                  className={`flex flex-col gap-4 p-5 transition hover:bg-[#FCFAF8] sm:flex-row sm:items-start ${
                    !notification.isRead ? "bg-[#FCFAF8]" : "bg-white"
                  }`}
                >
                  <div className="flex shrink-0 items-center justify-center">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${style}`}
                    >
                      <Icon size={21} />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-[#482D3F]">
                        {notification.title}
                      </h4>

                      {!notification.isRead && (
                        <span className="h-2 w-2 rounded-full bg-[#C66B50]" />
                      )}

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${style}`}
                      >
                        {label}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-[#817579]">
                      {notification.message}
                    </p>

                    {notification.sender?.name && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-[#968B8D]">
                        <UserRound size={13} />
                        From: {notification.sender.name}
                      </p>
                    )}

                    <p className="mt-3 text-xs text-[#A99FA0]">
                      {formatDate(notification.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(notification._id)}
                        disabled={actionLoading === notification._id}
                        title="Mark as read"
                        aria-label="Mark as read"
                        className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-50"
                      >
                        <Check size={18} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteNotification(notification._id)}
                      disabled={actionLoading === notification._id}
                      title="Delete notification"
                      aria-label="Delete notification"
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-5 py-16 text-center">
              <Bell size={35} className="mx-auto text-[#C9BDBB]" />
              <h4 className="mt-3 font-semibold text-[#482D3F]">
                No notifications found
              </h4>
              <p className="mt-1 text-sm text-[#968B8D]">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </div>

        {!loading && notifications.length > 0 && (
          <div className="border-t border-[#F0EBE6] px-5 py-3 text-xs text-[#968B8D]">
            Showing {filteredNotifications.length} of {notifications.length} loaded notifications.
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default AdminNotifications;
