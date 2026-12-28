
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  MapPin,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const maintenanceRequests = [
  {
    id: "MNT-001",
    tenant: "Kasun Perera",
    property: "Modern Apartment in Negombo",
    location: "Negombo, Gampaha",
    category: "Plumbing",
    priority: "High",
    status: "Submitted",
    date: "2026-12-20",
    description: "Water leakage in the kitchen sink.",
  },
  {
    id: "MNT-002",
    tenant: "Amali Silva",
    property: "Luxury Family House",
    location: "Colombo 05",
    category: "Electrical",
    priority: "Urgent",
    status: "In Progress",
    date: "2026-12-21",
    description: "Power issue in the main bedroom.",
  },
  {
    id: "MNT-003",
    tenant: "Nimal Fernando",
    property: "Cozy Apartment",
    location: "Wattala, Gampaha",
    category: "Air Conditioning",
    priority: "Medium",
    status: "Resolved",
    date: "2026-12-22",
    description: "Air conditioner is not cooling properly.",
  },
  {
    id: "MNT-004",
    tenant: "Sahan Jayawardena",
    property: "Residential House",
    location: "Kurunegala",
    category: "Structural",
    priority: "Low",
    status: "Under Review",
    date: "2026-12-24",
    description: "Small crack on the living room wall.",
  },
];

const statusStyles = {
  Submitted: "bg-amber-50 text-amber-700",
  "Under Review": "bg-blue-50 text-blue-700",
  Approved: "bg-emerald-50 text-emerald-700",
  "In Progress": "bg-[#F5EFE6] text-[#A85C49]",
  Resolved: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
  Closed: "bg-gray-100 text-gray-600",
};

const priorityStyles = {
  Urgent: "bg-red-100 text-red-700",
  High: "bg-orange-100 text-orange-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-gray-100 text-gray-600",
};

function AdminMaintenance() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const filteredRequests = useMemo(() => {
    return maintenanceRequests.filter((request) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        request.id.toLowerCase().includes(searchValue) ||
        request.tenant.toLowerCase().includes(searchValue) ||
        request.property.toLowerCase().includes(searchValue) ||
        request.category.toLowerCase().includes(searchValue) ||
        request.location.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || request.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || request.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [search, statusFilter, priorityFilter]);

  const counts = {
    total: maintenanceRequests.length,
    submitted: maintenanceRequests.filter(
      (request) => request.status === "Submitted"
    ).length,
    inProgress: maintenanceRequests.filter(
      (request) => request.status === "In Progress"
    ).length,
    resolved: maintenanceRequests.filter(
      (request) => request.status === "Resolved"
    ).length,
  };

  const summaryCards = [
    {
      label: "Total Requests",
      value: counts.total,
      icon: Wrench,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Submitted",
      value: counts.submitted,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "In Progress",
      value: counts.inProgress,
      icon: AlertCircle,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Resolved",
      value: counts.resolved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <DashboardLayout title="Maintenance">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Maintenance Requests
        </h2>
        <p className="mt-2 text-sm text-[#968B8D]">
          Monitor property maintenance requests and their progress.
        </p>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              All Maintenance Requests
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Review reported issues and maintenance priorities.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search requests..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#A99FA0] sm:w-52"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <SlidersHorizontal size={17} className="text-[#968B8D]" />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <AlertCircle size={17} className="text-[#968B8D]" />
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">Request</th>
                <th className="px-6 py-4 font-semibold">Tenant</th>
                <th className="px-6 py-4 font-semibold">Property</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Priority</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE6]">
              {filteredRequests.map((request) => (
                <tr
                  key={request.id}
                  className="transition hover:bg-[#FCFAF8]"
                >
                  <td className="px-6 py-5">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {request.id}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                      <CalendarDays size={13} />
                      {request.date}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <UserRound size={14} />
                      {request.tenant}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <Building2 size={15} />
                      {request.property}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                      <MapPin size={12} />
                      {request.location}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className="text-sm text-[#685563]">
                      {request.category}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[request.priority]}`}>
                      {request.priority}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[request.status]}`}>
                      {request.status}
                    </span>
                  </td>

                  <td className="px-6 py-5 text-right">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                    >
                      <Eye size={15} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRequests.length === 0 && (
          <div className="px-5 py-16 text-center">
            <Wrench
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />
            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No maintenance requests found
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

export default AdminMaintenance;
