
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  FileText,
  CreditCard,
  Wrench,
  CalendarDays,
  Bell,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  RefreshCw,
  Search,
  Check,
  CheckCircle2,
  MapPin,
  Mail,
  Home,
  TrendingUp,
  AlertCircle,
  Save,
  Lock,
  Trash2,
  Pencil,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const NAVIGATION = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "properties", label: "My Properties", icon: Building2 },
  { id: "applications", label: "Applications", icon: ClipboardList },
  { id: "agreements", label: "Agreements", icon: FileText },
  { id: "payments", label: "Rent Payments", icon: CreditCard },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "inspections", label: "Inspections", icon: CalendarDays },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "security", label: "Security", icon: Settings },
];

const PROPERTY_TYPES = [
  "house",
  "apartment",
  "room",
  "annex",
  "commercial",
  "land",
];

const RENT_FREQUENCIES = ["daily", "weekly", "monthly", "yearly"];

const MAINTENANCE_TRANSITIONS = {
  submitted: ["under_review", "approved", "rejected"],
  under_review: ["approved", "rejected"],
  approved: ["in_progress"],
  in_progress: ["resolved"],
  resolved: ["closed"],
  rejected: [],
  closed: [],
};

const INSPECTION_TRANSITIONS = {
  requested: ["approved", "rescheduled", "rejected"],
  approved: ["rescheduled", "rejected", "completed"],
  rescheduled: ["approved", "rejected", "completed"],
  rejected: [],
  completed: [],
  cancelled: [],
};

const money = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-LK")}`;

const date = (value) => {
  if (!value) return "Not available";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = (status) => {
  const value = String(status || "").toLowerCase();

  if (
    ["approved", "accepted", "paid", "completed", "available", "resolved"].includes(value)
  ) {
    return "bg-green-100 text-green-800";
  }

  if (
    ["pending", "requested", "pending_tenant", "submitted", "under_review"].includes(value)
  ) {
    return "bg-amber-100 text-amber-800";
  }

  if (
    ["rejected", "cancelled", "withdrawn", "closed"].includes(value)
  ) {
    return "bg-red-100 text-red-800";
  }

  if (
    ["rented", "in_progress", "rescheduled"].includes(value)
  ) {
    return "bg-purple-100 text-purple-800";
  }

  return "bg-gray-100 text-gray-700";
};

const formatStatus = (status) =>
  String(status || "Unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const emptyPropertyForm = () => ({
  title: "",
  description: "",
  propertyType: "house",
  rentAmount: "",
  rentFrequency: "monthly",
  securityDeposit: "",
  bedrooms: "",
  bathrooms: "",
  area: "",
  address: {
    street: "",
    city: "",
    district: "",
    province: "",
    country: "Sri Lanka",
  },
  amenities: "",
  images: "",
});

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
        status
      )}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function SectionTitle({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h2 className="text-2xl font-bold text-[#482D3F]">{title}</h2>
        <p className="mt-1 text-sm text-[#756B70]">{description}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#EAE2DC] bg-white px-5 py-14 text-center">
      <Building2 className="mx-auto mb-3 text-[#C9B8B0]" size={36} />
      <p className="text-sm text-[#756B70]">{message}</p>
    </div>
  );
}

