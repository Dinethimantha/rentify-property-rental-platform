
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  CreditCard,
  Clock,
  AlertCircle,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  Banknote,
  RefreshCw,
  X,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  paid: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  submitted: "bg-blue-50 text-blue-700",
  overdue: "bg-red-50 text-red-700",
  rejected: "bg-gray-100 text-gray-600",
};

const statusLabels = {
  paid: "Paid",
  pending: "Pending",
  submitted: "Submitted",
  overdue: "Overdue",
  rejected: "Rejected",
};

const formatCurrency = (amount) => {
  return `Rs. ${Number(amount || 0).toLocaleString("en-LK")}`;
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatPeriod = (start, end) => {
  if (!start || !end) return "Not available";

  return `${formatDate(start)} - ${formatDate(end)}`;
};

const formatMethod = (method) => {
  const methods = {
    bank_transfer: "Bank Transfer",
    cash: "Cash",
    online: "Online",
  };

  return methods[method] || "Not specified";
};

const formatAddress = (address) => {
  if (!address) return "Address unavailable";

  if (typeof address === "string") {
    return address;
  }

  if (typeof address === "object") {
    return [
      address.street,
      address.city,
      address.district,
      address.province,
      address.country,
    ]
      .filter(Boolean)
      .join(", ") || "Address unavailable";
  }

  return "Address unavailable";
};

function AdminRentPayments() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [counts, setCounts] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    submitted: 0,
    overdue: 0,
    rejected: 0,
    totalCollected: 0,
  });

  const fetchPayments = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [
        allResponse,
        paidResponse,
        pendingResponse,
        submittedResponse,
        overdueResponse,
        rejectedResponse,
      ] = await Promise.all([
        api.get("/admin/rent-payments?limit=50"),
        api.get("/admin/rent-payments?status=paid&limit=50"),
        api.get("/admin/rent-payments?status=pending&limit=1"),
        api.get("/admin/rent-payments?status=submitted&limit=1"),
        api.get("/admin/rent-payments?status=overdue&limit=1"),
        api.get("/admin/rent-payments?status=rejected&limit=1"),
      ]);

      const allPayments = allResponse.data.payments || [];
      const paidPayments = paidResponse.data.payments || [];

      setPayments(allPayments);

      setCounts({
        total: allResponse.data.totalPayments || 0,
        paid: paidResponse.data.totalPayments || 0,
        pending: pendingResponse.data.totalPayments || 0,
        submitted: submittedResponse.data.totalPayments || 0,
        overdue: overdueResponse.data.totalPayments || 0,
        rejected: rejectedResponse.data.totalPayments || 0,
        totalCollected: paidPayments.reduce(
          (total, payment) => total + Number(payment.amount || 0),
          0
        ),
      });
    } catch (err) {
      console.error("Fetch Admin Rent Payments Error:", err);

      const message =
        err.response?.data?.message ||
        "Failed to load rent payment records";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filteredPayments = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const tenantName = payment.tenant?.name || "";
      const propertyName = payment.property?.title || "";
      const ownerName = payment.owner?.name || "";
      const reference = payment.transactionReference || "";
      const paymentId = payment._id || "";

      const matchesSearch =
        paymentId.toLowerCase().includes(searchValue) ||
        tenantName.toLowerCase().includes(searchValue) ||
        propertyName.toLowerCase().includes(searchValue) ||
        ownerName.toLowerCase().includes(searchValue) ||
        reference.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || payment.status === statusFilter;

      const matchesMethod =
        methodFilter === "All" || payment.paymentMethod === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, search, statusFilter, methodFilter]);

  const handleViewPayment = async (paymentId) => {
    try {
      setDetailsLoading(true);
      setSelectedPayment(null);

      const response = await api.get(
        `/admin/rent-payments/${paymentId}`
      );

      setSelectedPayment(response.data.payment);
    } catch (err) {
      console.error("Fetch Payment Details Error:", err);

      toast.error(
        err.response?.data?.message ||
        "Failed to retrieve payment details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const summaryCards = [
    {
      label: "Total Payments",
      value: counts.total,
      icon: CreditCard,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Collected Revenue",
      value: formatCurrency(counts.totalCollected),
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
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Rent Payments
          </h2>
          <p className="mt-2 text-sm text-[#968B8D]">
            Monitor rental payments and payment activity across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchPayments(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE2DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#685563] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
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

                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.color}`}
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
              <SlidersHorizontal
                size={17}
                className="text-[#968B8D]"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="submitted">Submitted</option>
                <option value="overdue">Overdue</option>
                <option value="rejected">Rejected</option>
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
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="online">Online</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center px-5 py-20">
            <LoaderCircle
              size={35}
              className="animate-spin text-[#A85C49]"
            />
            <p className="mt-4 text-sm text-[#968B8D]">
              Loading payment records...
            </p>
          </div>
        ) : error ? (
          <div className="px-5 py-16 text-center">
            <AlertCircle
              size={35}
              className="mx-auto text-red-400"
            />

            <h4 className="mt-3 font-semibold text-[#482D3F]">
              Unable to load payments
            </h4>

            <p className="mt-1 text-sm text-[#968B8D]">
              {error}
            </p>

            <button
              type="button"
              onClick={() => fetchPayments()}
              className="mt-5 rounded-xl bg-[#482D3F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#624258]"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-[#FAF8F5]">
                  <tr className="text-xs text-[#968B8D]">
                    <th className="px-6 py-4 font-semibold">
                      Payment
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Tenant
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Property
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Billing Period
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Amount
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Method
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EBE6]">
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="transition hover:bg-[#FCFAF8]"
                    >
                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-[#482D3F]">
                          {payment._id?.slice(-8).toUpperCase()}
                        </p>

                        <p className="mt-1 text-xs text-[#968B8D]">
                          {formatDate(payment.paymentDate || payment.createdAt)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                          <UserRound size={14} />
                          {payment.tenant?.name || "Unknown Tenant"}
                        </p>

                        <p className="mt-1 text-xs text-[#968B8D]">
                          Ref: {payment.transactionReference || "Not provided"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                          <Building2 size={15} />
                          {payment.property?.title || "Unknown Property"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm text-[#685563]">
                          <CalendarDays size={15} />
                          {formatPeriod(
                            payment.billingPeriodStart,
                            payment.billingPeriodEnd
                          )}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-bold text-[#482D3F]">
                          {formatCurrency(payment.amount)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="text-xs font-medium text-[#685563]">
                          {formatMethod(payment.paymentMethod)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[payment.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {statusLabels[payment.status] || payment.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewPayment(payment._id)}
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

            <div className="flex flex-col gap-2 border-t border-[#F0EBE6] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#968B8D]">
                Showing {filteredPayments.length} of {payments.length} loaded records
              </p>

              <p className="text-xs text-[#968B8D]">
                Total database records: {counts.total}
              </p>
            </div>
          </>
        )}
      </section>

      {(selectedPayment || detailsLoading) && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!detailsLoading) setSelectedPayment(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {detailsLoading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <LoaderCircle
                  size={38}
                  className="animate-spin text-[#A85C49]"
                />
                <p className="mt-4 text-sm text-[#968B8D]">
                  Loading payment details...
                </p>
              </div>
            ) : selectedPayment ? (
              <>
                <div className="flex items-center justify-between border-b border-[#F0EBE6] p-5 sm:p-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#482D3F]">
                      Payment Details
                    </h3>

                    <p className="mt-1 text-xs text-[#968B8D]">
                      Payment ID: {selectedPayment._id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPayment(null)}
                    className="rounded-lg p-2 text-[#968B8D] transition hover:bg-[#F5EFE6] hover:text-[#482D3F]"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6 p-5 sm:p-6">
                  <div className="rounded-2xl bg-[#FAF8F5] p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm text-[#968B8D]">
                          Payment Amount
                        </p>

                        <h2 className="mt-2 text-3xl font-bold text-[#482D3F]">
                          {formatCurrency(selectedPayment.amount)}
                        </h2>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                          statusStyles[selectedPayment.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {selectedPayment.status === "paid" ? (
                          <CheckCircle2 size={15} />
                        ) : selectedPayment.status === "rejected" ? (
                          <XCircle size={15} />
                        ) : (
                          <Clock size={15} />
                        )}

                        {statusLabels[selectedPayment.status] ||
                          selectedPayment.status}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-4 flex items-center gap-2 font-bold text-[#482D3F]">
                      <UserRound size={18} />
                      Tenant Information
                    </h4>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-[#968B8D]">Name</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.tenant?.name || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Email</p>
                        <p className="mt-1 break-all text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.tenant?.email || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Phone</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.tenant?.phone || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#F0EBE6] pt-5">
                    <h4 className="mb-4 flex items-center gap-2 font-bold text-[#482D3F]">
                      <Building2 size={18} />
                      Property & Owner Information
                    </h4>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-[#968B8D]">Property</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.property?.title || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Address</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatAddress(selectedPayment.property?.address)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Owner</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.owner?.name || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Owner Email</p>
                        <p className="mt-1 break-all text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.owner?.email || "Not available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#F0EBE6] pt-5">
                    <h4 className="mb-4 flex items-center gap-2 font-bold text-[#482D3F]">
                      <FileText size={18} />
                      Transaction Information
                    </h4>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Payment Method
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatMethod(selectedPayment.paymentMethod)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Transaction Reference
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-[#482D3F]">
                          {selectedPayment.transactionReference || "Not provided"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Billing Period
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatPeriod(
                            selectedPayment.billingPeriodStart,
                            selectedPayment.billingPeriodEnd
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Due Date</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatDate(selectedPayment.dueDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Payment Date</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatDate(selectedPayment.paymentDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">Verified At</p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatDate(selectedPayment.verifiedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedPayment.ownerResponse && (
                    <div className="rounded-xl border border-[#EAE2DC] bg-[#FAF8F5] p-4">
                      <p className="text-xs font-semibold text-[#968B8D]">
                        Owner Response
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm text-[#482D3F]">
                        {selectedPayment.ownerResponse}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end border-t border-[#F0EBE6] pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(null)}
                      className="rounded-xl bg-[#482D3F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#624258]"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminRentPayments;
