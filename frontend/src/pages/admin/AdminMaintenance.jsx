
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  MapPin,
  RefreshCw,
  X,
  Mail,
  Phone,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  submitted: "bg-amber-50 text-amber-700",
  under_review: "bg-blue-50 text-blue-700",
  approved: "bg-emerald-50 text-emerald-700",
  in_progress: "bg-[#F5EFE6] text-[#A85C49]",
  resolved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  closed: "bg-gray-100 text-gray-600",
};

const priorityStyles = {
  urgent: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-gray-100 text-gray-600",
};

const formatLabel = (value) => {
  if (!value) return "N/A";

  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

const getDisplayId = (id) => {
  if (!id) return "N/A";
  return `MNT-${id.slice(-6).toUpperCase()}`;
};

function AdminMaintenance() {
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0,
  });

  const fetchMaintenanceRequests = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [allResponse, submittedResponse, progressResponse, resolvedResponse] =
        await Promise.all([
          api.get("/admin/maintenance-requests?limit=50"),
          api.get("/admin/maintenance-requests?status=submitted&limit=1"),
          api.get("/admin/maintenance-requests?status=in_progress&limit=1"),
          api.get("/admin/maintenance-requests?status=resolved&limit=1"),
        ]);

      const requests =
        allResponse.data.maintenanceRequests || [];

      setMaintenanceRequests(requests);

      setCounts({
        total: allResponse.data.total || 0,
        submitted: submittedResponse.data.total || 0,
        inProgress: progressResponse.data.total || 0,
        resolved: resolvedResponse.data.total || 0,
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load maintenance requests.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMaintenanceRequests();
  }, [fetchMaintenanceRequests]);

  const filteredRequests = useMemo(() => {
    return maintenanceRequests.filter((request) => {
      const searchValue = search.trim().toLowerCase();

      const tenantName = request.tenant?.name || "";
      const propertyTitle = request.property?.title || "";
      const category = request.category || "";
      const location = formatAddress(request.property?.address);
      const requestId = request._id || "";

      const matchesSearch =
        !searchValue ||
        requestId.toLowerCase().includes(searchValue) ||
        getDisplayId(requestId).toLowerCase().includes(searchValue) ||
        tenantName.toLowerCase().includes(searchValue) ||
        propertyTitle.toLowerCase().includes(searchValue) ||
        category.toLowerCase().includes(searchValue) ||
        location.toLowerCase().includes(searchValue) ||
        (request.title || "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || request.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || request.priority === priorityFilter;

      const matchesCategory =
        categoryFilter === "All" || request.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory
      );
    });
  }, [
    maintenanceRequests,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
  ]);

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

  const handleViewRequest = async (id) => {
    try {
      setDetailsLoading(true);
      setSelectedRequest(null);

      const response = await api.get(
        `/admin/maintenance-requests/${id}`
      );

      setSelectedRequest(response.data.maintenanceRequest);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to load maintenance request details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchMaintenanceRequests(false);
  };

  return (
    <DashboardLayout title="Maintenance">
      <div className="mb-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#482D3F]">
              Maintenance Requests
            </h2>
            <p className="mt-2 text-sm text-[#968B8D]">
              Monitor property maintenance requests and their progress.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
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
        <div className="flex flex-col gap-4 border-b border-[#F0EBE6] p-5 sm:p-6">
          <div>
            <h3 className="font-bold text-[#482D3F]">
              All Maintenance Requests
            </h3>
            <p className="mt-1 text-xs text-[#968B8D]">
              Review reported issues and maintenance priorities.
            </p>
          </div>

          <div className="flex flex-col gap-3 xl:flex-row">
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
                {[
                  "submitted",
                  "under_review",
                  "approved",
                  "in_progress",
                  "resolved",
                  "rejected",
                  "closed",
                ].map((status) => (
                  <option key={status} value={status}>
                    {formatLabel(status)}
                  </option>
                ))}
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
                {["urgent", "high", "medium", "low"].map((priority) => (
                  <option key={priority} value={priority}>
                    {formatLabel(priority)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Wrench size={17} className="text-[#968B8D]" />
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Categories</option>
                {[
                  "plumbing",
                  "electrical",
                  "structural",
                  "appliance",
                  "cleaning",
                  "pest_control",
                  "other",
                ].map((category) => (
                  <option key={category} value={category}>
                    {formatLabel(category)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => fetchMaintenanceRequests()}
              className="ml-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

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
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <RefreshCw
                      size={25}
                      className="mx-auto animate-spin text-[#A85C49]"
                    />
                    <p className="mt-3 text-sm text-[#968B8D]">
                      Loading maintenance requests...
                    </p>
                  </td>
                </tr>
              ) : filteredRequests.length > 0 ? (
                filteredRequests.map((request) => {
                  const requestId = request._id || "";

                  return (
                    <tr
                      key={requestId}
                      className="transition hover:bg-[#FCFAF8]"
                    >
                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-[#482D3F]">
                          {getDisplayId(requestId)}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                          <CalendarDays size={13} />
                          {formatDate(request.createdAt)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                          <UserRound size={14} />
                          {request.tenant?.name || "Unknown tenant"}
                        </p>
                        <p className="mt-1 text-xs text-[#968B8D]">
                          {request.tenant?.email || "Email unavailable"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                          <Building2 size={15} />
                          {request.property?.title || "Unknown property"}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                          <MapPin size={12} />
                          {formatAddress(request.property?.address)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="text-sm text-[#685563]">
                          {formatLabel(request.category)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            priorityStyles[request.priority] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {formatLabel(request.priority)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[request.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {formatLabel(request.status)}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewRequest(requestId)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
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
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!loading && (
          <div className="border-t border-[#F0EBE6] px-5 py-4 text-xs text-[#968B8D]">
            Showing {filteredRequests.length} of {maintenanceRequests.length} loaded requests
          </div>
        )}
      </section>

      {(selectedRequest || detailsLoading) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F0EBE6] bg-white px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-[#482D3F]">
                  Maintenance Request Details
                </h3>
                <p className="mt-1 text-xs text-[#968B8D]">
                  {selectedRequest
                    ? getDisplayId(selectedRequest._id)
                    : "Loading request details..."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg p-2 text-[#968B8D] transition hover:bg-[#FAF8F5] hover:text-[#482D3F]"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex flex-col items-center py-20">
                <RefreshCw
                  size={28}
                  className="animate-spin text-[#A85C49]"
                />
                <p className="mt-3 text-sm text-[#968B8D]">
                  Loading request details...
                </p>
              </div>
            ) : selectedRequest ? (
              <div className="space-y-6 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[selectedRequest.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {formatLabel(selectedRequest.status)}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      priorityStyles[selectedRequest.priority] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {formatLabel(selectedRequest.priority)} Priority
                  </span>

                  <span className="rounded-full bg-[#F5EFE6] px-3 py-1.5 text-xs font-semibold text-[#A85C49]">
                    {formatLabel(selectedRequest.category)}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-[#482D3F]">
                    {selectedRequest.title || "Maintenance Request"}
                  </h4>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#685563]">
                    {selectedRequest.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#FAF8F5] p-4">
                    <p className="text-xs font-semibold text-[#968B8D]">
                      Submitted Date
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#482D3F]">
                      {formatDateTime(selectedRequest.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FAF8F5] p-4">
                    <p className="text-xs font-semibold text-[#968B8D]">
                      Last Updated
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#482D3F]">
                      {formatDateTime(selectedRequest.updatedAt)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FAF8F5] p-4">
                    <p className="text-xs font-semibold text-[#968B8D]">
                      Resolved Date
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#482D3F]">
                      {formatDate(selectedRequest.resolvedAt)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FAF8F5] p-4">
                    <p className="text-xs font-semibold text-[#968B8D]">
                      Closed Date
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#482D3F]">
                      {formatDate(selectedRequest.closedAt)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-[#EAE2DC] p-4">
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <UserRound size={17} />
                      Tenant Details
                    </h4>
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {selectedRequest.tenant?.name || "N/A"}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                      <Mail size={14} />
                      {selectedRequest.tenant?.email || "N/A"}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                      <Phone size={14} />
                      {selectedRequest.tenant?.phone || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EAE2DC] p-4">
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <UserRound size={17} />
                      Owner Details
                    </h4>
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {selectedRequest.owner?.name || "N/A"}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                      <Mail size={14} />
                      {selectedRequest.owner?.email || "N/A"}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                      <Phone size={14} />
                      {selectedRequest.owner?.phone || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAE2DC] p-4">
                  <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                    <Building2 size={17} />
                    Property Details
                  </h4>
                  <p className="text-sm font-semibold text-[#482D3F]">
                    {selectedRequest.property?.title || "N/A"}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                    <MapPin size={14} />
                    {formatAddress(selectedRequest.property?.address)}
                  </p>
                  {selectedRequest.property?._id && (
                    <p className="mt-2 break-all text-xs text-[#968B8D]">
                      Property ID: {selectedRequest.property._id}
                    </p>
                  )}
                </div>

                {selectedRequest.rentalAgreement && (
                  <div className="rounded-xl border border-[#EAE2DC] p-4">
                    <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                      <FileText size={17} />
                      Rental Agreement
                    </h4>
                    <p className="break-all text-xs text-[#685563]">
                      Agreement ID:{" "}
                      {selectedRequest.rentalAgreement._id || "N/A"}
                    </p>
                    <p className="mt-2 text-sm text-[#685563]">
                      Status:{" "}
                      {formatLabel(selectedRequest.rentalAgreement.status)}
                    </p>
                    <p className="mt-2 text-sm text-[#685563]">
                      Rent:{" "}
                      {selectedRequest.rentalAgreement.rentAmount != null
                        ? `Rs. ${Number(
                            selectedRequest.rentalAgreement.rentAmount
                          ).toLocaleString("en-LK")}`
                        : "N/A"}
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-[#EAE2DC] p-4">
                  <h4 className="mb-3 font-bold text-[#482D3F]">
                    Owner Response
                  </h4>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#685563]">
                    {selectedRequest.ownerResponse ||
                      "No owner response has been added."}
                  </p>
                </div>

                {Array.isArray(selectedRequest.images) &&
                  selectedRequest.images.length > 0 && (
                    <div>
                      <h4 className="mb-3 flex items-center gap-2 font-bold text-[#482D3F]">
                        <ImageIcon size={17} />
                        Attached Images
                      </h4>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {selectedRequest.images.map((image, index) => (
                          <a
                            key={`${image}-${index}`}
                            href={image}
                            target="_blank"
                            rel="noreferrer"
                            className="overflow-hidden rounded-xl border border-[#EAE2DC]"
                          >
                            <img
                              src={image}
                              alt={`Maintenance attachment ${index + 1}`}
                              className="h-36 w-full object-cover transition hover:scale-105"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminMaintenance;