function Modal({ title, onClose, children, maxWidth = "max-w-xl" }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className={`my-auto w-full ${maxWidth} rounded-2xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-[#EAE2DC] px-6 py-4">
          <h3 className="text-lg font-bold text-[#482D3F]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#482D3F]">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-[#EAE2DC] bg-white px-4 py-3 text-sm text-[#29262B] outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10";

function SearchInput({ value, onChange }) {
  return (
    <div className="relative max-w-md">
      <Search
        size={17}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A39498]"
      />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search..."
        className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#C66B50]"
      />
    </div>
  );
}

function DataTable({ headers, children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#EAE2DC] bg-white">
      <table className="w-full min-w-[750px] text-left text-sm">
        <thead className="bg-[#F5EFE6] text-xs uppercase tracking-wide text-[#756B70]">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-4 font-bold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EAE2DC]">{children}</tbody>
      </table>
    </div>
  );
}

function OwnerDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  });

  const [properties, setProperties] = useState([]);
  const [applications, setApplications] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [payments, setPayments] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [propertyForm, setPropertyForm] = useState(emptyPropertyForm());
  const [editingProperty, setEditingProperty] = useState(null);

  const [agreementForm, setAgreementForm] = useState({
    applicationId: "",
    startDate: "",
    endDate: "",
    terms: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    agreementId: "",
    billingPeriodStart: "",
    billingPeriodEnd: "",
    dueDate: "",
  });

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [actionForm, setActionForm] = useState({
    status: "",
    ownerResponse: "",
    ownerNotes: "",
    scheduledDate: "",
    timeSlot: "",
    inspectionReport: "",
    findings: "",
  });

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);

    const requests = [
      api.get("/users/me"),
      api.get("/properties/my-properties"),
      api.get("/rental-applications/received"),
      api.get("/rental-agreements/owner", { params: { page: 1, limit: 50 } }),
      api.get("/rent-payments/owner", { params: { page: 1, limit: 100 } }),
      api.get("/maintenance-requests/owner", { params: { page: 1, limit: 100 } }),
      api.get("/property-inspections/owner", { params: { page: 1, limit: 100 } }),
      api.get("/notifications", { params: { page: 1, limit: 100 } }),
      api.get("/notifications/unread-count"),
    ];

    const results = await Promise.allSettled(requests);

    const getData = (index) =>
      results[index].status === "fulfilled"
        ? results[index].value.data
        : null;

    const profileData = getData(0);
    const propertyData = getData(1);
    const applicationData = getData(2);
    const agreementData = getData(3);
    const paymentData = getData(4);
    const maintenanceData = getData(5);
    const inspectionData = getData(6);
    const notificationData = getData(7);
    const unreadData = getData(8);

    if (profileData?.user) {
      setUser(profileData.user);
      setProfileForm({
        name: profileData.user.name || "",
        email: profileData.user.email || "",
        phone: profileData.user.phone || "",
      });
      localStorage.setItem("user", JSON.stringify(profileData.user));
    }

    setProperties(propertyData?.properties || []);
    setApplications(applicationData?.applications || []);
    setAgreements(agreementData?.agreements || []);
    setPayments(paymentData?.payments || []);
    setMaintenance(maintenanceData?.maintenanceRequests || []);
    setInspections(inspectionData?.inspections || []);
    setNotifications(notificationData?.notifications || []);
    setUnreadCount(unreadData?.unreadCount || 0);

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const filtered = (items, fields) => {
    const query = search.trim().toLowerCase();
    if (!query) return items;

    return items.filter((item) =>
      fields.some((field) =>
        String(field(item) || "").toLowerCase().includes(query)
      )
    );
  };

  const activeProperties = properties.filter(
    (item) => item.status === "available"
  ).length;

  const pendingApplications = applications.filter(
    (item) => item.status === "pending"
  ).length;

  const occupiedProperties = properties.filter(
    (item) => item.status === "rented"
  ).length;

  const totalMonthlyIncome = payments
    .filter((item) => item.status === "paid")
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const openMaintenance = maintenance.filter(
    (item) => !["resolved", "closed", "rejected"].includes(item.status)
  ).length;

  const closeModal = () => {
    setModal("");
    setSelectedItem(null);
    setEditingProperty(null);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const openAction = (type, item) => {
    setSelectedItem(item);
    setActionForm({
      status: item.status || "",
      ownerResponse: item.ownerResponse || "",
      ownerNotes: item.ownerNotes || "",
      scheduledDate: item.scheduledDate
        ? new Date(item.scheduledDate).toISOString().slice(0, 16)
        : "",
      timeSlot: item.timeSlot || "",
      inspectionReport: item.inspectionReport || "",
      findings: Array.isArray(item.findings)
        ? item.findings.join("\n")
        : item.findings || "",
    });
    setModal(type);
  };

  const openCreateProperty = () => {
    setEditingProperty(null);
    setPropertyForm(emptyPropertyForm());
    setModal("property");
  };

  const openEditProperty = (property) => {
    setEditingProperty(property);
    setPropertyForm({
      title: property.title || "",
      description: property.description || "",
      propertyType: property.propertyType || "house",
      rentAmount: property.rentAmount ?? "",
      rentFrequency: property.rentFrequency || "monthly",
      securityDeposit: property.securityDeposit ?? "",
      bedrooms: property.bedrooms ?? "",
      bathrooms: property.bathrooms ?? "",
      area: property.area ?? "",
      address: {
        street: property.address?.street || "",
        city: property.address?.city || "",
        district: property.address?.district || "",
        province: property.address?.province || "",
        country: property.address?.country || "Sri Lanka",
      },
      amenities: Array.isArray(property.amenities)
        ? property.amenities.join(", ")
        : "",
      images: Array.isArray(property.images)
        ? property.images.join("\n")
        : "",
    });
    setModal("property");
  };

  const submitProperty = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title: propertyForm.title.trim(),
        description: propertyForm.description.trim(),
        propertyType: propertyForm.propertyType,
        rentAmount: Number(propertyForm.rentAmount),
        rentFrequency: propertyForm.rentFrequency,
        securityDeposit: Number(propertyForm.securityDeposit || 0),
        bedrooms: Number(propertyForm.bedrooms || 0),
        bathrooms: Number(propertyForm.bathrooms || 0),
        area: Number(propertyForm.area || 0),
        address: {
          street: propertyForm.address.street.trim(),
          city: propertyForm.address.city.trim(),
          district: propertyForm.address.district.trim(),
          province: propertyForm.address.province.trim(),
          country: propertyForm.address.country.trim() || "Sri Lanka",
        },
        amenities: propertyForm.amenities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        images: propertyForm.images
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (editingProperty) {
        const response = await api.put(
          `/properties/${editingProperty._id}`,
          payload
        );

        toast.success(
          response.data.message ||
            "Property updated. Awaiting admin approval."
        );
      } else {
        const response = await api.post("/properties", payload);

        toast.success(
          response.data.message || "Property submitted successfully"
        );
      }

      closeModal();
      setPropertyForm(emptyPropertyForm());
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save property"
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteProperty = async (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setSaving(true);

    try {
      const response = await api.delete(`/properties/${property._id}`);

      toast.success(response.data.message || "Property deleted successfully");

      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete property"
      );
    } finally {
      setSaving(false);
    }
  };

  const reviewApplication = async (status) => {
    if (!selectedItem) return;

    setSaving(true);

    try {
      await api.patch(
        `/rental-applications/${selectedItem._id}/review`,
        {
          status,
          ownerResponse: actionForm.ownerResponse,
        }
      );

      toast.success(`Application ${status}`);
      closeModal();
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to review application"
      );
    } finally {
      setSaving(false);
    }
  };

  const submitAgreement = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await api.post("/rental-agreements", agreementForm);

      toast.success("Rental agreement created");
      closeModal();

      setAgreementForm({
        applicationId: "",
        startDate: "",
        endDate: "",
        terms: "",
      });

      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create agreement"
      );
    } finally {
      setSaving(false);
    }
  };

  const submitPayment = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await api.post("/rent-payments", paymentForm);

      toast.success("Rent payment record created");
      closeModal();

      setPaymentForm({
        agreementId: "",
        billingPeriodStart: "",
        billingPeriodEnd: "",
        dueDate: "",
      });

      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create payment"
      );
    } finally {
      setSaving(false);
    }
  };

  const reviewPayment = async (status) => {
    if (!selectedItem) return;

    setSaving(true);

    try {
      await api.patch(`/rent-payments/${selectedItem._id}/review`, {
        status,
        ownerResponse: actionForm.ownerResponse,
      });

      toast.success("Payment updated");
      closeModal();
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update payment"
      );
    } finally {
      setSaving(false);
    }
  };

  const updateMaintenance = async (event) => {
    event.preventDefault();
    if (!selectedItem) return;

    setSaving(true);

    try {
      await api.patch(
        `/maintenance-requests/${selectedItem._id}/status`,
        {
          status: actionForm.status,
          ownerResponse: actionForm.ownerResponse,
        }
      );

      toast.success("Maintenance request updated");
      closeModal();
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update request"
      );
    } finally {
      setSaving(false);
    }
  };

  const updateInspection = async (event) => {
    event.preventDefault();
    if (!selectedItem) return;

    setSaving(true);

    try {
      const payload = {
        status: actionForm.status,
        ownerNotes: actionForm.ownerNotes,
        inspectionReport: actionForm.inspectionReport,
        findings: actionForm.findings
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (actionForm.status === "rescheduled") {
        payload.scheduledDate = actionForm.scheduledDate;
        payload.timeSlot = actionForm.timeSlot;
      }

      await api.patch(
        `/property-inspections/${selectedItem._id}/status`,
        payload
      );

      toast.success("Inspection updated");
      closeModal();
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update inspection"
      );
    } finally {
      setSaving(false);
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update notification"
      );
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      toast.success("Notification deleted");
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete notification"
      );
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      toast.success("All notifications marked as read");
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update notifications"
      );
    }
  };

  const updateProfile = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await api.patch("/users/me", profileForm);

      setUser(response.data.user);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await api.patch("/users/change-password", passwordForm);

      toast.success("Password changed successfully");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to change password"
      );
    } finally {
      setSaving(false);
    }
  };

  const statCards = useMemo(
    () => [
      {
        title: "Total Properties",
        value: properties.length,
        icon: Building2,
        color: "bg-purple-100 text-purple-700",
      },
      {
        title: "Available Properties",
        value: activeProperties,
        icon: Home,
        color: "bg-green-100 text-green-700",
      },
      {
        title: "Occupied Properties",
        value: occupiedProperties,
        icon: CheckCircle2,
        color: "bg-orange-100 text-orange-700",
      },
      {
        title: "Pending Applications",
        value: pendingApplications,
        icon: ClipboardList,
        color: "bg-amber-100 text-amber-700",
      },
    ],
    [properties, activeProperties, occupiedProperties, pendingApplications]
  );

  const renderOverview = () => (
    <>
      <div className="mb-7 rounded-2xl bg-gradient-to-r from-[#482D3F] to-[#765064] p-7 text-white shadow-lg sm:p-9">
        <p className="mb-2 text-sm text-white/75">Owner Dashboard</p>
        <h2 className="text-2xl font-bold sm:text-3xl">
          Welcome back, {user.name || "Owner"}
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
          Manage your rental properties, review applications and keep track of
          your rental activities from one place.
        </p>
        <button
          onClick={openCreateProperty}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D6AD72] px-5 py-3 text-sm font-bold text-[#30202B] transition hover:bg-[#e4c18c]"
        >
          <Plus size={17} />
          Add New Property
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#756B70]">{stat.title}</p>
                  <h3 className="mt-3 text-3xl font-bold text-[#482D3F]">
                    {stat.value}
                  </h3>
                </div>
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE2DC] bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold text-[#482D3F]">Rental Income</h3>
            <TrendingUp className="text-[#C66B50]" size={21} />
          </div>
          <p className="text-sm text-[#756B70]">
            Total recorded paid payments
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#482D3F]">
            {money(totalMonthlyIncome)}
          </h2>
          <p className="mt-2 text-xs text-[#756B70]">
            Based on the currently loaded payment records.
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE2DC] bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-bold text-[#482D3F]">Pending Activities</h3>
            <AlertCircle className="text-[#C66B50]" size={21} />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#756B70]">Applications</span>
              <span className="font-bold text-[#482D3F]">
                {pendingApplications}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#756B70]">
                Maintenance Requests
              </span>
              <span className="font-bold text-[#482D3F]">
                {openMaintenance}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#756B70]">
                Unread Notifications
              </span>
              <span className="font-bold text-[#482D3F]">
                {unreadCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[#EAE2DC] bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-bold text-[#482D3F]">Recent Applications</h3>
          <button
            onClick={() => setActivePage("applications")}
            className="text-sm font-semibold text-[#C66B50] hover:underline"
          >
            View all
          </button>
        </div>

        {applications.length === 0 ? (
          <EmptyState message="No rental applications received yet." />
        ) : (
          <div className="space-y-3">
            {applications.slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-3 rounded-xl bg-[#FFFCF8] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-[#482D3F]">
                    {item.property?.title || "Property"}
                  </p>
                  <p className="mt-1 text-xs text-[#756B70]">
                    {item.tenant?.name || "Tenant"} · {date(item.createdAt)}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  const renderProperties = () => {
    const items = filtered(properties, [
      (item) => item.title,
      (item) => item.address?.city,
      (item) => item.propertyType,
      (item) => item.status,
    ]);

    return (
      <>
        <SectionTitle
          title="My Properties"
          description="Create, edit and manage your rental property listings."
          action={
            <button
              onClick={openCreateProperty}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#604255]"
            >
              <Plus size={17} /> Add Property
            </button>
          }
        />

        <div className="mb-5">
          <SearchInput value={search} onChange={setSearch} />
        </div>

        {items.length === 0 ? (
          <EmptyState message="You have not added any properties yet." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-2xl border border-[#EAE2DC] bg-white shadow-sm"
              >
                <div className="flex h-40 items-center justify-center bg-gradient-to-br from-[#F1E5DD] to-[#E8D7CD]">
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Building2 size={45} className="text-[#A98E83]" />
                  )}
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <h3 className="font-bold text-[#482D3F]">
                      {item.title}
                    </h3>
                    <StatusBadge status={item.status} />
                  </div>

                  <p className="flex items-center gap-1 text-xs text-[#756B70]">
                    <MapPin size={14} />
                    {item.address?.city ||
                      item.address?.district ||
                      "Location not set"}
                  </p>

                  <p className="mt-4 text-xl font-bold text-[#C66B50]">
                    {money(item.rentAmount)}
                    <span className="ml-1 text-xs font-normal text-[#756B70]">
                      / {item.rentFrequency || "monthly"}
                    </span>
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#756B70]">
                    <span>{formatStatus(item.propertyType)}</span>
                    <span>{item.bedrooms || 0} Bedrooms</span>
                    <span>{item.bathrooms || 0} Bathrooms</span>
                  </div>

                  {item.status === "pending" && (
                    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      Awaiting admin approval
                    </p>
                  )}

                  {item.status === "rejected" && item.rejectionReason && (
                    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                      Rejection reason: {item.rejectionReason}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE2DC] pt-4">
                    <span className="text-xs text-[#756B70]">
                      Added {date(item.createdAt)}
                    </span>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditProperty(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#482D3F] transition hover:bg-[#EAD7C5]"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteProperty(item)}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderApplications = () => {
    const items = filtered(applications, [
      (item) => item.property?.title,
      (item) => item.tenant?.name,
      (item) => item.status,
    ]);

    return (
      <>
        <SectionTitle
          title="Rental Applications"
          description="Review applications submitted by potential tenants."
        />
        <div className="mb-5">
          <SearchInput value={search} onChange={setSearch} />
        </div>

        {items.length === 0 ? (
          <EmptyState message="No rental applications found." />
        ) : (
          <DataTable
            headers={["Property", "Tenant", "Move-in Date", "Status", "Action"]}
          >
            {items.map((item) => (
              <tr key={item._id} className="border-t border-[#EAE2DC]">
                <td className="px-4 py-4 font-semibold text-[#482D3F]">
                  {item.property?.title || "Property"}
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium">{item.tenant?.name || "Tenant"}</p>
                  <p className="text-xs text-[#756B70]">
                    {item.tenant?.email || ""}
                  </p>
                </td>
                <td className="px-4 py-4">{date(item.moveInDate)}</td>
                <td className="px-4 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-4 py-4">
                  <button
                    onClick={() => openAction("application", item)}
                    className="rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#482D3F] hover:bg-[#EAD7C5]"
                  >
                    Review
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </>
    );
  };

  const renderAgreements = () => {
    const items = filtered(agreements, [
      (item) => item.property?.title,
      (item) => item.tenant?.name,
      (item) => item.status,
    ]);

    return (
      <>
        <SectionTitle
          title="Rental Agreements"
          description="Create and monitor rental agreements."
          action={
            <button
              onClick={() => setModal("agreement")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#604255]"
            >
              <Plus size={17} /> Create Agreement
            </button>
          }
        />

        <div className="mb-5">
          <SearchInput value={search} onChange={setSearch} />
        </div>

        {items.length === 0 ? (
          <EmptyState message="No rental agreements found." />
        ) : (
          <DataTable
            headers={["Property", "Tenant", "Period", "Rent", "Status"]}
          >
            {items.map((item) => (
              <tr key={item._id} className="border-t border-[#EAE2DC]">
                <td className="px-4 py-4 font-semibold text-[#482D3F]">
                  {item.property?.title || "Property"}
                </td>
                <td className="px-4 py-4">{item.tenant?.name || "Tenant"}</td>
                <td className="px-4 py-4 text-xs">
                  {date(item.startDate)} – {date(item.endDate)}
                </td>
                <td className="px-4 py-4 font-semibold">
                  {money(item.rentAmount)}
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={item.status} />
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </>
    );
  };

  const renderPayments = () => {
    const items = filtered(payments, [
      (item) => item.property?.title,
      (item) => item.tenant?.name,
      (item) => item.status,
    ]);

    return (
      <>
        <SectionTitle
          title="Rent Payments"
          description="Create rent payment records and review tenant submissions."
          action={
            <button
              onClick={() => {
                setSelectedItem(null);
                setModal("payment");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white hover:bg-[#604255]"
            >
              <Plus size={17} /> Create Payment
            </button>
          }
        />

        <div className="mb-5">
          <SearchInput value={search} onChange={setSearch} />
        </div>

        {items.length === 0 ? (
          <EmptyState message="No rent payment records found." />
        ) : (
          <DataTable
            headers={[
              "Property",
              "Tenant",
              "Amount",
              "Due Date",
              "Status",
              "Action",
            ]}
          >
            {items.map((item) => (
              <tr key={item._id} className="border-t border-[#EAE2DC]">
                <td className="px-4 py-4 font-semibold text-[#482D3F]">
                  {item.property?.title || "Property"}
                </td>
                <td className="px-4 py-4">{item.tenant?.name || "Tenant"}</td>
                <td className="px-4 py-4 font-semibold">
                  {money(item.amount)}
                </td>
                <td className="px-4 py-4">{date(item.dueDate)}</td>
                <td className="px-4 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-4 py-4">
                  {item.status === "submitted" ? (
                    <button
                      onClick={() => openAction("payment", item)}
                      className="rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#482D3F]"
                    >
                      Review
                    </button>
                  ) : (
                    <span className="text-xs text-[#756B70]">—</span>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </>
    );
  };

  const renderMaintenance = () => {
    const items = filtered(maintenance, [
      (item) => item.title,
      (item) => item.category,
      (item) => item.status,
    ]);

    return (
      <>
        <SectionTitle
          title="Maintenance Requests"
          description="Review and update tenant maintenance requests."
        />

        <div className="mb-5">
          <SearchInput value={search} onChange={setSearch} />
        </div>

        {items.length === 0 ? (
          <EmptyState message="No maintenance requests found." />
        ) : (
          <DataTable
            headers={["Request", "Category", "Priority", "Status", "Action"]}
          >
            {items.map((item) => (
              <tr key={item._id} className="border-t border-[#EAE2DC]">
                <td className="px-4 py-4">
                  <p className="font-semibold text-[#482D3F]">{item.title}</p>
                  <p className="mt-1 text-xs text-[#756B70]">
                    {item.property?.title || "Property"}
                  </p>
                </td>
                <td className="px-4 py-4">
                  {formatStatus(item.category)}
                </td>
                <td className="px-4 py-4">
                  {formatStatus(item.priority)}
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-4 py-4">
                  <button
                    onClick={() => openAction("maintenance", item)}
                    disabled={
                      !MAINTENANCE_TRANSITIONS[item.status]?.length
                    }
                    className="rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#482D3F] disabled:opacity-40"
                  >
                    Update
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </>
    );
  };

  const renderInspections = () => {
    const items = filtered(inspections, [
      (item) => item.property?.title,
      (item) => item.inspectionType,
      (item) => item.status,
    ]);

    return (
      <>
        <SectionTitle
          title="Property Inspections"
          description="Manage inspection requests and scheduled visits."
        />

        <div className="mb-5">
          <SearchInput value={search} onChange={setSearch} />
        </div>

        {items.length === 0 ? (
          <EmptyState message="No property inspections found." />
        ) : (
          <DataTable
            headers={[
              "Property",
              "Type",
              "Date",
              "Time Slot",
              "Status",
              "Action",
            ]}
          >
            {items.map((item) => (
              <tr key={item._id} className="border-t border-[#EAE2DC]">
                <td className="px-4 py-4 font-semibold text-[#482D3F]">
                  {item.property?.title || "Property"}
                </td>
                <td className="px-4 py-4">
                  {formatStatus(item.inspectionType)}
                </td>
                <td className="px-4 py-4">{date(item.scheduledDate)}</td>
                <td className="px-4 py-4">{item.timeSlot || "—"}</td>
                <td className="px-4 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-4 py-4">
                  <button
                    onClick={() => openAction("inspection", item)}
                    disabled={!INSPECTION_TRANSITIONS[item.status]?.length}
                    className="rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#482D3F] disabled:opacity-40"
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </>
    );
  };

  const renderNotifications = () => (
    <>
      <SectionTitle
        title="Notifications"
        description="Stay updated on your rental activities."
        action={
          unreadCount > 0 ? (
            <button
              onClick={markAllRead}
              className="rounded-xl bg-[#F5EFE6] px-4 py-3 text-sm font-semibold text-[#482D3F] hover:bg-[#EAD7C5]"
            >
              Mark all as read
            </button>
          ) : null
        }
      />

      {notifications.length === 0 ? (
        <EmptyState message="You do not have any notifications." />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-start sm:justify-between ${
                item.isRead
                  ? "border-[#EAE2DC] bg-white"
                  : "border-[#D6AD72] bg-[#FFFCF8]"
              }`}
            >
              <div className="flex gap-3">
                <div className="rounded-xl bg-[#F5EFE6] p-3 text-[#C66B50]">
                  <Bell size={19} />
                </div>
                <div>
                  <p className="font-semibold text-[#482D3F]">{item.title}</p>
                  <p className="mt-1 text-sm text-[#756B70]">
                    {item.message}
                  </p>
                  <p className="mt-2 text-xs text-[#A39498]">
                    {date(item.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                {!item.isRead && (
                  <button
                    onClick={() => markNotificationRead(item._id)}
                    className="rounded-lg bg-[#F5EFE6] p-2 text-[#482D3F]"
                    title="Mark as read"
                  >
                    <Check size={17} />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(item._id)}
                  className="rounded-lg bg-red-50 p-2 text-red-600"
                  title="Delete notification"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const renderProfile = () => (
    <>
      <SectionTitle
        title="My Profile"
        description="View and update your personal account information."
      />

      <form
        onSubmit={updateProfile}
        className="max-w-2xl rounded-2xl border border-[#EAE2DC] bg-white p-6"
      >
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F1E5DD] text-2xl font-bold text-[#482D3F]">
            {(user.name || "O").charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-[#482D3F]">
              {user.name || "Owner"}
            </h3>
            <p className="text-sm text-[#756B70]">Property Owner</p>
          </div>
        </div>

        <div className="space-y-5">
          <Field label="Full Name">
            <input
              className={inputClass}
              value={profileForm.name}
              onChange={(event) =>
                setProfileForm({
                  ...profileForm,
                  name: event.target.value,
                })
              }
              required
            />
          </Field>

          <Field label="Email Address">
            <input
              type="email"
              className={inputClass}
              value={profileForm.email}
              onChange={(event) =>
                setProfileForm({
                  ...profileForm,
                  email: event.target.value,
                })
              }
              required
            />
          </Field>

          <Field label="Phone Number">
            <input
              className={inputClass}
              value={profileForm.phone}
              onChange={(event) =>
                setProfileForm({
                  ...profileForm,
                  phone: event.target.value,
                })
              }
            />
          </Field>

          <div className="rounded-xl bg-[#FFFCF8] p-4 text-sm text-[#756B70]">
            <p className="flex items-center gap-2">
              <Mail size={15} />
              Email verified: {user.isEmailVerified ? "Yes" : "No"}
            </p>
            <p className="mt-2 flex items-center gap-2">
              <CheckCircle2 size={15} />
              Account status: {user.isActive ? "Active" : "Inactive"}
            </p>
            <p className="mt-2">Member since: {date(user.createdAt)}</p>
          </div>

          <button
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#604255] disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </>
  );

  const renderSecurity = () => (
    <>
      <SectionTitle
        title="Security Settings"
        description="Keep your Rentify account secure by updating your password."
      />

      <form
        onSubmit={changePassword}
        className="max-w-2xl rounded-2xl border border-[#EAE2DC] bg-white p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#F5EFE6] p-3 text-[#C66B50]">
            <Lock size={23} />
          </div>
          <div>
            <h3 className="font-bold text-[#482D3F]">Change Password</h3>
            <p className="text-xs text-[#756B70]">
              Your new password must contain at least 8 characters.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {[
            ["currentPassword", "Current Password"],
            ["newPassword", "New Password"],
            ["confirmPassword", "Confirm New Password"],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                type="password"
                className={inputClass}
                value={passwordForm[key]}
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    [key]: event.target.value,
                  })
                }
                required
                minLength={key === "currentPassword" ? undefined : 8}
              />
            </Field>
          ))}

          <button
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#604255] disabled:opacity-60"
          >
            <Lock size={16} />
            {saving ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>
    </>
  );

  const renderContent = () => {
    switch (activePage) {
      case "overview":
        return renderOverview();
      case "properties":
        return renderProperties();
      case "applications":
        return renderApplications();
      case "agreements":
        return renderAgreements();
      case "payments":
        return renderPayments();
      case "maintenance":
        return renderMaintenance();
      case "inspections":
        return renderInspections();
      case "notifications":
        return renderNotifications();
      case "profile":
        return renderProfile();
      case "security":
        return renderSecurity();
      default:
        return renderOverview();
    }
  };

  const pageTitle =
    NAVIGATION.find((item) => item.id === activePage)?.label || "Overview";

  const propertyModalTitle = editingProperty
    ? "Edit Property"
    : "Add New Property";

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-[#29262B]">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#482D3F] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#D6AD72] p-2 text-[#30202B]">
              <Home size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-wide">RENTIFY</h1>
              <p className="text-[10px] tracking-[3px] text-white/60">
                OWNER PORTAL
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D6AD72] font-bold text-[#30202B]">
              {(user.name || "O").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.name || "Owner"}
              </p>
              <p className="text-xs text-white/60">Property Owner</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[2px] text-white/40">
            Workspace
          </p>

          {NAVIGATION.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setSearch("");
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                  active
                    ? "bg-[#D6AD72] font-bold text-[#30202B]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span className="flex-1">{item.label}</span>

                {item.id === "notifications" && unreadCount > 0 && (
                  <span className="rounded-full bg-[#C66B50] px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Sign Out
          </button>

          <p className="mt-3 text-center text-[10px] text-white/35">
            Rentify Owner Portal
          </p>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[270px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#EAE2DC] bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#482D3F] hover:bg-[#F5EFE6] lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="font-bold text-[#482D3F]">{pageTitle}</h2>
              <p className="hidden text-xs text-[#756B70] sm:block">
                Manage your rental business with Rentify
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              title="Refresh dashboard"
              className="rounded-xl border border-[#EAE2DC] p-2.5 text-[#482D3F] hover:bg-[#F5EFE6]"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <button
              onClick={() => setActivePage("notifications")}
              className="relative rounded-xl border border-[#EAE2DC] p-2.5 text-[#482D3F] hover:bg-[#F5EFE6]"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C66B50] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1E5DD] font-bold text-[#482D3F]">
                {(user.name || "O").charAt(0).toUpperCase()}
              </div>
              <span className="max-w-32 truncate text-sm font-semibold text-[#482D3F]">
                {user.name || "Owner"}
              </span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-7">
          {loading ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#EAD7C5] border-t-[#C66B50]" />
              <p className="mt-4 text-sm text-[#756B70]">
                Loading your dashboard...
              </p>
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </main>

      {modal === "property" && (
        <Modal title={propertyModalTitle} onClose={closeModal}>
          <form onSubmit={submitProperty} className="space-y-4">
            <Field label="Property Title">
              <input
                className={inputClass}
                value={propertyForm.title}
                onChange={(event) =>
                  setPropertyForm({
                    ...propertyForm,
                    title: event.target.value,
                  })
                }
                required
                maxLength={150}
              />
            </Field>

            <Field label="Description">
              <textarea
                className={inputClass}
                rows={4}
                value={propertyForm.description}
                onChange={(event) =>
                  setPropertyForm({
                    ...propertyForm,
                    description: event.target.value,
                  })
                }
                required
                maxLength={3000}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Property Type">
                <select
                  className={inputClass}
                  value={propertyForm.propertyType}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      propertyType: event.target.value,
                    })
                  }
                >
                  {PROPERTY_TYPES.map((value) => (
                    <option key={value} value={value}>
                      {formatStatus(value)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Rent Frequency">
                <select
                  className={inputClass}
                  value={propertyForm.rentFrequency}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      rentFrequency: event.target.value,
                    })
                  }
                >
                  {RENT_FREQUENCIES.map((value) => (
                    <option key={value} value={value}>
                      {formatStatus(value)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Rent Amount (Rs.)">
                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  value={propertyForm.rentAmount}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      rentAmount: event.target.value,
                    })
                  }
                  required
                />
              </Field>

              <Field label="Security Deposit (Rs.)">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={propertyForm.securityDeposit}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      securityDeposit: event.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Bedrooms">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={propertyForm.bedrooms}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      bedrooms: event.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Bathrooms">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={propertyForm.bathrooms}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      bathrooms: event.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Area">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={propertyForm.area}
                  onChange={(event) =>
                    setPropertyForm({
                      ...propertyForm,
                      area: event.target.value,
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Street Address">
              <input
                className={inputClass}
                value={propertyForm.address.street}
                onChange={(event) =>
                  setPropertyForm({
                    ...propertyForm,
                    address: {
                      ...propertyForm.address,
                      street: event.target.value,
                    },
                  })
                }
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              {["city", "district", "province"].map((key) => (
                <Field key={key} label={formatStatus(key)}>
                  <input
                    className={inputClass}
                    value={propertyForm.address[key]}
                    onChange={(event) =>
                      setPropertyForm({
                        ...propertyForm,
                        address: {
                          ...propertyForm.address,
                          [key]: event.target.value,
                        },
                      })
                    }
                    required
                  />
                </Field>
              ))}
            </div>

            <Field label="Country">
              <input
                className={inputClass}
                value={propertyForm.address.country}
                onChange={(event) =>
                  setPropertyForm({
                    ...propertyForm,
                    address: {
                      ...propertyForm.address,
                      country: event.target.value,
                    },
                  })
                }
              />
            </Field>

            <Field label="Amenities (comma separated)">
              <input
                className={inputClass}
                placeholder="Parking, WiFi, Air Conditioning"
                value={propertyForm.amenities}
                onChange={(event) =>
                  setPropertyForm({
                    ...propertyForm,
                    amenities: event.target.value,
                  })
                }
              />
            </Field>

            <Field label="Image URLs (one URL per line)">
              <textarea
                className={inputClass}
                rows={3}
                placeholder={"https://example.com/image1.jpg\nhttps://example.com/image2.jpg"}
                value={propertyForm.images}
                onChange={(event) =>
                  setPropertyForm({
                    ...propertyForm,
                    images: event.target.value,
                  })
                }
              />
            </Field>

            {editingProperty && (
              <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Updating this property will send it back to the Admin for
                approval. Its status will become Pending.
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#EAE2DC] px-5 py-3 text-sm font-semibold text-[#756B70]"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingProperty
                    ? "Save Changes"
                    : "Submit Property"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "application" && selectedItem && (
        <Modal title="Review Rental Application" onClose={closeModal}>
          <div className="mb-5 space-y-3 rounded-xl bg-[#FFFCF8] p-4 text-sm">
            <p>
              <strong>Property:</strong>{" "}
              {selectedItem.property?.title || "Property"}
            </p>
            <p>
              <strong>Tenant:</strong>{" "}
              {selectedItem.tenant?.name || "Tenant"}
            </p>
            <p>
              <strong>Email:</strong> {selectedItem.tenant?.email || "—"}
            </p>
            <p>
              <strong>Move-in:</strong> {date(selectedItem.moveInDate)}
            </p>
            <p>
              <strong>Occupants:</strong>{" "}
              {selectedItem.numberOfOccupants || "—"}
            </p>
            <p>
              <strong>Message:</strong> {selectedItem.message || "—"}
            </p>
            <StatusBadge status={selectedItem.status} />
          </div>

          {selectedItem.status === "pending" ? (
            <>
              <Field label="Response to Tenant">
                <textarea
                  className={inputClass}
                  rows={3}
                  maxLength={1000}
                  value={actionForm.ownerResponse}
                  onChange={(event) =>
                    setActionForm({
                      ...actionForm,
                      ownerResponse: event.target.value,
                    })
                  }
                  placeholder="Optional response..."
                />
              </Field>

              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <button
                  disabled={saving}
                  onClick={() => reviewApplication("rejected")}
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                >
                  Reject
                </button>

                <button
                  disabled={saving}
                  onClick={() => reviewApplication("approved")}
                  className="rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white"
                >
                  Approve
                </button>
              </div>
            </>
          ) : (
            <div className="flex justify-end">
              <button
                onClick={closeModal}
                className="rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white"
              >
                Close
              </button>
            </div>
          )}
        </Modal>
      )}

      {modal === "agreement" && (
        <Modal title="Create Rental Agreement" onClose={closeModal}>
          <form onSubmit={submitAgreement} className="space-y-4">
            <Field label="Approved Application">
              <select
                className={inputClass}
                value={agreementForm.applicationId}
                onChange={(event) =>
                  setAgreementForm({
                    ...agreementForm,
                    applicationId: event.target.value,
                  })
                }
                required
              >
                <option value="">Select an approved application</option>
                {applications
                  .filter((item) => item.status === "approved")
                  .map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.property?.title || "Property"} —{" "}
                      {item.tenant?.name || "Tenant"}
                    </option>
                  ))}
              </select>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Start Date">
                <input
                  type="date"
                  className={inputClass}
                  value={agreementForm.startDate}
                  onChange={(event) =>
                    setAgreementForm({
                      ...agreementForm,
                      startDate: event.target.value,
                    })
                  }
                  required
                />
              </Field>

              <Field label="End Date">
                <input
                  type="date"
                  className={inputClass}
                  value={agreementForm.endDate}
                  onChange={(event) =>
                    setAgreementForm({
                      ...agreementForm,
                      endDate: event.target.value,
                    })
                  }
                  required
                />
              </Field>
            </div>

            <Field label="Terms and Conditions">
              <textarea
                className={inputClass}
                rows={4}
                value={agreementForm.terms}
                onChange={(event) =>
                  setAgreementForm({
                    ...agreementForm,
                    terms: event.target.value,
                  })
                }
                required
              />
            </Field>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#EAE2DC] px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white"
              >
                {saving ? "Creating..." : "Create Agreement"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "payment" && !selectedItem && (
        <Modal title="Create Rent Payment" onClose={closeModal}>
          <form onSubmit={submitPayment} className="space-y-4">
            <Field label="Accepted Rental Agreement">
              <select
                className={inputClass}
                value={paymentForm.agreementId}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    agreementId: event.target.value,
                  })
                }
                required
              >
                <option value="">Select an accepted agreement</option>
                {agreements
                  .filter((item) => item.status === "accepted")
                  .map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.property?.title || "Property"} —{" "}
                      {item.tenant?.name || "Tenant"}
                    </option>
                  ))}
              </select>
            </Field>

            <Field label="Billing Period Start">
              <input
                type="date"
                className={inputClass}
                value={paymentForm.billingPeriodStart}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    billingPeriodStart: event.target.value,
                  })
                }
                required
              />
            </Field>

            <Field label="Billing Period End">
              <input
                type="date"
                className={inputClass}
                value={paymentForm.billingPeriodEnd}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    billingPeriodEnd: event.target.value,
                  })
                }
                required
              />
            </Field>

            <Field label="Payment Due Date">
              <input
                type="date"
                className={inputClass}
                value={paymentForm.dueDate}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    dueDate: event.target.value,
                  })
                }
                required
              />
            </Field>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#EAE2DC] px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white"
              >
                {saving ? "Creating..." : "Create Payment"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "payment" && selectedItem && (
        <Modal title="Review Rent Payment" onClose={closeModal}>
          <div className="mb-5 space-y-3 rounded-xl bg-[#FFFCF8] p-4 text-sm">
            <p>
              <strong>Property:</strong>{" "}
              {selectedItem.property?.title || "Property"}
            </p>
            <p>
              <strong>Tenant:</strong>{" "}
              {selectedItem.tenant?.name || "Tenant"}
            </p>
            <p>
              <strong>Amount:</strong> {money(selectedItem.amount)}
            </p>
            <p>
              <strong>Payment Method:</strong>{" "}
              {formatStatus(selectedItem.paymentMethod)}
            </p>
            <p>
              <strong>Reference:</strong>{" "}
              {selectedItem.transactionReference || "—"}
            </p>
            <p>
              <strong>Due Date:</strong> {date(selectedItem.dueDate)}
            </p>
          </div>

          <Field label="Response">
            <textarea
              className={inputClass}
              rows={3}
              value={actionForm.ownerResponse}
              onChange={(event) =>
                setActionForm({
                  ...actionForm,
                  ownerResponse: event.target.value,
                })
              }
            />
          </Field>

          <div className="mt-5 flex justify-end gap-3">
            <button
              disabled={saving}
              onClick={() => reviewPayment("rejected")}
              className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
            >
              Reject
            </button>

            <button
              disabled={saving}
              onClick={() => reviewPayment("paid")}
              className="rounded-xl bg-[#482D3F] px-4 py-3 text-sm font-semibold text-white"
            >
              Confirm Payment
            </button>
          </div>
        </Modal>
      )}

      {modal === "maintenance" && selectedItem && (
        <Modal title="Update Maintenance Request" onClose={closeModal}>
          <div className="mb-5 rounded-xl bg-[#FFFCF8] p-4 text-sm">
            <p className="font-bold text-[#482D3F]">{selectedItem.title}</p>
            <p className="mt-2 text-[#756B70]">
              {selectedItem.description}
            </p>
            <p className="mt-2 text-xs text-[#756B70]">
              {formatStatus(selectedItem.category)} · Priority:{" "}
              {formatStatus(selectedItem.priority)}
            </p>
            <p className="mt-2">
              Current status: <StatusBadge status={selectedItem.status} />
            </p>
          </div>

          <form onSubmit={updateMaintenance} className="space-y-4">
            <Field label="Request Status">
              <select
                className={inputClass}
                value={actionForm.status}
                onChange={(event) =>
                  setActionForm({
                    ...actionForm,
                    status: event.target.value,
                  })
                }
                required
              >
                {(MAINTENANCE_TRANSITIONS[selectedItem.status] || []).map(
                  (value) => (
                    <option key={value} value={value}>
                      {formatStatus(value)}
                    </option>
                  )
                )}
              </select>
            </Field>

            <Field label="Response to Tenant">
              <textarea
                className={inputClass}
                rows={3}
                maxLength={1000}
                value={actionForm.ownerResponse}
                onChange={(event) =>
                  setActionForm({
                    ...actionForm,
                    ownerResponse: event.target.value,
                  })
                }
              />
            </Field>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#EAE2DC] px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                disabled={
                  saving ||
                  !MAINTENANCE_TRANSITIONS[selectedItem.status]?.length
                }
                className="rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Updating..." : "Update Request"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "inspection" && selectedItem && (
        <Modal title="Manage Property Inspection" onClose={closeModal}>
          <div className="mb-5 rounded-xl bg-[#FFFCF8] p-4 text-sm">
            <p className="font-bold text-[#482D3F]">
              {selectedItem.property?.title || "Property"}
            </p>
            <p className="mt-1 text-[#756B70]">
              {formatStatus(selectedItem.inspectionType)} ·{" "}
              {date(selectedItem.scheduledDate)}
            </p>
            <p className="mt-2 text-[#756B70]">
              {selectedItem.purpose}
            </p>
            <p className="mt-2">
              Current status: <StatusBadge status={selectedItem.status} />
            </p>
          </div>

          <form onSubmit={updateInspection} className="space-y-4">
            <Field label="Inspection Status">
              <select
                className={inputClass}
                value={actionForm.status}
                onChange={(event) =>
                  setActionForm({
                    ...actionForm,
                    status: event.target.value,
                  })
                }
                required
              >
                {(INSPECTION_TRANSITIONS[selectedItem.status] || []).map(
                  (value) => (
                    <option key={value} value={value}>
                      {formatStatus(value)}
                    </option>
                  )
                )}
              </select>
            </Field>

            {actionForm.status === "rescheduled" && (
              <>
                <Field label="New Scheduled Date">
                  <input
                    type="datetime-local"
                    className={inputClass}
                    value={actionForm.scheduledDate}
                    onChange={(event) =>
                      setActionForm({
                        ...actionForm,
                        scheduledDate: event.target.value,
                      })
                    }
                    required
                  />
                </Field>

                <Field label="New Time Slot">
                  <input
                    className={inputClass}
                    value={actionForm.timeSlot}
                    onChange={(event) =>
                      setActionForm({
                        ...actionForm,
                        timeSlot: event.target.value,
                      })
                    }
                    required
                  />
                </Field>
              </>
            )}

            <Field label="Owner Notes">
              <textarea
                className={inputClass}
                rows={2}
                value={actionForm.ownerNotes}
                onChange={(event) =>
                  setActionForm({
                    ...actionForm,
                    ownerNotes: event.target.value,
                  })
                }
              />
            </Field>

            <Field label="Inspection Report">
              <textarea
                className={inputClass}
                rows={3}
                value={actionForm.inspectionReport}
                onChange={(event) =>
                  setActionForm({
                    ...actionForm,
                    inspectionReport: event.target.value,
                  })
                }
              />
            </Field>

            <Field label="Findings (one per line)">
              <textarea
                className={inputClass}
                rows={3}
                value={actionForm.findings}
                onChange={(event) =>
                  setActionForm({
                    ...actionForm,
                    findings: event.target.value,
                  })
                }
              />
            </Field>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#EAE2DC] px-5 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                disabled={
                  saving ||
                  !INSPECTION_TRANSITIONS[selectedItem.status]?.length
                }
                className="rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Inspection"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default OwnerDashboard;
