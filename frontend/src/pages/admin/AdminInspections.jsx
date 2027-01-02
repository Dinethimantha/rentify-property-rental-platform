
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  CalendarClock,
  Eye,
  CalendarDays,
  UserRound,
  Building2,
  MapPin,
  X,
  RefreshCw,
  Mail,
  Phone,
  FileText,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  requested: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rescheduled: "bg-blue-50 text-blue-700",
  rejected: "bg-red-50 text-red-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatType = (type) => formatStatus(type);

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Invalid date";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAddress = (address) => {
  if (!address) return "Location not available";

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
      .join(", ") || "Location not available";
  }

  return "Location not available";
};

const getPersonName = (person) => {
  if (!person) return "N/A";

  if (typeof person === "string") return person;

  return person.name || "N/A";
};

const getPersonEmail = (person) => {
  if (!person || typeof person === "string") return "N/A";

  return person.email || "N/A";
};

const getPersonPhone = (person) => {
  if (!person || typeof person === "string") return "N/A";

  return person.phone || "N/A";
};

function AdminInspections() {
  const [inspections, setInspections] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [counts, setCounts] = useState({
    total: 0,
    requested: 0,
    approved: 0,
    completed: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedInspection, setSelectedInspection] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchInspections = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [
        allResponse,
        requestedResponse,
        approvedResponse,
        completedResponse,
      ] = await Promise.all([
        api.get("/admin/inspections?limit=50"),
        api.get("/admin/inspections?status=requested&limit=1"),
        api.get("/admin/inspections?status=approved&limit=1"),
        api.get("/admin/inspections?status=completed&limit=1"),
      ]);

      const inspectionData = allResponse.data.inspections || [];

      setInspections(inspectionData);

      setCounts({
        total: allResponse.data.total || 0,
        requested: requestedResponse.data.total || 0,
        approved: approvedResponse.data.total || 0,
        completed: completedResponse.data.total || 0,
      });
    } catch (requestError) {
      console.error("Fetch Admin Inspections Error:", requestError);

      const message =
        requestError.response?.data?.message ||
        "Failed to load property inspections.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections]);

  const filteredInspections = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return inspections.filter((inspection) => {
      const tenantName = getPersonName(inspection.tenant);
      const ownerName = getPersonName(inspection.owner);
      const propertyName = inspection.property?.title || "";
      const location = formatAddress(inspection.property?.address);
      const inspectionId = inspection._id || "";

      const matchesSearch =
        inspectionId.toLowerCase().includes(searchValue) ||
        tenantName.toLowerCase().includes(searchValue) ||
        ownerName.toLowerCase().includes(searchValue) ||
        propertyName.toLowerCase().includes(searchValue) ||
        location.toLowerCase().includes(searchValue) ||
        (inspection.purpose || "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || inspection.status === statusFilter;

      const matchesType =
        typeFilter === "All" ||
        inspection.inspectionType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [inspections, search, statusFilter, typeFilter]);

  const handleViewInspection = async (inspectionId) => {
    try {
      setDetailsLoading(true);
      setSelectedInspection(null);

      const response = await api.get(
        `/admin/inspections/${inspectionId}`
      );

      setSelectedInspection(response.data.inspection);
    } catch (requestError) {
      console.error("Get Inspection Details Error:", requestError);

      toast.error(
        requestError.response?.data?.message ||
          "Failed to load inspection details."
      );
    } finally {
      setDetailsLoading(false);
    }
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
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Property Inspections
          </h2>
          <p className="mt-2 text-sm text-[#968B8D]">
            Monitor property inspection requests and scheduled visits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchInspections(false)}
          disabled={refreshing || loading}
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
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#968B8D]">
                    {card.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-[#482D3F]">
                    {loading ? "..." : card.value}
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
                <option value="requested">Requested</option>
                <option value="approved">Approved</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="rejected">Rejected</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <ClipboardCheck
                size={17}
                className="text-[#968B8D]"
              />
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Types</option>
                <option value="routine">Routine</option>
                <option value="move_in">Move In</option>
                <option value="move_out">Move Out</option>
                <option value="maintenance">Maintenance</option>
                <option value="follow_up">Follow Up</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchInspections()}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-[#FAF8F5]">
              <tr className="text-xs text-[#968B8D]">
                <th className="px-6 py-4 font-semibold">
                  Inspection
                </th>
                <th className="px-6 py-4 font-semibold">
                  Tenant / Owner
                </th>
                <th className="px-6 py-4 font-semibold">
                  Property
                </th>
                <th className="px-6 py-4 font-semibold">
                  Type
                </th>
                <th className="px-6 py-4 font-semibold">
                  Schedule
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
                    colSpan="7"
                    className="px-6 py-16 text-center text-sm text-[#968B8D]"
                  >
                    Loading property inspections...
                  </td>
                </tr>
              ) : (
                filteredInspections.map((inspection) => (
                  <tr
                    key={inspection._id}
                    className="transition hover:bg-[#FCFAF8]"
                  >
                    <td className="px-6 py-5">
                      <p className="text-sm font-semibold text-[#482D3F]">
                        {inspection._id}
                      </p>
                      <p className="mt-1 text-xs text-[#968B8D]">
                        Created: {formatDate(inspection.createdAt)}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                        <UserRound size={14} />
                        {getPersonName(inspection.tenant)}
                      </p>
                      <p className="mt-2 text-xs text-[#968B8D]">
                        Owner: {getPersonName(inspection.owner)}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="flex items-center gap-2 text-sm font-medium text-[#482D3F]">
                        <Building2 size={15} />
                        {inspection.property?.title || "N/A"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#968B8D]">
                        <MapPin size={12} />
                        {formatAddress(inspection.property?.address)}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <span className="text-sm text-[#685563]">
                        {formatType(inspection.inspectionType)}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <p className="flex items-center gap-2 text-xs text-[#685563]">
                        <CalendarDays size={14} />
                        {formatDate(inspection.scheduledDate)}
                      </p>
                      <p className="mt-2 text-xs text-[#968B8D]">
                        {inspection.timeSlot || "Time not specified"}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[inspection.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatStatus(inspection.status)}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          handleViewInspection(inspection._id)
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredInspections.length === 0 && !error && (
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

        {!loading && inspections.length > 0 && (
          <div className="border-t border-[#F0EBE6] px-6 py-4 text-xs text-[#968B8D]">
            Showing {filteredInspections.length} of {inspections.length} loaded inspections
            {counts.total > inspections.length &&
              ` (${counts.total} total records in database)`}
          </div>
        )}
      </section>

      {(selectedInspection || detailsLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (!detailsLoading) setSelectedInspection(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {detailsLoading ? (
              <div className="px-6 py-20 text-center text-sm text-[#968B8D]">
                Loading inspection details...
              </div>
            ) : selectedInspection && (
              <>
                <div className="sticky top-0 flex items-center justify-between border-b border-[#F0EBE6] bg-white px-6 py-5">
                  <div>
                    <h3 className="text-lg font-bold text-[#482D3F]">
                      Inspection Details
                    </h3>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      {selectedInspection._id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedInspection(null)}
                    className="rounded-lg p-2 text-[#968B8D] transition hover:bg-[#F5EFE6] hover:text-[#482D3F]"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6 p-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[selectedInspection.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {formatStatus(selectedInspection.status)}
                    </span>

                    <span className="rounded-full bg-[#F5EFE6] px-3 py-1.5 text-xs font-semibold text-[#A85C49]">
                      {formatType(selectedInspection.inspectionType)}
                    </span>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                      Inspection Information
                    </h4>

                    <div className="grid gap-4 rounded-xl bg-[#FAF8F5] p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Scheduled Date
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatDate(selectedInspection.scheduledDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Time Slot
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {selectedInspection.timeSlot || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Created At
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatDateTime(selectedInspection.createdAt)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#968B8D]">
                          Updated At
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                          {formatDateTime(selectedInspection.updatedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                      Purpose
                    </h4>
                    <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm leading-6 text-[#685563]">
                      {selectedInspection.purpose || "No purpose provided."}
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                      Property Information
                    </h4>
                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#482D3F]">
                        <Building2 size={16} />
                        {selectedInspection.property?.title || "N/A"}
                      </p>

                      <p className="mt-2 flex items-start gap-2 text-sm text-[#968B8D]">
                        <MapPin size={16} className="mt-0.5 shrink-0" />
                        {formatAddress(selectedInspection.property?.address)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                      Tenant Information
                    </h4>
                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#482D3F]">
                        <UserRound size={16} />
                        {getPersonName(selectedInspection.tenant)}
                      </p>

                      <p className="mt-3 flex items-center gap-2 text-sm text-[#685563]">
                        <Mail size={15} />
                        {getPersonEmail(selectedInspection.tenant)}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                        <Phone size={15} />
                        {getPersonPhone(selectedInspection.tenant)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                      Owner Information
                    </h4>
                    <div className="rounded-xl border border-[#EAE2DC] p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#482D3F]">
                        <UserRound size={16} />
                        {getPersonName(selectedInspection.owner)}
                      </p>

                      <p className="mt-3 flex items-center gap-2 text-sm text-[#685563]">
                        <Mail size={15} />
                        {getPersonEmail(selectedInspection.owner)}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-[#685563]">
                        <Phone size={15} />
                        {getPersonPhone(selectedInspection.owner)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                      Request Information
                    </h4>
                    <div className="rounded-xl bg-[#FAF8F5] p-4">
                      <p className="text-xs text-[#968B8D]">
                        Requested By
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {getPersonName(selectedInspection.requestedBy)}
                      </p>

                      <p className="mt-3 text-xs text-[#968B8D]">
                        Rental Agreement ID
                      </p>
                      <p className="mt-1 break-all text-sm font-medium text-[#685563]">
                        {selectedInspection.rentalAgreement?._id || "N/A"}
                      </p>
                    </div>
                  </div>

                  {selectedInspection.ownerNotes && (
                    <div>
                      <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                        Owner Notes
                      </h4>
                      <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm leading-6 text-[#685563]">
                        {selectedInspection.ownerNotes}
                      </p>
                    </div>
                  )}

                  {selectedInspection.tenantResponse && (
                    <div>
                      <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                        Tenant Response
                      </h4>
                      <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm leading-6 text-[#685563]">
                        {selectedInspection.tenantResponse}
                      </p>
                    </div>
                  )}

                  {selectedInspection.inspectionReport && (
                    <div>
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#482D3F]">
                        <FileText size={16} />
                        Inspection Report
                      </h4>
                      <p className="rounded-xl bg-[#FAF8F5] p-4 text-sm leading-6 text-[#685563]">
                        {selectedInspection.inspectionReport}
                      </p>
                    </div>
                  )}

                  {selectedInspection.findings?.length > 0 && (
                    <div>
                      <h4 className="mb-3 text-sm font-bold text-[#482D3F]">
                        Inspection Findings
                      </h4>
                      <ul className="space-y-2 rounded-xl bg-[#FAF8F5] p-4">
                        {selectedInspection.findings.map((finding, index) => (
                          <li
                            key={`${index}-${finding}`}
                            className="flex gap-2 text-sm text-[#685563]"
                          >
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-[#16A477]"
                            />
                            {finding}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Completed At
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#482D3F]">
                        {formatDateTime(selectedInspection.completedAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#968B8D]">
                        Cancelled At
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#482D3F]">
                        {formatDateTime(selectedInspection.cancelledAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end border-t border-[#F0EBE6] px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setSelectedInspection(null)}
                    className="rounded-xl bg-[#482D3F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#604256]"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminInspections;
