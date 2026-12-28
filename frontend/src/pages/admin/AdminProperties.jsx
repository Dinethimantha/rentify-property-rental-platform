
import { useMemo, useState } from "react";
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
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

const properties = [
  {
    id: 1,
    title: "Modern Apartment in Negombo",
    location: "Negombo, Gampaha",
    type: "Apartment",
    rent: 65000,
    bedrooms: 2,
    bathrooms: 2,
    status: "Available",
    owner: "Kasun Perera",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600",
  },
  {
    id: 2,
    title: "Luxury Family House",
    location: "Colombo 05, Colombo",
    type: "House",
    rent: 120000,
    bedrooms: 4,
    bathrooms: 3,
    status: "Pending",
    owner: "Nimal Fernando",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
  },
  {
    id: 3,
    title: "Cozy Apartment",
    location: "Wattala, Gampaha",
    type: "Apartment",
    rent: 45000,
    bedrooms: 2,
    bathrooms: 1,
    status: "Rented",
    owner: "Amali Silva",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=600",
  },
  {
    id: 4,
    title: "Residential House",
    location: "Kurunegala",
    type: "House",
    rent: 75000,
    bedrooms: 3,
    bathrooms: 2,
    status: "Rejected",
    owner: "Sahan Jayawardena",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=600",
  },
];

const statusStyles = {
  Available: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Rented: "bg-blue-50 text-blue-700",
  Rejected: "bg-red-50 text-red-700",
};

function AdminProperties() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const matchesSearch =
        property.title.toLowerCase().includes(search.toLowerCase()) ||
        property.location.toLowerCase().includes(search.toLowerCase()) ||
        property.owner.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        property.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const counts = {
    total: properties.length,
    available: properties.filter(
      (property) => property.status === "Available"
    ).length,
    pending: properties.filter(
      (property) => property.status === "Pending"
    ).length,
    rejected: properties.filter(
      (property) => property.status === "Rejected"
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

  return (
    <DashboardLayout title="Properties">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Property Management
        </h2>
        <p className="mt-2 text-sm text-[#968B8D]">
          View and manage property listings across Rentify.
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
                onChange={(event) => setSearch(event.target.value)}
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
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full bg-transparent text-sm text-[#685563] outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Pending">Pending</option>
                <option value="Rented">Rented</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
          {filteredProperties.map((property) => (
            <article
              key={property.id}
              className="overflow-hidden rounded-2xl border border-[#EAE2DC] transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative h-48 bg-[#F5EFE6]">
                <img
                  src={property.image}
                  alt={property.title}
                  className="h-full w-full object-cover"
                />

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[property.status]}`}
                >
                  {property.status}
                </span>
              </div>

              <div className="p-4">
                <p className="text-xs font-medium text-[#C66B50]">
                  {property.type}
                </p>

                <h4 className="mt-1 font-bold text-[#482D3F]">
                  {property.title}
                </h4>

                <div className="mt-2 flex items-center gap-1 text-xs text-[#968B8D]">
                  <MapPin size={14} />
                  {property.location}
                </div>

                <div className="mt-4 flex items-center gap-4 border-b border-[#F0EBE6] pb-4 text-xs text-[#685563]">
                  <span className="flex items-center gap-1">
                    <BedDouble size={15} />
                    {property.bedrooms} Beds
                  </span>

                  <span className="flex items-center gap-1">
                    <Bath size={15} />
                    {property.bathrooms} Baths
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] text-[#968B8D]">
                      Monthly Rent
                    </p>
                    <p className="mt-1 font-bold text-[#482D3F]">
                      Rs. {property.rent.toLocaleString("en-LK")}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#A85C49] transition hover:bg-[#EAD8CE]"
                  >
                    <Eye size={15} />
                    View Details
                  </button>
                </div>

                <p className="mt-3 text-xs text-[#968B8D]">
                  Owner: {property.owner}
                </p>
              </div>
            </article>
          ))}
        </div>

        {filteredProperties.length === 0 && (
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
        )}
      </section>
    </DashboardLayout>
  );
}

export default AdminProperties;
