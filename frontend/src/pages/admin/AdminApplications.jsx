
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  MapPin,
  CalendarDays,
  Users,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const applications = [
  {
    id: "APP-001",
    tenant: "Kasun Perera",
    email: "kasun@example.com",
    property: "Modern Apartment in Negombo",
    location: "Negombo, Gampaha",
    moveInDate: "2027-02-01",
    occupants: 2,
    submittedDate: "2026-12-20",
    status: "Pending",
  },
  {
    id: "APP-002",
    tenant: "Amali Silva",
    email: "amali@example.com",
    property: "Luxury Family House",
    location: "Colombo 05, Colombo",
    moveInDate: "2027-03-01",
    occupants: 4,
    submittedDate: "2026-12-21",
    status: "Approved",
  },
  {
    id: "APP-003",
    tenant: "Nimal Fernando",
    email: "nimal@example.com",
    property: "Cozy Apartment",
    location: "Wattala, Gampaha",
    moveInDate: "2027-01-15",
    occupants: 2,
    submittedDate: "2026-12-22",
    status: "Rejected",
  },
  {
    id: "APP-004",
    tenant: "Sahan Jayawardena",
    email: "sahan@example.com",
    property: "Residential House",
    location: "Kurunegala",
    moveInDate: "2027-02-15",
    occupants: 3,
    submittedDate: "2026-12-24",
    status: "Pending",
  },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  Approved: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-red-50 text-red-700",
};

function AdminApplications() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        application.id.toLowerCase().includes(searchValue) ||
        application.tenant.toLowerCase().includes(searchValue) ||
        application.email.toLowerCase().includes(searchValue) ||
        application.property.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const counts = {
    total: applications.length,
    pending: applications.filter(
      (application) => application.status === "Pending"
    ).length,
    approved: applications.filter(
      (application) => application.status === "Approved"
    ).length,
    rejected: applications.filter(
      (application) => application.status === "Rejected"
    ).length,
  };

  const summaryCards = [
    {
      label: "Total Applications",
      value: counts.total,
      icon: FileText,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Pending Review",
      value: counts.pending,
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
      label: "Rejected",
      value: counts.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <DashboardLayout title="Applications">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Rental Applications
        </h2>
        <p className="mt-2 text-sm text-[#968B8D]">
          Monitor and review rental applications submitted by tenants.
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
        <div className="flex flex-col gap-4 border-b border-[#F0EBE6] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-bold text-[#482D3F]">
              All Applications
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Search and manage tenant applications.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search applications..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#A99FA0] sm:w-48"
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
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">Application</th>
                <th className="px-6 py-4 font-semibold">Tenant</th>
                <th className="px-6 py-4 font-semibold">Property</th>
                <th className="px-6 py-4 font-semibold">Move-in Date</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE6]">
              {filteredApplications.map((application) => (
                <tr
                  key={application.id}
                  className="transition hover:bg-[#FCFAF8]"
                >
                  <td className="px-6 py-5">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {application.id}
                    </p>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      {application.submittedDate}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {application.tenant}
                    </p>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      {application.email}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="text-sm font-medium text-[#482D3F]">
                      {application.property}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                      <MapPin size={12} />
                      {application.location}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm text-[#685563]">
                      <CalendarDays size={15} />
                      {application.moveInDate}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-[#968B8D]">
                      <Users size={13} />
                      {application.occupants} occupants
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[application.status]}`}>
                      {application.status}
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

        {filteredApplications.length === 0 && (
          <div className="px-5 py-16 text-center">
            <FileText
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />
            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No applications found
            </h4>
            <p className="mt-1 text-sm text-[#968B8D]">
              Try changing your search or status filter.
            </p>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default AdminApplications;
