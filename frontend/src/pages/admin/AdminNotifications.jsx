
import { useMemo, useState } from "react";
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
  UserRound,
  Trash2,
  Check,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const initialNotifications = [
  {
    id: 1,
    title: "New Property Submitted",
    message: "A new property has been submitted for admin approval.",
    type: "Property",
    date: "2026-12-28 09:30 AM",
    read: false,
  },
  {
    id: 2,
    title: "New Rental Application",
    message: "Kasun Perera submitted a rental application for Modern Apartment in Negombo.",
    type: "Application",
    date: "2026-12-27 03:15 PM",
    read: false,
  },
  {
    id: 3,
    title: "Rent Payment Submitted",
    message: "A tenant submitted a bank transfer payment for verification.",
    type: "Payment",
    date: "2026-12-27 11:45 AM",
    read: true,
  },
  {
    id: 4,
    title: "Maintenance Request Received",
    message: "A new plumbing maintenance request has been submitted.",
    type: "Maintenance",
    date: "2026-12-26 02:20 PM",
    read: false,
  },
  {
    id: 5,
    title: "Inspection Requested",
    message: "A tenant requested a property inspection.",
    type: "Inspection",
    date: "2026-12-25 10:00 AM",
    read: true,
  },
  {
    id: 6,
    title: "Rental Agreement Update",
    message: "A rental agreement has been accepted by the tenant.",
    type: "Agreement",
    date: "2026-12-24 04:10 PM",
    read: true,
  },
];

const typeStyles = {
  Property: "bg-[#F5EFE6] text-[#A85C49]",
  Application: "bg-blue-50 text-blue-700",
  Agreement: "bg-purple-50 text-purple-700",
  Payment: "bg-emerald-50 text-emerald-700",
  Maintenance: "bg-orange-50 text-orange-700",
  Inspection: "bg-amber-50 text-amber-700",
};

const typeIcons = {
  Property: Building2,
  Application: FileText,
  Agreement: FileText,
  Payment: CreditCard,
  Maintenance: Wrench,
  Inspection: ClipboardCheck,
};

function AdminNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        notification.title.toLowerCase().includes(searchValue) ||
        notification.message.toLowerCase().includes(searchValue);

      const matchesRead =
        readFilter === "All" ||
        (readFilter === "Unread" && !notification.read) ||
        (readFilter === "Read" && notification.read);

      const matchesType =
        typeFilter === "All" || notification.type === typeFilter;

      return matchesSearch && matchesRead && matchesType;
    });
  }, [notifications, search, readFilter, typeFilter]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((current) =>
      current.filter((notification) => notification.id !== id)
    );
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

        <button
          type="button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3A50] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck size={17} />
          Mark All as Read
        </button>
      </div>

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

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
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
                <option value="Property">Property</option>
                <option value="Application">Application</option>
                <option value="Agreement">Agreement</option>
                <option value="Payment">Payment</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inspection">Inspection</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#F0EBE6]">
          {filteredNotifications.map((notification) => {
            const Icon = typeIcons[notification.type] || Bell;

            return (
              <div
                key={notification.id}
                className={`flex flex-col gap-4 p-5 transition hover:bg-[#FCFAF8] sm:flex-row sm:items-start ${
                  !notification.read ? "bg-[#FCFAF8]" : "bg-white"
                }`}
              >
                <div className="flex shrink-0 items-center justify-center">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${typeStyles[notification.type]}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-[#482D3F]">
                      {notification.title}
                    </h4>

                    {!notification.read && (
                      <span className="h-2 w-2 rounded-full bg-[#C66B50]" />
                    )}

                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${typeStyles[notification.type]}`}>
                      {notification.type}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-[#817579]">
                    {notification.message}
                  </p>

                  <p className="mt-3 text-xs text-[#A99FA0]">
                    {notification.date}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!notification.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(notification.id)}
                      title="Mark as read"
                      aria-label="Mark as read"
                      className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50"
                    >
                      <Check size={18} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteNotification(notification.id)}
                    title="Delete notification"
                    aria-label="Delete notification"
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredNotifications.length === 0 && (
          <div className="px-5 py-16 text-center">
            <Bell
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />
            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No notifications found
            </h4>
            <p className="mt-1 text-sm text-[#968B8D]">
              Try changing your search or filters.
            </p>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default AdminNotifications;
