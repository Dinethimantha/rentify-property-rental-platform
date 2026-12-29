
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  CalendarClock,
  XCircle,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  MapPin,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const inspections = [
  {
    id: "INS-001",
    tenant: "Kasun Perera",
    owner: "Nimal Fernando",
    property: "Modern Apartment in Negombo",
    location: "Negombo, Gampaha",
    type: "Move In",
    date: "2027-02-01",
    time: "10:00 AM - 11:00 AM",
    status: "Approved",
  },
  {
    id: "INS-002",
    tenant: "Amali Silva",
    owner: "Sahan Jayawardena",
    property: "Luxury Family House",
    location: "Colombo 05",
    type: "Routine",
    date: "2027-03-15",
    time: "09:00 AM - 10:00 AM",
    status: "Requested",
  },
  {
    id: "INS-003",
    tenant: "Nimal Fernando",
    owner: "Kasun Perera",
    property: "Cozy Apartment",
    location: "Wattala, Gampaha",
    type: "Maintenance",
    date: "2027-01-20",
    time: "02:00 PM - 03:00 PM",
    status: "Completed",
  },
  {
    id: "INS-004",
    tenant: "Sahan Jayawardena",
    owner: "Amali Perera",
    property: "Residential House",
    location: "Kurunegala",
    type: "Follow Up",
    date: "2027-02-20",
    time: "11:00 AM - 12:00 PM",
    status: "Rescheduled",
  },
  {
    id: "INS-005",
    tenant: "Amali Silva",
    owner: "Nimal Fernando",
    property: "Modern Apartment in Negombo",
    location: "Negombo, Gampaha",
    type: "Move Out",
    date: "2027-04-01",
    time: "01:00 PM - 02:00 PM",
    status: "Rejected",
  },
];

const statusStyles = {
  Requested: "bg-amber-50 text-amber-700",
  Approved: "bg-emerald-50 text-emerald-700",
  Rescheduled: "bg-blue-50 text-blue-700",
  Rejected: "bg-red-50 text-red-700",
  Completed: "bg-green-50 text-green-700",
  Cancelled: "bg-gray-100 text-gray-600",
};

function AdminInspections() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const filteredInspections = useMemo(() => {
    return inspections.filter((inspection) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        inspection.id.toLowerCase().includes(searchValue) ||
        inspection.tenant.toLowerCase().includes(searchValue) ||
        inspection.owner.toLowerCase().includes(searchValue) ||
        inspection.property.toLowerCase().includes(searchValue) ||
        inspection.location.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || inspection.status === statusFilter;

      const matchesType =
        typeFilter === "All" || inspection.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [search, statusFilter, typeFilter]);

  const counts = {
    total: inspections.length,
    requested: inspections.filter(
      (inspection) => inspection.status === "Requested"
    ).length,
    approved: inspections.filter(
      (inspection) => inspection.status === "Approved"
    ).length,
    completed: inspections.filter(
      (inspection) => inspection.status === "Completed"
    ).length,
  };

  const summaryCards = [
    {
      label: "Total Inspections",
      value: counts.total,
      icon: ClipboardCheck,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Requested",
      value: counts.requested,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Approved",
      value: counts.approved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Completed",
      value: counts.completed,
      icon: CalendarClock,
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <DashboardLayout title="Inspections">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Property Inspections
        </h2>
        <p className="mt-2 text-sm text-[#968B8D]">
          Monitor property inspection requests and scheduled visits.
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
              All Inspections
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Review inspection schedules and their current status.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search inspections..."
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
                <option value="Requested">Requested</option>
                <option value="Approved">Approved</option>
                <option value="Rescheduled">Rescheduled</option>
                <option value="Rejected">Rejected</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <ClipboardCheck size={17} className="text-[#968B8D]" />
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Types</option>
                <option value="Routine">Routine</option>
                <option value="Move In">Move In</option>
                <option value="Move Out">Move Out</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Follow Up">Follow Up</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">Inspection</th>
                <th className="px-6 py-4 font-semibold">Tenant / Owner</th>
                <th className="px-6 py-4 font-semibold">Property</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Schedule</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE6]">
              {filteredInspections.map((inspection) => (
                <tr
                  key={inspection.id}
                  className="transition hover:bg-[#FCFAF8]"
                >
                  <td className="px-6 py-5">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {inspection.id}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <UserRound size={14} />
                      {inspection.tenant}
                    </p>
                    <p className="mt-2 text-xs text-[#968B8D]">
                      Owner: {inspection.owner}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <Building2 size={15} />
                      {inspection.property}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                      <MapPin size={12} />
                      {inspection.location}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className="text-sm text-[#685563]">
                      {inspection.type}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-xs text-[#685563]">
                      <CalendarDays size={14} />
                      {inspection.date}
                    </p>
                    <p className="mt-2 text-xs text-[#968B8D]">
                      {inspection.time}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[inspection.status]}`}>
                      {inspection.status}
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

        {filteredInspections.length === 0 && (
          <div className="px-5 py-16 text-center">
            <ClipboardCheck
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />
            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No inspections found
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

export default AdminInspections;
