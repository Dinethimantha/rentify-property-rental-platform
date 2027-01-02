
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  MapPin,
  BedDouble,
  Bath,
  RefreshCw,
  X,
  Check,
  Ban,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";
import toast from "react-hot-toast";

const statusStyles = {
  available: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  rented: "bg-blue-50 text-blue-700",
  rejected: "bg-red-50 text-red-700",
  unavailable: "bg-gray-100 text-gray-600",
};

const formatCurrency = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-LK")}`;

const formatLabel = (value) => {
  if (!value) return "N/A";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getLocation = (address) => {
  if (!address) return "Location not specified";

  if (typeof address === "string") return address;

  return [
    address.city,
    address.district,
    address.province,
  ]
    .filter(Boolean)
    .join(", ") || "Location not specified";
};

const getImage = (property) => {
  const image = property.images?.[0];

  if (typeof image === "string") return image;

  return image?.url || image?.imageUrl || "";
};

function AdminProperties() {
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchProperties = async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/admin/properties", {
        params: {
          limit: 50,
        },
      });

      if (response.data.success) {
        setProperties(response.data.properties || []);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load properties"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const ownerName = property.owner?.name || "";

      const location = getLocation(property.address);

      const matchesSearch = [
        property.title,
        location,
        ownerName,
        property.propertyType,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase())
      );

      const matchesStatus =
        statusFilter === "All" ||
        property.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, statusFilter]);

  const counts = {
    total: properties.length,
    available: properties.filter(
      (property) => property.status === "available"
    ).length,
    pending: properties.filter(
      (property) => property.status === "pending"
    ).length,
    rejected: properties.filter(
      (property) => property.status === "rejected"
    ).length,
  };

  const summaryCards = [
    {
      label: "Total Properties",
      value: counts.total,
      icon: Building2,
      color: "bg-[#F5EFE6] text-[#A85C49]",
    },
    {
      label: "Available",
      value: counts.available,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending Approval",
      value: counts.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Rejected",
      value: counts.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  const handleViewDetails = async (propertyId) => {
    try {
      setDetailsLoading(true);
      setSelectedProperty(null);

      const response = await api.get(
        `/admin/properties/${propertyId}`
      );

      if (response.data.success) {
        setSelectedProperty(response.data.property);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load property details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleApprove = async (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve "${property.title}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await api.patch(
        `/admin/properties/${property._id}/approve`
      );

      if (response.data.success) {
        toast.success("Property approved successfully");
        await fetchProperties(true);

        if (selectedProperty?._id === property._id) {
          setSelectedProperty(response.data.property);
        }
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to approve property"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (property) => {
    const reason = window.prompt(
      "Enter a reason for rejecting this property:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      toast.error("Rejection reason is required");
      return;
    }

    try {
      setActionLoading(true);

      const response = await api.patch(
        `/admin/properties/${property._id}/reject`,
        {
          reason: reason.trim(),
        }
      );

      if (response.data.success) {
        toast.success("Property rejected successfully");
        await fetchProperties(true);

        if (selectedProperty?._id === property._id) {
          setSelectedProperty(response.data.property);
        }
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to reject property"
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout title="Properties">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Property Management
          </h2>

          <p className="mt-2 text-sm text-[#968B8D]">
            View and manage property listings across Rentify.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchProperties(true)}
          disabled={refreshing || loading}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#EAE2DC] bg-white px-4 py-3 text-sm font-semibold text-[#482D3F] transition hover:bg-[#F5EFE6] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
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
        <div className="flex flex-col gap-4 border-b border-[#F0EBE6] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-bold text-[#482D3F]">
              All Properties
            </h3>

            <p className="mt-1 text-xs text-[#968B8D]">
              Manage and review property listings.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-[#EAE2DC] px-3 py-2.5">
              <Search size={17} className="text-[#968B8D]" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search properties..."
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
                <option value="available">Available</option>
                <option value="pending">Pending</option>
                <option value="rented">Rented</option>
                <option value="rejected">Rejected</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <RefreshCw
              size={30}
              className="animate-spin text-[#C66B50]"
            />
            <p className="mt-3 text-sm text-[#968B8D]">
              Loading properties...
            </p>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Building2
              size={35}
              className="mx-auto text-[#C9BDBB]"
            />

            <h4 className="mt-3 font-semibold text-[#482D3F]">
              No properties found
            </h4>

            <p className="mt-1 text-sm text-[#968B8D]">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {filteredProperties.map((property) => {
              const image = getImage(property);

              return (
                <article
                  key={property._id}
                  className="overflow-hidden rounded-2xl border border-[#EAE2DC] transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative h-48 bg-[#F5EFE6]">
                    {image ? (
                      <img
                        src={image}
                        alt={property.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#BBAAA5]">
                        <Building2 size={45} />
                      </div>
                    )}

                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[property.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {formatLabel(property.status)}
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="text-xs font-medium text-[#C66B50]">
                      {formatLabel(property.propertyType)}
                    </p>

                    <h4 className="mt-1 font-bold text-[#482D3F]">
                      {property.title}
                    </h4>

                    <div className="mt-2 flex items-center gap-1 text-xs text-[#968B8D]">
                      <MapPin size={14} />
                      {getLocation(property.address)}
                    </div>

                    <div className="mt-4 flex items-center gap-4 border-b border-[#F0EBE6] pb-4 text-xs text-[#685563]">
                      <span className="flex items-center gap-1">
                        <BedDouble size={15} />
                        {property.bedrooms ?? 0} Beds
                      </span>

                      <span className="flex items-center gap-1">
                        <Bath size={15} />
                        {property.bathrooms ?? 0} Baths
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] text-[#968B8D]">
                          {formatLabel(
                            property.rentFrequency || "monthly"
                          )}{" "}
                          Rent
                        </p>

                        <p className="mt-1 font-bold text-[#482D3F]">
                          {formatCurrency(property.rentAmount)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleViewDetails(property._id)
                        }
                        className="flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </div>

                    <p className="mt-3 text-xs text-[#968B8D]">
                      Owner: {property.owner?.name || "Unknown"}
                    </p>

                    {property.status === "pending" && (
                      <div className="mt-4 flex gap-2 border-t border-[#F0EBE6] pt-4">
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleApprove(property)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <Check size={15} />
                          Approve
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleReject(property)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <Ban size={15} />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {(selectedProperty || detailsLoading) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#EAE2DC] bg-white px-6 py-4">
              <h3 className="font-bold text-[#482D3F]">
                Property Details
              </h3>

              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-lg p-2 text-[#968B8D] transition hover:bg-[#F5EFE6]"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-[250px] items-center justify-center">
                <RefreshCw
                  size={28}
                  className="animate-spin text-[#C66B50]"
                />
              </div>
            ) : selectedProperty && (
              <div className="p-6">
                {getImage(selectedProperty) && (
                  <img
                    src={getImage(selectedProperty)}
                    alt={selectedProperty.title}
                    className="mb-5 h-56 w-full rounded-xl object-cover"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#482D3F]">
                    {selectedProperty.title}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[selectedProperty.status]
                    }`}
                  >
                    {formatLabel(selectedProperty.status)}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#968B8D]">
                  {getLocation(selectedProperty.address)}
                </p>

                <p className="mt-5 text-sm leading-6 text-[#685563]">
                  {selectedProperty.description ||
                    "No description available."}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {[
                    ["Property Type", formatLabel(selectedProperty.propertyType)],
                    ["Rent", formatCurrency(selectedProperty.rentAmount)],
                    ["Security Deposit", formatCurrency(selectedProperty.securityDeposit)],
                    ["Bedrooms", selectedProperty.bedrooms ?? 0],
                    ["Bathrooms", selectedProperty.bathrooms ?? 0],
                    ["Area", selectedProperty.area ? `${selectedProperty.area} sq.ft` : "N/A"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-[#F9F6F2] p-3"
                    >
                      <p className="text-[11px] text-[#968B8D]">
                        {label}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-xl border border-[#EAE2DC] p-4">
                  <h4 className="font-semibold text-[#482D3F]">
                    Owner Information
                  </h4>

                  <p className="mt-3 text-sm text-[#685563]">
                    Name: {selectedProperty.owner?.name || "Unknown"}
                  </p>

                  <p className="mt-2 text-sm text-[#685563]">
                    Email: {selectedProperty.owner?.email || "N/A"}
                  </p>

                  <p className="mt-2 text-sm text-[#685563]">
                    Phone: {selectedProperty.owner?.phone || "N/A"}
                  </p>
                </div>

                {selectedProperty.rejectionReason && (
                  <div className="mt-4 rounded-xl bg-red-50 p-4">
                    <h4 className="text-sm font-semibold text-red-700">
                      Rejection Reason
                    </h4>

                    <p className="mt-2 text-sm text-red-600">
                      {selectedProperty.rejectionReason}
                    </p>
                  </div>
                )}

                {selectedProperty.status === "pending" && (
                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() =>
                        handleApprove(selectedProperty)
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check size={17} />
                      Approve Property
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() =>
                        handleReject(selectedProperty)
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      <Ban size={17} />
                      Reject Property
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminProperties;
