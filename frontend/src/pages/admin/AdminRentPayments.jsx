
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  Banknote,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const payments = [
  {
    id: "PAY-001",
    tenant: "Kasun Perera",
    property: "Modern Apartment in Negombo",
    period: "February 2027",
    amount: 65000,
    method: "Bank Transfer",
    date: "2027-02-01",
    status: "Paid",
    reference: "BT2027001",
  },
  {
    id: "PAY-002",
    tenant: "Amali Silva",
    property: "Luxury Family House",
    period: "March 2027",
    amount: 120000,
    method: "Cash",
    date: "2027-03-02",
    status: "Pending",
    reference: "CASH-002",
  },
  {
    id: "PAY-003",
    tenant: "Nimal Fernando",
    property: "Cozy Apartment",
    period: "January 2027",
    amount: 45000,
    method: "Online",
    date: "2027-01-05",
    status: "Overdue",
    reference: "ONL-003",
  },
  {
    id: "PAY-004",
    tenant: "Sahan Jayawardena",
    property: "Residential House",
    period: "February 2027",
    amount: 75000,
    method: "Bank Transfer",
    date: "2027-02-03",
    status: "Rejected",
    reference: "BT2027004",
  },
];

const statusStyles = {
  Paid: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Overdue: "bg-red-50 text-red-700",
  Rejected: "bg-gray-100 text-gray-600",
};

function AdminRentPayments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        payment.id.toLowerCase().includes(searchValue) ||
        payment.tenant.toLowerCase().includes(searchValue) ||
        payment.property.toLowerCase().includes(searchValue) ||
        payment.reference.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || payment.status === statusFilter;

      const matchesMethod =
        methodFilter === "All" || payment.method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [search, statusFilter, methodFilter]);

  const counts = {
    total: payments.length,
    paid: payments.filter((payment) => payment.status === "Paid").length,
    pending: payments.filter((payment) => payment.status === "Pending").length,
    overdue: payments.filter((payment) => payment.status === "Overdue").length,
  };

  const totalCollected = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + payment.amount, 0);

  const summaryCards = [
    {
      label: "Total Payments",
      value: counts.total,
      icon: CreditCard,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Collected Revenue",
      value: `Rs. ${totalCollected.toLocaleString("en-LK")}`,
      icon: Banknote,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending Payments",
      value: counts.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Overdue Payments",
      value: counts.overdue,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <DashboardLayout title="Rent Payments">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Rent Payments
        </h2>
        <p className="mt-2 text-sm text-[#968B8D]">
          Monitor rental payments and payment activity across the platform.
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
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[#968B8D]">
                    {card.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-[#482D3F]">
                    {card.value}
                  </h3>
                </div>

                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.color}`}>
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
              Payment Records
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Review payment history and transaction details.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search payments..."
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
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <CreditCard size={17} className="text-[#968B8D]" />
              <select
                value={methodFilter}
                onChange={(event) => setMethodFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Methods</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Online">Online</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">Payment</th>
                <th className="px-6 py-4 font-semibold">Tenant</th>
                <th className="px-6 py-4 font-semibold">Property</th>
                <th className="px-6 py-4 font-semibold">Billing Period</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Method</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE6]">
              {filteredPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="transition hover:bg-[#FCFAF8]"
                >
                  <td className="px-6 py-5">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {payment.id}
                    </p>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      {payment.date}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <UserRound size={14} />
                      {payment.tenant}
                    </p>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      Ref: {payment.reference}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                      <Building2 size={15} />
                      {payment.property}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="flex items-center gap-2 text-sm text-[#685563]">
                      <CalendarDays size={15} />
                      {payment.period}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-[#482D3F]">
                      Rs. {payment.amount.toLocaleString("en-LK")}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span className="text-xs font-medium text-[#685563]">
                      {payment.method}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[payment.status]}`}>
                      {payment.status}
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

        {filteredPayments.length === 0 && (
          <div className="px-5 py-16 text-center">
            <CreditCard
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />
            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No payments found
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

export default AdminRentPayments;
