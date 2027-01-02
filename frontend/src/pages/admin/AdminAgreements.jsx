
import { useEffect, useMemo, useState } from "react";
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
  RefreshCw,
  X,
  FileText,
  MapPin,
  Mail,
  Phone,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusLabels = {
  pending_tenant: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  terminated: "Terminated",
  expired: "Expired",
};

const statusStyles = {
  pending_tenant: "bg-amber-50 text-amber-700",
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  terminated: "bg-orange-50 text-orange-700",
  expired: "bg-gray-100 text-gray-600",
};

const statusOptions = [
  "pending_tenant",
  "accepted",
  "rejected",
  "terminated",
  "expired",
];

const formatCurrency = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-LK")}`;

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatAddress = (address) => {
  if (!address) return "Address unavailable";

  if (typeof address === "string") return address;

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

const getAgreementReference = (id) =>
  id ? `AGR-${id.slice(-6).toUpperCase()}` : "N/A";

function AdminAgreements() {
  const [agreements, setAgreements] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [counts, setCounts] = useState({
    total: 0,
    accepted: 0,
    pending: 0,
    expired: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedAgreement, setSelectedAgreement] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchAgreements = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const response = await api.get("/admin/agreements", {
        params: {
          page: 1,
          limit: 50,
        },
      });

      const agreementList = response.data.agreements || [];

      setAgreements(agreementList);

      const statusResults = await Promise.allSettled(
        statusOptions.map((status) =>
          api.get("/admin/agreements", {
            params: {
              status,
              page: 1,
              limit: 1,
            },
          })
        )
      );

      const statusCounts = {};

      statusResults.forEach((result, index) => {
        if (result.status === "fulfilled") {
          statusCounts[statusOptions[index]] =
            result.value.data.totalAgreements || 0;
        } else {
          statusCounts[statusOptions[index]] = 0;
        }
      });

      setCounts({
        total: response.data.totalAgreements || 0,
        accepted: statusCounts.accepted || 0,
        pending: statusCounts.pending_tenant || 0,
        expired: statusCounts.expired || 0,
      });
    } catch (error) {
      console.error("Fetch Agreements Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load rental agreements"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAgreements();
  }, []);

  const filteredAgreements = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return agreements.filter((agreement) => {
      const tenant = agreement.tenant || {};
      const owner = agreement.owner || {};
      const property = agreement.property || {};

      const searchableValues = [
        agreement._id,
        getAgreementReference(agreement._id),
        tenant.name,
        tenant.email,
        owner.name,
        owner.email,
        property.title,
        formatAddress(property.address),
      ];

      const matchesSearch = searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(searchValue)
      );

      const matchesStatus =
        statusFilter === "All" ||
        agreement.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [agreements, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const totalPages = Math.ceil(
    filteredAgreements.length / itemsPerPage
  );

  const paginatedAgreements = filteredAgreements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const summaryCards = [
    {
      label: "Total Agreements",
      value: counts.total,
      icon: FileCheck,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Accepted Agreements",
      value: counts.accepted,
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

  const handleViewAgreement = async (agreementId) => {
    try {
      setDetailsLoading(true);
      setSelectedAgreement(null);

      const response = await api.get(
        `/admin/agreements/${agreementId}`
      );

      setSelectedAgreement(response.data.agreement);
    } catch (error) {
      console.error("Agreement Details Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load agreement details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchAgreements(false);
  };

  return (
    <DashboardLayout title="Agreements">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Rental Agreements
          </h2>
          <p className="mt-2 text-sm text-[#968B8D]">
            View and monitor rental agreements across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE2DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#685563] transition hover:bg-[#FAF8F5] disabled:opacity-60"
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
              <SlidersHorizontal
                size={17}
                className="text-[#968B8D]"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Statuses</option>

                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center px-5 py-20">
            <LoaderCircle
              size={35}
              className="animate-spin text-[#C66B50]"
            />

            <p className="mt-4 text-sm text-[#968B8D]">
              Loading rental agreements...
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-[#FAF8F5]">
                  <tr className="text-xs text-[#968B8D]">
                    <th className="px-6 py-4 font-semibold">
                      Agreement
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Tenant / Owner
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Property
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Rent Amount
                    </th>
                    <th className="px-6 py-4 font-semibold">
                      Duration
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
                  {paginatedAgreements.map((agreement) => {
                    const tenant = agreement.tenant || {};
                    const owner = agreement.owner || {};
                    const property = agreement.property || {};

                    return (
                      <tr
                        key={agreement._id}
                        className="transition hover:bg-[#FCFAF8]"
                      >
                        <td className="px-6 py-5">
                          <p className="text-sm font-semibold text-[#482D3F]">
                            {getAgreementReference(agreement._id)}
                          </p>

                          <p className="mt-1 text-xs text-[#968B8D]">
                            Deposit:{" "}
                            {formatCurrency(agreement.securityDeposit)}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                            <UserRound size={14} />
                            {tenant.name || "Unknown Tenant"}
                          </p>

                          <p className="mt-2 text-xs text-[#968B8D]">
                            Owner: {owner.name || "Unknown Owner"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                            <Building2 size={15} />
                            {property.title || "Property unavailable"}
                          </p>

                          <p className="mt-1 text-xs text-[#968B8D]">
                            {formatAddress(property.address)}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-1 text-sm font-semibold text-[#482D3F]">
                            <Banknote size={15} />
                            {formatCurrency(agreement.rentAmount)}
                          </p>

                          <p className="mt-1 text-xs text-[#968B8D]">
                            Per {agreement.rentFrequency || "month"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-2 text-xs text-[#685563]">
                            <CalendarDays size={14} />
                            {formatDate(agreement.startDate)}
                          </p>

                          <p className="mt-2 text-xs text-[#968B8D]">
                            To: {formatDate(agreement.endDate)}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              statusStyles[agreement.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {statusLabels[agreement.status] ||
                              agreement.status}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              handleViewAgreement(agreement._id)
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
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

            {filteredAgreements.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-[#F0EBE6] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#968B8D]">
                  Showing{" "}
                  {Math.min(
                    (currentPage - 1) * itemsPerPage + 1,
                    filteredAgreements.length
                  )}
                  {" - "}
                  {Math.min(
                    currentPage * itemsPerPage,
                    filteredAgreements.length
                  )}{" "}
                  of {filteredAgreements.length} agreements
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => page - 1)
                    }
                    className="rounded-lg border border-[#EAE2DC] px-3 py-2 text-xs font-semibold text-[#685563] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-2 text-xs font-medium text-[#685563]">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((page) => page + 1)
                    }
                    className="rounded-lg border border-[#EAE2DC] px-3 py-2 text-xs font-semibold text-[#685563] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {(detailsLoading || selectedAgreement) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {detailsLoading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <LoaderCircle
                  size={36}
                  className="animate-spin text-[#C66B50]"
                />

                <p className="mt-4 text-sm text-[#968B8D]">
                  Loading agreement details...
                </p>
              </div>
            ) : selectedAgreement ? (
              <>
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F0EBE6] bg-white px-6 py-5">
                  <div>
                    <h3 className="text-lg font-bold text-[#482D3F]">
                      Agreement Details
                    </h3>

                    <p className="mt-1 text-xs text-[#968B8D]">
                      {getAgreementReference(selectedAgreement._id)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedAgreement(null)}
                    className="rounded-lg p-2 text-[#968B8D] transition hover:bg-[#F5EFE6] hover:text-[#482D3F]"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#685563]">
                      Agreement Status
                    </span>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-semibold ${
                        statusStyles[selectedAgreement.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {statusLabels[selectedAgreement.status] ||
                        selectedAgreement.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="text-xs text-[#968B8D]">
                        Rent Amount
                      </p>
                      <p className="mt-2 text-xl font-bold text-[#482D3F]">
                        {formatCurrency(selectedAgreement.rentAmount)}
                      </p>
                      <p className="mt-1 text-xs text-[#968B8D]">
                        Per {selectedAgreement.rentFrequency}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="text-xs text-[#968B8D]">
                        Security Deposit
                      </p>
                      <p className="mt-2 text-xl font-bold text-[#482D3F]">
                        {formatCurrency(selectedAgreement.securityDeposit)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="text-xs text-[#968B8D]">
                        Start Date
                      </p>
                      <p className="mt-2 font-semibold text-[#482D3F]">
                        {formatDate(selectedAgreement.startDate)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="text-xs text-[#968B8D]">
                        End Date
                      </p>
                      <p className="mt-2 font-semibold text-[#482D3F]">
                        {formatDate(selectedAgreement.endDate)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <UserRound size={17} />
                      Tenant Information
                    </h4>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="font-semibold text-[#482D3F]">
                        {selectedAgreement.tenant?.name || "N/A"}
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                        <Mail size={14} />
                        {selectedAgreement.tenant?.email || "N/A"}
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                        <Phone size={14} />
                        {selectedAgreement.tenant?.phone || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <UserRound size={17} />
                      Owner Information
                    </h4>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="font-semibold text-[#482D3F]">
                        {selectedAgreement.owner?.name || "N/A"}
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                        <Mail size={14} />
                        {selectedAgreement.owner?.email || "N/A"}
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                        <Phone size={14} />
                        {selectedAgreement.owner?.phone || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <Building2 size={17} />
                      Property Information
                    </h4>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="font-semibold text-[#482D3F]">
                        {selectedAgreement.property?.title || "N/A"}
                      </p>
                      <p className="mt-2 text-sm capitalize text-[#968B8D]">
                        {selectedAgreement.property?.propertyType || "N/A"}
                      </p>
                      <p className="mt-2 flex items-start gap-2 text-sm text-[#968B8D]">
                        <MapPin size={15} className="mt-0.5 shrink-0" />
                        {formatAddress(selectedAgreement.property?.address)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <FileText size={17} />
                      Agreement Terms
                    </h4>

                    <div className="whitespace-pre-wrap rounded-xl border border-[#EAE2DC] bg-[#FAF8F5] p-4 text-sm leading-6 text-[#685563]">
                      {selectedAgreement.terms || "No terms provided."}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 font-bold text-[#482D3F]">
                      Tenant Response
                    </h4>

                    <div className="rounded-xl border border-[#EAE2DC] p-4 text-sm text-[#685563]">
                      {selectedAgreement.tenantResponse ||
                        "No response provided."}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 font-bold text-[#482D3F]">
                      Rental Application Information
                    </h4>

                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="text-sm text-[#685563]">
                        <span className="font-semibold">
                          Move-in Date:
                        </span>{" "}
                        {formatDate(
                          selectedAgreement.rentalApplication?.moveInDate
                        )}
                      </p>

                      <p className="mt-2 text-sm text-[#685563]">
                        <span className="font-semibold">
                          Occupants:
                        </span>{" "}
                        {selectedAgreement.rentalApplication?.numberOfOccupants ??
                          "N/A"}
                      </p>

                      <p className="mt-2 text-sm font-semibold text-[#685563]">
                        Application Message:
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#968B8D]">
                        {selectedAgreement.rentalApplication?.message ||
                          "No application message."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Accepted At
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#482D3F]">
                        {formatDate(selectedAgreement.acceptedAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Rejected At
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#482D3F]">
                        {formatDate(selectedAgreement.rejectedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#F0EBE6] pt-4">
                    <p className="text-xs text-[#968B8D]">
                      Created At: {formatDate(selectedAgreement.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#F0EBE6] px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedAgreement(null)}
                    className="rounded-xl bg-[#482D3F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#604054]"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminAgreements;
