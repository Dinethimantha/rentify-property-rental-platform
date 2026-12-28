
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  Banknote,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const agreements = [
  {
    id: "AGR-001",
    tenant: "Kasun Perera",
    owner: "Nimal Fernando",
    property: "Modern Apartment in Negombo",
    rent: 65000,
    deposit: 130000,
    startDate: "2027-02-01",
    endDate: "2028-01-31",
    status: "Active",
  },
  {
    id: "AGR-002",
    tenant: "Amali Silva",
    owner: "Sahan Jayawardena",
    property: "Luxury Family House",
    rent: 120000,
    deposit: 240000,
    startDate: "2027-03-01",
    endDate: "2028-02-29",
    status: "Pending",
  },
  {
    id: "AGR-003",
    tenant: "Nimal Perera",
    owner: "Kasun Fernando",
    property: "Cozy Apartment",
    rent: 45000,
    deposit: 90000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    status: "Expired",
  },
  {
    id: "AGR-004",
    tenant: "Sahan Silva",
    owner: "Amali Perera",
    property: "Residential House",
    rent: 75000,
    deposit: 75000,
    startDate: "2027-02-15",
    endDate: "2028-02-14",
    status: "Rejected",
  },
];

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Expired: "bg-gray-100 text-gray-600",
  Rejected: "bg-red-50 text-red-700",
};

function AdminAgreements() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredAgreements = useMemo(() => {
    return agreements.filter((agreement) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        agreement.id.toLowerCase().includes(searchValue) ||
        agreement.tenant.toLowerCase().includes(searchValue) ||
        agreement.owner.toLowerCase().includes(searchValue) ||
        agreement.property.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        agreement.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const counts = {
    total: agreements.length,
    active: agreements.filter(
      (agreement) => agreement.status === "Active"
    ).length,
    pending: agreements.filter(
      (agreement) => agreement.status === "Pending"
    ).length,
    expired: agreements.filter(
      (agreement) => agreement.status === "Expired"
    ).length,
  };

  const summaryCards = [
    {
      label: "Total Agreements",
      value: counts.total,
      icon: FileCheck,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Active Agreements",
      value: counts.active,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending",
      value: counts.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Expired",
      value: counts.expired,
      icon: XCircle,
      color: "bg-gray-100 text-gray-600",
    },
  ];

  return (
    <DashboardLayout title="Agreements">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Rental Agreements
        </h2>
        <p className="mt-2 text-sm text-[#968B8D]">
          View and monitor rental agreements across the platform.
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
              All Agreements
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Review rental agreement information.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search agreements..."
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
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Expired">Expired</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">Agreement</th>
                <th className="px-6 py-4 font-semibold">Tenant / Owner</th>
                <th className="px-6 py-4 font-semibold">Property</th>
                <th className="px-6 py-4 font-semibold">Monthly Rent</th>
                <th className="px-6 py-4 font-semibold">Duration</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE6]">
              {filteredAgreements.map((agreement) => (
                <tr
                  key={agreement.id}
                  className="transition hover:bg-[#FCFAF8]"
                >
                  <td className="px-6 py-5">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {agreement.id}
                    </p>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      Deposit: Rs. {agreement.deposit.toLocaleString("en-LK")}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <UserRound size={14} />
                      {agreement.tenant}
                    </p>
                    <p className="mt-2 text-xs text-[#968B8D]">
                      Owner: {agreement.owner}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <Building2 size={15} />
                      {agreement.property}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-1 text-sm font-semibold text-[#482D3F]">
                      <Banknote size={15} />
                      Rs. {agreement.rent.toLocaleString("en-LK")}
                    </p>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      Per month
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-xs text-[#685563]">
                      <CalendarDays size={14} />
                      {agreement.startDate}
                    </p>
                    <p className="mt-2 text-xs text-[#968B8D]">
                      To: {agreement.endDate}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[agreement.status]}`}>
                      {agreement.status}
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

        {filteredAgreements.length === 0 && (
          <div className="px-5 py-16 text-center">
            <FileCheck
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />
            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No agreements found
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

export default AdminAgreements;
