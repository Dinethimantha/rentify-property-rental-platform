
import { useCallback, useEffect, useMemo, useState } from "react";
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
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Building2,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  withdrawn: "bg-gray-100 text-gray-600",
};

const ITEMS_PER_PAGE = 10;

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) {
    return "N/A";
  }

  return `Rs. ${Number(amount).toLocaleString("en-LK")}`;
};

const getLocation = (address) => {
  if (!address) return "Location unavailable";

  if (typeof address === "string") {
    return address;
  }

  return [
    address.city,
    address.district,
    address.province,
  ]
    .filter(Boolean)
    .join(", ") || "Location unavailable";
};

const getDisplayName = (user) => {
  return user?.name || "Unknown";
};

function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchApplications = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [
        allResponse,
        pendingResponse,
        approvedResponse,
        rejectedResponse,
      ] = await Promise.all([
        api.get("/admin/applications", {
          params: { page: 1, limit: 50 },
        }),
        api.get("/admin/applications", {
          params: { status: "pending", page: 1, limit: 1 },
        }),
        api.get("/admin/applications", {
          params: { status: "approved", page: 1, limit: 1 },
        }),
        api.get("/admin/applications", {
          params: { status: "rejected", page: 1, limit: 1 },
        }),
      ]);

      const allApplications = allResponse.data.applications || [];

      setApplications(allApplications);

      setCounts({
        total: allResponse.data.totalApplications || 0,
        pending: pendingResponse.data.totalApplications || 0,
        approved: approvedResponse.data.totalApplications || 0,
        rejected: rejectedResponse.data.totalApplications || 0,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load rental applications"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return applications.filter((application) => {
      const tenant = application.tenant || {};
      const property = application.property || {};

      const matchesSearch =
        !searchValue ||
        String(application._id || "").toLowerCase().includes(searchValue) ||
        getDisplayName(tenant).toLowerCase().includes(searchValue) ||
        String(tenant.email || "").toLowerCase().includes(searchValue) ||
        String(property.title || "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / ITEMS_PER_PAGE)
  );

  const paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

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

  const handleViewApplication = async (applicationId) => {
    try {
      setDetailsLoading(true);
      setSelectedApplication(null);

      const response = await api.get(
        `/admin/applications/${applicationId}`
      );

      setSelectedApplication(response.data.application);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load application details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedApplication(null);
    setDetailsLoading(false);
  };

  const handleRefresh = () => {
    fetchApplications(true);
  };

  return (
    <DashboardLayout title="Applications">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Rental Applications
          </h2>

          <p className="mt-2 text-sm text-[#968B8D]">
            Monitor and review rental applications submitted by tenants.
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
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Withdrawn">Withdrawn</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">
                  Application
                </th>

                <th className="px-6 py-4 font-semibold">
                  Tenant
                </th>

                <th className="px-6 py-4 font-semibold">
                  Property
                </th>

                <th className="px-6 py-4 font-semibold">
                  Move-in Date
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
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-16 text-center text-sm text-[#968B8D]"
                  >
                    Loading applications...
                  </td>
                </tr>
              ) : (
                paginatedApplications.map((application) => {
                  const tenant = application.tenant || {};
                  const property = application.property || {};
                  const status = application.status || "pending";

                  return (
                    <tr
                      key={application._id}
                      className="transition hover:bg-[#FCFAF8]"
                    >
                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-[#482D3F]">
                          {String(application._id).slice(-8).toUpperCase()}
                        </p>

                        <p className="mt-1 text-xs text-[#968B8D]">
                          {formatDate(application.createdAt)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-[#482D3F]">
                          {getDisplayName(tenant)}
                        </p>

                        <p className="mt-1 text-xs text-[#968B8D]">
                          {tenant.email || "No email"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-[#482D3F]">
                          {property.title || "Property unavailable"}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                          <MapPin size={12} />
                          {getLocation(property.address)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm text-[#685563]">
                          <CalendarDays size={15} />
                          {formatDate(application.moveInDate)}
                        </p>

                        <p className="mt-1 flex items-center gap-2 text-xs text-[#968B8D]">
                          <Users size={13} />
                          {application.numberOfOccupants || 0} occupants
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[status] || statusStyles.pending
                          }`}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleViewApplication(application._id)
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredApplications.length === 0 && (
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

        {!loading && filteredApplications.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#F0EBE6] px-5 py-4 sm:flex-row">
            <p className="text-xs text-[#968B8D]">
              Showing{" "}
              {(currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" - "}
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredApplications.length
              )}{" "}
              of {filteredApplications.length} applications
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((previous) => Math.max(1, previous - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE2DC] text-[#685563] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="text-sm font-semibold text-[#482D3F]">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((previous) =>
                    Math.min(totalPages, previous + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE2DC] text-[#685563] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {(selectedApplication || detailsLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={handleCloseModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F0EBE6] bg-white px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-[#482D3F]">
                  Application Details
                </h3>

                <p className="mt-1 text-xs text-[#968B8D]">
                  Complete rental application information
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EFE6] text-[#685563] transition hover:bg-[#EAD8CE]"
              >
                <X size={18} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="px-6 py-20 text-center text-sm text-[#968B8D]">
                Loading application details...
              </div>
            ) : selectedApplication && (
              <div className="space-y-6 p-6">
                <div className="flex flex-col justify-between gap-3 rounded-xl bg-[#FAF8F5] p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-[#968B8D]">
                      Application ID
                    </p>

                    <p className="mt-1 break-all text-sm font-bold text-[#482D3F]">
                      {selectedApplication._id}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[selectedApplication.status] ||
                      statusStyles.pending
                    }`}
                  >
                    {selectedApplication.status?.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-xl border border-[#EAE2DC] p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <User size={18} className="text-[#C66B50]" />

                      <h4 className="font-bold text-[#482D3F]">
                        Tenant Information
                      </h4>
                    </div>

                    <p className="font-semibold text-[#482D3F]">
                      {selectedApplication.tenant?.name || "N/A"}
                    </p>

                    <p className="mt-3 flex items-center gap-2 break-all text-sm text-[#968B8D]">
                      <Mail size={15} />
                      {selectedApplication.tenant?.email || "N/A"}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                      <Phone size={15} />
                      {selectedApplication.tenant?.phone || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EAE2DC] p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Building2 size={18} className="text-[#C66B50]" />

                      <h4 className="font-bold text-[#482D3F]">
                        Owner Information
                      </h4>
                    </div>

                    <p className="font-semibold text-[#482D3F]">
                      {selectedApplication.owner?.name || "N/A"}
                    </p>

                    <p className="mt-3 flex items-center gap-2 break-all text-sm text-[#968B8D]">
                      <Mail size={15} />
                      {selectedApplication.owner?.email || "N/A"}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                      <Phone size={15} />
                      {selectedApplication.owner?.phone || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAE2DC] p-5">
                  <h4 className="mb-4 font-bold text-[#482D3F]">
                    Property Information
                  </h4>

                  <p className="font-semibold text-[#482D3F]">
                    {selectedApplication.property?.title || "N/A"}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm text-[#968B8D]">
                    <MapPin size={15} />
                    {getLocation(selectedApplication.property?.address)}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Property Type
                      </p>

                      <p className="mt-1 text-sm font-semibold capitalize text-[#482D3F]">
                        {selectedApplication.property?.propertyType || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Monthly / Listed Rent
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {formatCurrency(
                          selectedApplication.property?.rentAmount
                        )}
                        {selectedApplication.property?.rentFrequency
                          ? ` / ${selectedApplication.property.rentFrequency}`
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAE2DC] p-5">
                  <h4 className="mb-4 font-bold text-[#482D3F]">
                    Application Information
                  </h4>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Submitted Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {formatDate(selectedApplication.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Move-in Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {formatDate(selectedApplication.moveInDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Number of Occupants
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {selectedApplication.numberOfOccupants || 0}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Reviewed Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {formatDate(selectedApplication.reviewedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#F0EBE6] pt-4">
                    <p className="text-xs text-[#968B8D]">
                      Tenant Message
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#685563]">
                      {selectedApplication.message || "No message provided"}
                    </p>
                  </div>

                  {selectedApplication.ownerResponse && (
                    <div className="mt-5 rounded-lg bg-[#FAF8F5] p-4">
                      <p className="text-xs font-semibold text-[#968B8D]">
                        Owner Response
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#685563]">
                        {selectedApplication.ownerResponse}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminApplications;
