
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  FileCheck,
  CreditCard,
  Wrench,
  ClipboardCheck,
  Bell,
  UserRound,
  LogOut,
  Menu,
  X,
  Search,
  RefreshCw,
  Home,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  Trash2,
  Check,
  Plus,
  ChevronRight,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Lock,
  Send,
  Building2,
  Wallet,
  Activity,
  CalendarCheck,
  MessageSquare,
  Filter,
  CircleDollarSign,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

const NAVIGATION = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "My Applications", icon: FileText },
  { id: "agreements", label: "Rental Agreements", icon: FileCheck },
  { id: "payments", label: "Rent Payments", icon: CreditCard },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "inspections", label: "Inspections", icon: ClipboardCheck },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "My Profile", icon: UserRound },
];

const COLORS = {
  plum: "#482D3F",
  terracotta: "#C66B50",
  cream: "#FFFCF8",
  muted: "#756B70",
};

const formatCurrency = (amount) =>
  `LKR ${Number(amount || 0).toLocaleString("en-LK", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

const getStatusStyle = (status) => {
  const styles = {
    accepted: "bg-emerald-50 text-emerald-700",
    approved: "bg-emerald-50 text-emerald-700",
    paid: "bg-emerald-50 text-emerald-700",
    completed: "bg-emerald-50 text-emerald-700",
    resolved: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    pending_tenant: "bg-amber-50 text-amber-700",
    requested: "bg-amber-50 text-amber-700",
    submitted: "bg-sky-50 text-sky-700",
    under_review: "bg-sky-50 text-sky-700",
    in_progress: "bg-indigo-50 text-indigo-700",
    rescheduled: "bg-indigo-50 text-indigo-700",
    rejected: "bg-red-50 text-red-700",
    withdrawn: "bg-gray-100 text-gray-600",
    cancelled: "bg-gray-100 text-gray-600",
    closed: "bg-gray-100 text-gray-600",
    expired: "bg-gray-100 text-gray-600",
    terminated: "bg-gray-100 text-gray-600",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
        status
      )}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#C66B50]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-bold text-[#482D3F] sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm text-[#756B70]">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon: Icon = FileText, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EAE2DC] bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5EFE6] text-[#C66B50]">
        <Icon size={25} />
      </div>
      <h3 className="text-base font-bold text-[#482D3F]">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-[#756B70]">{description}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-[260px] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-[#756B70]">
        <RefreshCw className="animate-spin text-[#C66B50]" size={28} />
        <span className="text-sm">Loading your information...</span>
      </div>
    </div>
  );
}

function Modal({ title, description, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#30202B]/60 p-4 backdrop-blur-sm">
      <div
        className={`my-auto w-full ${
          wide ? "max-w-2xl" : "max-w-lg"
        } rounded-2xl bg-white shadow-2xl`}
      >
        <div className="flex items-start justify-between border-b border-[#EAE2DC] px-6 py-5">
          <div>
            <h3 className="text-lg font-bold text-[#482D3F]">{title}</h3>
            {description && (
              <p className="mt-1 text-sm text-[#756B70]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#756B70] hover:bg-[#F5EFE6]"
          >
            <X size={19} />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, children, required = false }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#482D3F]">
        {label}
        {required && <span className="ml-1 text-[#C66B50]">*</span>}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-[#EAE2DC] bg-white px-4 py-3 text-sm text-[#29262B] outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10";

function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#30202B] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading && <RefreshCw size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

function SecondaryButton({ children, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE2DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#482D3F] transition hover:bg-[#F5EFE6] disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function StatCard({ title, value, description, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#756B70]">{title}</p>
          <p className="mt-3 text-3xl font-bold text-[#482D3F]">{value}</p>
          <p className="mt-2 text-xs text-[#756B70]">{description}</p>
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${accent}18`,
            color: accent,
          }}
        >
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function TenantDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  });

  const [applications, setApplications] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [payments, setPayments] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [agreementResponse, setAgreementResponse] = useState("");
  const [paymentForm, setPaymentForm] = useState({
    paymentMethod: "bank_transfer",
    transactionReference: "",
  });

  const [maintenanceForm, setMaintenanceForm] = useState({
    agreementId: "",
    title: "",
    description: "",
    category: "plumbing",
    priority: "medium",
    images: "",
  });

  const [inspectionForm, setInspectionForm] = useState({
    agreementId: "",
    inspectionType: "routine",
    purpose: "",
    scheduledDate: "",
    timeSlot: "",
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

  const [details, setDetails] = useState(null);

  const fetchDashboardData = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    else setRefreshing(true);

    try {
      const results = await Promise.allSettled([
        api.get("/users/me"),
        api.get("/rental-applications/my-applications", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/rental-agreements/tenant", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/rent-payments/tenant", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/maintenance-requests/tenant", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/property-inspections/tenant", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/notifications", {
          params: { page: 1, limit: 100 },
        }),
        api.get("/notifications/unread-count"),
      ]);

      const getData = (index) =>
        results[index].status === "fulfilled"
          ? results[index].value.data
          : null;

      const profileData = getData(0);
      const applicationData = getData(1);
      const agreementData = getData(2);
      const paymentData = getData(3);
      const maintenanceData = getData(4);
      const inspectionData = getData(5);
      const notificationData = getData(6);
      const unreadData = getData(7);

      if (profileData?.user) {
        setUser(profileData.user);
        localStorage.setItem("user", JSON.stringify(profileData.user));

        setProfileForm({
          name: profileData.user.name || "",
          email: profileData.user.email || "",
          phone: profileData.user.phone || "",
        });
      }

      if (applicationData) {
        setApplications(applicationData.applications || []);
      } else {
        toast.error("Unable to load rental applications.");
      }

      if (agreementData) {
        setAgreements(agreementData.agreements || []);
      } else {
        toast.error("Unable to load rental agreements.");
      }

      if (paymentData) {
        setPayments(paymentData.payments || []);
      } else {
        toast.error("Unable to load rent payments.");
      }

      if (maintenanceData) {
        setMaintenanceRequests(
          maintenanceData.maintenanceRequests || []
        );
      } else {
        toast.error("Unable to load maintenance requests.");
      }

      if (inspectionData) {
        setInspections(inspectionData.inspections || []);
      } else {
        toast.error("Unable to load inspections.");
      }

      if (notificationData) {
        setNotifications(notificationData.notifications || []);
      } else {
        toast.error("Unable to load notifications.");
      }

      if (unreadData) {
        setUnreadCount(unreadData.unreadCount || 0);
      }

      if (!profileData) {
        toast.error("Unable to load your profile.");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activeAgreements = useMemo(
    () => agreements.filter((item) => item.status === "accepted"),
    [agreements]
  );

  const stats = useMemo(
    () => ({
      applications: applications.length,
      agreements: activeAgreements.length,
      pendingPayments: payments.filter((item) => item.status === "pending")
        .length,
      maintenance: maintenanceRequests.filter(
        (item) =>
          !["resolved", "closed", "rejected"].includes(item.status)
      ).length,
    }),
    [applications, activeAgreements, payments, maintenanceRequests]
  );

  const recentNotifications = notifications.slice(0, 5);

  const filteredItems = (items, getStatus) => {
    return items.filter((item) => {
      const statusMatch =
        statusFilter === "all" || getStatus(item) === statusFilter;

      const searchMatch =
        !searchTerm ||
        JSON.stringify(item)
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      return statusMatch && searchMatch;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("You have been logged out.");
    navigate("/login", { replace: true });
  };

  const closeModal = () => {
    setModal(null);
    setDetails(null);
    setAgreementResponse("");
  };

  const handleWithdrawApplication = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to withdraw this rental application?"
      )
    ) {
      return;
    }

    try {
      await api.patch(`/rental-applications/${id}/withdraw`);
      toast.success("Application withdrawn successfully.");
      fetchDashboardData(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleAgreementResponse = async (status) => {
    if (!modal?.id) return;

    setSubmitting(true);

    try {
      const response = await api.patch(
        `/rental-agreements/${modal.id}/respond`,
        {
          status,
          tenantResponse: agreementResponse,
        }
      );

      toast.success(
        response.data.message || "Agreement response submitted."
      );

      closeModal();
      fetchDashboardData(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();

    if (!modal?.id) return;

    setSubmitting(true);

    try {
      const response = await api.patch(
        `/rent-payments/${modal.id}/submit`,
        paymentForm
      );

      toast.success(
        response.data.message || "Payment submitted successfully."
      );

      closeModal();
      setPaymentForm({
        paymentMethod: "bank_transfer",
        transactionReference: "",
      });

      fetchDashboardData(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleMaintenanceSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const images = maintenanceForm.images
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      const payload = {
        agreementId: maintenanceForm.agreementId,
        title: maintenanceForm.title,
        description: maintenanceForm.description,
        category: maintenanceForm.category,
        priority: maintenanceForm.priority,
        images,
      };

      const response = await api.post(
        "/maintenance-requests",
        payload
      );

      toast.success(
        response.data.message || "Maintenance request submitted."
      );

      closeModal();

      setMaintenanceForm({
        agreementId: "",
        title: "",
        description: "",
        category: "plumbing",
        priority: "medium",
        images: "",
      });

      fetchDashboardData(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleInspectionSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const response = await api.post("/property-inspections", {
        ...inspectionForm,
      });

      toast.success(
        response.data.message || "Inspection request submitted."
      );

      closeModal();

      setInspectionForm({
        agreementId: "",
        inspectionType: "routine",
        purpose: "",
        scheduledDate: "",
        timeSlot: "",
      });

      fetchDashboardData(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelInspection = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to cancel this inspection?"
      )
    ) {
      return;
    }

    try {
      await api.patch(`/property-inspections/${id}/status`, {
        status: "cancelled",
      });

      toast.success("Inspection cancelled successfully.");
      fetchDashboardData(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteNotification = async (id) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      const notification = notifications.find(
        (item) => item._id === id
      );

      await api.delete(`/notifications/${id}`);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (notification && !notification.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      toast.success("Notification deleted.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const response = await api.patch("/users/me", profileForm);

      setUser(response.data.user);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      toast.success(response.data.message || "Profile updated.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const response = await api.patch(
        "/users/change-password",
        passwordForm
      );

      toast.success(response.data.message || "Password changed.");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const openDetails = async (type, id) => {
    setModal({ type: "details", title: "Details" });
    setDetails({ loading: true, type });

    const endpoints = {
      application: `/rental-applications/${id}`,
      agreement: `/rental-agreements/${id}`,
      payment: `/rent-payments/${id}`,
      maintenance: `/maintenance-requests/${id}`,
      inspection: `/property-inspections/${id}`,
    };

    try {
      const response = await api.get(endpoints[type]);

      setDetails({
        loading: false,
        type,
        data:
          response.data.application ||
          response.data.agreement ||
          response.data.payment ||
          response.data.maintenanceRequest ||
          response.data.inspection,
      });
    } catch (error) {
      setDetails({ loading: false, error: getErrorMessage(error) });
    }
  };

  const navigateToTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setSearchTerm("");
    setStatusFilter("all");
  };

  const propertyTitle = (item) =>
    item.property?.title || "Property";

  const ownerName = (item) =>
    item.owner?.name || "Property owner";

  const renderSearchAndFilter = (statuses = []) => (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99BA0]"
        />
        <input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search..."
          className={`${inputClass} pl-11`}
        />
      </div>

      {statuses.length > 0 && (
        <div className="relative sm:w-52">
          <Filter
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#756B70]"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={`${inputClass} pl-9`}
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="mb-7 overflow-hidden rounded-3xl bg-[#482D3F] p-7 text-white sm:p-9">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#E8B79F]">
            Tenant Dashboard
          </p>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Welcome back, {user.name?.split(" ")[0] || "Tenant"}.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
            Manage your rental applications, agreements, payments and
            property services from one place.
          </p>
          <button
            onClick={() => navigate("/properties")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A94F38]"
          >
            Explore properties <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Applications"
          value={stats.applications}
          description="Your submitted applications"
          icon={FileText}
          accent="#C66B50"
        />
        <StatCard
          title="Active Agreements"
          value={stats.agreements}
          description="Accepted rental agreements"
          icon={FileCheck}
          accent="#25845E"
        />
        <StatCard
          title="Pending Payments"
          value={stats.pendingPayments}
          description="Payments awaiting submission"
          icon={Wallet}
          accent="#D49A3A"
        />
        <StatCard
          title="Maintenance"
          value={stats.maintenance}
          description="Active maintenance requests"
          icon={Wrench}
          accent="#6A75B8"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE2DC] bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#482D3F]">
                Recent Applications
              </h3>
              <p className="mt-1 text-xs text-[#756B70]">
                Your latest rental applications
              </p>
            </div>
            <button
              onClick={() => navigateToTab("applications")}
              className="text-xs font-semibold text-[#C66B50] hover:underline"
            >
              View all
            </button>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No applications yet"
              description="Your submitted rental applications will appear here."
            />
          ) : (
            <div className="space-y-4">
              {applications.slice(0, 4).map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 border-b border-[#F0EAE5] pb-4 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#482D3F]">
                      {propertyTitle(item)}
                    </p>
                    <p className="mt-1 text-xs text-[#756B70]">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#EAE2DC] bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#482D3F]">
                Recent Notifications
              </h3>
              <p className="mt-1 text-xs text-[#756B70]">
                Latest account updates
              </p>
            </div>
            <button
              onClick={() => navigateToTab("notifications")}
              className="text-xs font-semibold text-[#C66B50] hover:underline"
            >
              View all
            </button>
          </div>

          {recentNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description="You are all caught up."
            />
          ) : (
            <div className="space-y-4">
              {recentNotifications.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-3 border-b border-[#F0EAE5] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                    <Bell size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#482D3F]">
                      {item.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#756B70]">
                      {item.message}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A99BA0]">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                  {!item.isRead && (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#C66B50]" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[#EAE2DC] bg-white p-6">
        <h3 className="mb-4 font-bold text-[#482D3F]">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Explore Properties",
              icon: Home,
              action: () => navigate("/properties"),
            },
            {
              label: "View Agreements",
              icon: FileCheck,
              action: () => navigateToTab("agreements"),
            },
            {
              label: "Make a Payment",
              icon: CreditCard,
              action: () => navigateToTab("payments"),
            },
            {
              label: "Request Maintenance",
              icon: Wrench,
              action: () => {
                if (activeAgreements.length === 0) {
                  toast.error(
                    "You need an accepted rental agreement first."
                  );
                  return;
                }
                setMaintenanceForm((previous) => ({
                  ...previous,
                  agreementId: activeAgreements[0]._id,
                }));
                setModal({ type: "maintenance" });
              },
            },
          ].map((action) => (
            <button
              key={action.label}
              onClick={action.action}
              className="flex items-center gap-3 rounded-xl border border-[#EAE2DC] p-4 text-left transition hover:border-[#C66B50] hover:bg-[#FFFCF8]"
            >
              <action.icon size={20} className="text-[#C66B50]" />
              <span className="text-sm font-semibold text-[#482D3F]">
                {action.label}
              </span>
              <ChevronRight size={16} className="ml-auto text-[#A99BA0]" />
            </button>
          ))}
        </div>
      </div>
    </>
  );

  const renderApplications = () => {
    const items = filteredItems(
      applications,
      (item) => item.status
    );

    return (
      <>
        <SectionHeading
          eyebrow="Rental Activity"
          title="My Applications"
          description="Track your rental applications and their review status."
          action={
            <SecondaryButton onClick={() => navigate("/properties")}>
              <Plus size={16} /> Find Properties
            </SecondaryButton>
          }
        />

        {renderSearchAndFilter([
          "pending",
          "approved",
          "rejected",
          "withdrawn",
        ])}

        {items.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications found"
            description="Applications you submit for properties will appear here."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#EAE2DC] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                      <Building2 size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#482D3F]">
                        {propertyTitle(item)}
                      </h3>
                      <p className="mt-1 text-xs text-[#756B70]">
                        {item.property?.address?.city ||
                          item.property?.address?.street ||
                          "Property address"}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#C66B50]">
                        {formatCurrency(item.property?.rentAmount)}
                        <span className="font-normal text-[#756B70]">
                          {" "}
                          / {item.property?.rentFrequency || "month"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#FFFCF8] p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[#756B70]">Move-in date</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.moveInDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Occupants</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {item.numberOfOccupants || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Submitted</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>

                {item.ownerResponse && (
                  <div className="mt-4 rounded-xl bg-[#F5EFE6] p-4">
                    <p className="text-xs font-bold text-[#482D3F]">
                      Owner Response
                    </p>
                    <p className="mt-1 text-sm text-[#756B70]">
                      {item.ownerResponse}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <SecondaryButton
                    onClick={() =>
                      openDetails("application", item._id)
                    }
                  >
                    <Eye size={15} /> View Details
                  </SecondaryButton>

                  {item.status === "pending" && (
                    <button
                      onClick={() =>
                        handleWithdrawApplication(item._id)
                      }
                      className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Withdraw Application
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderAgreements = () => {
    const items = filteredItems(
      agreements,
      (item) => item.status
    );

    return (
      <>
        <SectionHeading
          eyebrow="Your Rental"
          title="Rental Agreements"
          description="Review agreements shared by your property owners."
        />

        {renderSearchAndFilter([
          "pending_tenant",
          "accepted",
          "rejected",
          "terminated",
          "expired",
        ])}

        {items.length === 0 ? (
          <EmptyState
            icon={FileCheck}
            title="No rental agreements"
            description="Rental agreements received from property owners will appear here."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#EAE2DC] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-bold text-[#482D3F]">
                      {propertyTitle(item)}
                    </h3>
                    <p className="mt-1 text-sm text-[#756B70]">
                      Owner: {ownerName(item)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-[#756B70]">Monthly Rent</p>
                    <p className="mt-1 text-sm font-bold text-[#482D3F]">
                      {formatCurrency(item.rentAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">
                      Security Deposit
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#482D3F]">
                      {formatCurrency(item.securityDeposit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Start Date</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.startDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">End Date</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.endDate)}
                    </p>
                  </div>
                </div>

                {item.terms && (
                  <div className="mt-4 rounded-xl bg-[#FFFCF8] p-4">
                    <p className="text-xs font-bold text-[#482D3F]">
                      Agreement Terms
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#756B70]">
                      {item.terms}
                    </p>
                  </div>
                )}

                {item.tenantResponse && (
                  <p className="mt-3 text-sm text-[#756B70]">
                    Your response: {item.tenantResponse}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <SecondaryButton
                    onClick={() =>
                      openDetails("agreement", item._id)
                    }
                  >
                    <Eye size={15} /> View Agreement
                  </SecondaryButton>

                  {item.status === "pending_tenant" && (
                    <>
                      <PrimaryButton
                        onClick={() => {
                          setAgreementResponse("");
                          setModal({
                            type: "agreement-response",
                            id: item._id,
                            status: "accepted",
                          });
                        }}
                      >
                        <Check size={15} /> Accept
                      </PrimaryButton>

                      <button
                        onClick={() => {
                          setAgreementResponse("");
                          setModal({
                            type: "agreement-response",
                            id: item._id,
                            status: "rejected",
                          });
                        }}
                        className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <X size={15} className="mr-1 inline" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderPayments = () => {
    const items = filteredItems(payments, (item) => item.status);

    return (
      <>
        <SectionHeading
          eyebrow="Financial Overview"
          title="Rent Payments"
          description="View rent payment records and submit your payments."
        />

        {renderSearchAndFilter([
          "pending",
          "submitted",
          "paid",
          "rejected",
        ])}

        {items.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No payment records"
            description="Rent payment records created by your property owner will appear here."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#EAE2DC] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-bold text-[#482D3F]">
                      {propertyTitle(item)}
                    </h3>
                    <p className="mt-1 text-sm text-[#756B70]">
                      Owner: {ownerName(item)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#FFFCF8] p-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-[#756B70]">Amount</p>
                    <p className="mt-1 text-lg font-bold text-[#482D3F]">
                      {formatCurrency(item.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Due Date</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.dueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Billing Start</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.billingPeriodStart)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Billing End</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.billingPeriodEnd)}
                    </p>
                  </div>
                </div>

                {item.paymentMethod && (
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#756B70]">
                    <span>
                      Method:{" "}
                      <strong className="text-[#482D3F]">
                        {formatStatus(item.paymentMethod)}
                      </strong>
                    </span>
                    {item.transactionReference && (
                      <span>
                        Reference:{" "}
                        <strong className="text-[#482D3F]">
                          {item.transactionReference}
                        </strong>
                      </span>
                    )}
                  </div>
                )}

                {item.ownerResponse && (
                  <div className="mt-4 rounded-xl bg-[#F5EFE6] p-4">
                    <p className="text-xs font-bold text-[#482D3F]">
                      Owner Response
                    </p>
                    <p className="mt-1 text-sm text-[#756B70]">
                      {item.ownerResponse}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <SecondaryButton
                    onClick={() => openDetails("payment", item._id)}
                  >
                    <Eye size={15} /> View Details
                  </SecondaryButton>

                  {item.status === "pending" && (
                    <PrimaryButton
                      onClick={() => {
                        setPaymentForm({
                          paymentMethod: "bank_transfer",
                          transactionReference: "",
                        });
                        setModal({
                          type: "payment",
                          id: item._id,
                        });
                      }}
                    >
                      <CreditCard size={15} /> Submit Payment
                    </PrimaryButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderMaintenance = () => {
    const items = filteredItems(
      maintenanceRequests,
      (item) => item.status
    );

    return (
      <>
        <SectionHeading
          eyebrow="Property Services"
          title="Maintenance Requests"
          description="Report property issues and track their progress."
          action={
            <PrimaryButton
              onClick={() => {
                if (activeAgreements.length === 0) {
                  toast.error(
                    "You need an accepted rental agreement to request maintenance."
                  );
                  return;
                }

                setMaintenanceForm({
                  agreementId: activeAgreements[0]._id,
                  title: "",
                  description: "",
                  category: "plumbing",
                  priority: "medium",
                  images: "",
                });

                setModal({ type: "maintenance" });
              }}
            >
              <Plus size={16} /> New Request
            </PrimaryButton>
          }
        />

        {renderSearchAndFilter([
          "submitted",
          "under_review",
          "approved",
          "rejected",
          "in_progress",
          "resolved",
          "closed",
        ])}

        {items.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No maintenance requests"
            description="Your maintenance requests will appear here once submitted."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#EAE2DC] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-bold text-[#482D3F]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#756B70]">
                      {propertyTitle(item)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <p className="mt-4 text-sm leading-6 text-[#756B70]">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-[#F5EFE6] px-3 py-1.5 text-xs font-semibold text-[#482D3F]">
                    {formatStatus(item.category)}
                  </span>
                  <span className="rounded-lg bg-[#FFFCF8] px-3 py-1.5 text-xs font-semibold text-[#756B70]">
                    Priority: {formatStatus(item.priority)}
                  </span>
                  <span className="rounded-lg bg-[#FFFCF8] px-3 py-1.5 text-xs text-[#756B70]">
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                {item.ownerResponse && (
                  <div className="mt-4 rounded-xl bg-[#F5EFE6] p-4">
                    <p className="text-xs font-bold text-[#482D3F]">
                      Owner Response
                    </p>
                    <p className="mt-1 text-sm text-[#756B70]">
                      {item.ownerResponse}
                    </p>
                  </div>
                )}

                <div className="mt-4">
                  <SecondaryButton
                    onClick={() =>
                      openDetails("maintenance", item._id)
                    }
                  >
                    <Eye size={15} /> View Details
                  </SecondaryButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderInspections = () => {
    const items = filteredItems(inspections, (item) => item.status);

    return (
      <>
        <SectionHeading
          eyebrow="Property Management"
          title="Property Inspections"
          description="Request inspections and manage your inspection schedule."
          action={
            <PrimaryButton
              onClick={() => {
                if (activeAgreements.length === 0) {
                  toast.error(
                    "You need an accepted rental agreement to request an inspection."
                  );
                  return;
                }

                setInspectionForm({
                  agreementId: activeAgreements[0]._id,
                  inspectionType: "routine",
                  purpose: "",
                  scheduledDate: "",
                  timeSlot: "",
                });

                setModal({ type: "inspection" });
              }}
            >
              <Plus size={16} /> Request Inspection
            </PrimaryButton>
          }
        />

        {renderSearchAndFilter([
          "requested",
          "approved",
          "rescheduled",
          "rejected",
          "completed",
          "cancelled",
        ])}

        {items.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No inspections"
            description="Your property inspection requests and scheduled inspections will appear here."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#EAE2DC] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-bold text-[#482D3F]">
                      {propertyTitle(item)}
                    </h3>
                    <p className="mt-1 text-sm text-[#756B70]">
                      {formatStatus(item.inspectionType)} Inspection
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-[#FFFCF8] p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-[#756B70]">Scheduled Date</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {formatDate(item.scheduledDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Time Slot</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {item.timeSlot}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#756B70]">Requested By</p>
                    <p className="mt-1 text-sm font-semibold text-[#482D3F]">
                      {item.requestedBy?.name || "Tenant / Owner"}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-bold text-[#482D3F]">
                    Purpose
                  </p>
                  <p className="mt-1 text-sm text-[#756B70]">
                    {item.purpose}
                  </p>
                </div>

                {item.ownerNotes && (
                  <div className="mt-4 rounded-xl bg-[#F5EFE6] p-4">
                    <p className="text-xs font-bold text-[#482D3F]">
                      Owner Notes
                    </p>
                    <p className="mt-1 text-sm text-[#756B70]">
                      {item.ownerNotes}
                    </p>
                  </div>
                )}

                {item.inspectionReport && (
                  <div className="mt-4 rounded-xl bg-[#FFFCF8] p-4">
                    <p className="text-xs font-bold text-[#482D3F]">
                      Inspection Report
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[#756B70]">
                      {item.inspectionReport}
                    </p>
                  </div>
                )}

                {Array.isArray(item.findings) &&
                  item.findings.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-bold text-[#482D3F]">
                        Findings
                      </p>
                      <ul className="list-inside list-disc space-y-1 text-sm text-[#756B70]">
                        {item.findings.map((finding, index) => (
                          <li key={`${item._id}-${index}`}>{finding}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <SecondaryButton
                    onClick={() =>
                      openDetails("inspection", item._id)
                    }
                  >
                    <Eye size={15} /> View Details
                  </SecondaryButton>

                  {["requested", "approved", "rescheduled"].includes(
                    item.status
                  ) && (
                    <button
                      onClick={() =>
                        handleCancelInspection(item._id)
                      }
                      className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Cancel Inspection
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderNotifications = () => (
    <>
      <SectionHeading
        eyebrow="Stay Updated"
        title="Notifications"
        description="Important updates about your rental activity."
        action={
          <SecondaryButton
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheckIcon /> Mark All Read
          </SecondaryButton>
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You do not have any notifications at the moment."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              className={`rounded-2xl border p-5 ${
                item.isRead
                  ? "border-[#EAE2DC] bg-white"
                  : "border-[#E8C7B8] bg-[#FFF9F5]"
              }`}
            >
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                  <Bell size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[#482D3F]">
                      {item.title}
                    </h3>
                    {!item.isRead && (
                      <span className="rounded-full bg-[#C66B50] px-2 py-0.5 text-[10px] font-bold text-white">
                        NEW
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-6 text-[#756B70]">
                    {item.message}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#A99BA0]">
                    <span>{formatDateTime(item.createdAt)}</span>
                    <span>{formatStatus(item.type)}</span>
                    {item.sender?.name && (
                      <span>From: {item.sender.name}</span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {!item.isRead && (
                      <button
                        onClick={() => handleMarkRead(item._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5EFE6] px-3 py-2 text-xs font-semibold text-[#482D3F] hover:bg-[#EADFD4]"
                      >
                        <Check size={14} /> Mark as read
                      </button>
                    )}
                    <button
                      onClick={() =>
                        handleDeleteNotification(item._id)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} /> Delete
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

  const renderProfile = () => (
    <>
      <SectionHeading
        eyebrow="Account Management"
        title="My Profile"
        description="Manage your personal information and account security."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE2DC] bg-white p-6">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-[#F5EFE6] text-[#482D3F]">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={30} />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#482D3F]">
                {user.name || "Tenant"}
              </h3>
              <p className="text-sm text-[#756B70]">
                Tenant Account
              </p>
              <p className="mt-1 text-xs text-[#A99BA0]">
                Member since {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <FormField label="Full Name" required>
              <input
                className={inputClass}
                value={profileForm.name}
                onChange={(event) =>
                  setProfileForm((previous) => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                maxLength={100}
                required
              />
            </FormField>

            <FormField label="Email Address" required>
              <input
                type="email"
                className={inputClass}
                value={profileForm.email}
                onChange={(event) =>
                  setProfileForm((previous) => ({
                    ...previous,
                    email: event.target.value,
                  }))
                }
                required
              />
            </FormField>

            <FormField label="Phone Number">
              <input
                className={inputClass}
                value={profileForm.phone}
                onChange={(event) =>
                  setProfileForm((previous) => ({
                    ...previous,
                    phone: event.target.value,
                  }))
                }
                maxLength={20}
              />
            </FormField>

            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#FFFCF8] p-3 text-xs text-[#756B70]">
              <ShieldCheck size={16} className="text-[#C66B50]" />
              {user.isEmailVerified
                ? "Your email address is verified."
                : "Your email address is not verified."}
            </div>

            <PrimaryButton type="submit" loading={submitting}>
              Save Profile
            </PrimaryButton>
          </form>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#EAE2DC] bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                <Lock size={19} />
              </div>
              <div>
                <h3 className="font-bold text-[#482D3F]">
                  Change Password
                </h3>
                <p className="text-xs text-[#756B70]">
                  Update your account password.
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <FormField label="Current Password" required>
                <input
                  type="password"
                  className={inputClass}
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      currentPassword: event.target.value,
                    }))
                  }
                  required
                />
              </FormField>

              <FormField label="New Password" required>
                <input
                  type="password"
                  className={inputClass}
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      newPassword: event.target.value,
                    }))
                  }
                  minLength={8}
                  required
                />
              </FormField>

              <FormField label="Confirm New Password" required>
                <input
                  type="password"
                  className={inputClass}
                  value={passwordForm.confirmPassword}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      confirmPassword: event.target.value,
                    }))
                  }
                  minLength={8}
                  required
                />
              </FormField>

              <PrimaryButton type="submit" loading={submitting}>
                Update Password
              </PrimaryButton>
            </form>
          </div>

          <div className="rounded-2xl border border-[#EAE2DC] bg-white p-6">
            <h3 className="font-bold text-[#482D3F]">
              Account Information
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#756B70]">Account Role</span>
                <span className="font-semibold capitalize text-[#482D3F]">
                  {user.role || "tenant"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#756B70]">Account Status</span>
                <span className="font-semibold text-emerald-700">
                  {user.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#756B70]">Email Verification</span>
                <span className="font-semibold text-[#482D3F]">
                  {user.isEmailVerified ? "Verified" : "Not Verified"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderModalContent = () => {
    if (!modal) return null;

    if (modal.type === "agreement-response") {
      return (
        <Modal
          title={
            modal.status === "accepted"
              ? "Accept Rental Agreement"
              : "Reject Rental Agreement"
          }
          description="You can include an optional response to the property owner."
          onClose={closeModal}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleAgreementResponse(modal.status);
            }}
            className="space-y-4"
          >
            <FormField label="Your Response">
              <textarea
                className={inputClass}
                rows={4}
                maxLength={1000}
                value={agreementResponse}
                onChange={(event) =>
                  setAgreementResponse(event.target.value)
                }
                placeholder="Write your response..."
              />
            </FormField>

            <div className="flex justify-end gap-2">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" loading={submitting}>
                Confirm {modal.status === "accepted" ? "Accept" : "Reject"}
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      );
    }

    if (modal.type === "payment") {
      return (
        <Modal
          title="Submit Rent Payment"
          description="Enter your payment details. Your owner will verify the payment."
          onClose={closeModal}
        >
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <FormField label="Payment Method" required>
              <select
                className={inputClass}
                value={paymentForm.paymentMethod}
                onChange={(event) =>
                  setPaymentForm((previous) => ({
                    ...previous,
                    paymentMethod: event.target.value,
                    transactionReference: "",
                  }))
                }
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="online">Online</option>
              </select>
            </FormField>

            {paymentForm.paymentMethod === "bank_transfer" && (
              <FormField label="Transaction Reference" required>
                <input
                  className={inputClass}
                  value={paymentForm.transactionReference}
                  onChange={(event) =>
                    setPaymentForm((previous) => ({
                      ...previous,
                      transactionReference: event.target.value,
                    }))
                  }
                  placeholder="Enter your bank transaction reference"
                  required
                />
              </FormField>
            )}

            <div className="rounded-xl bg-[#F5EFE6] p-4 text-sm text-[#756B70]">
              Submitting this record does not automatically mark the payment
              as paid. The property owner must verify it.
            </div>

            <div className="flex justify-end gap-2">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" loading={submitting}>
                <Send size={15} /> Submit Payment
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      );
    }

    if (modal.type === "maintenance") {
      return (
        <Modal
          title="New Maintenance Request"
          description="Describe the issue with your rented property."
          onClose={closeModal}
          wide
        >
          <form onSubmit={handleMaintenanceSubmit} className="space-y-4">
            <FormField label="Rental Agreement" required>
              <select
                className={inputClass}
                value={maintenanceForm.agreementId}
                onChange={(event) =>
                  setMaintenanceForm((previous) => ({
                    ...previous,
                    agreementId: event.target.value,
                  }))
                }
                required
              >
                <option value="">Select agreement</option>
                {activeAgreements.map((agreement) => (
                  <option key={agreement._id} value={agreement._id}>
                    {propertyTitle(agreement)}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Request Title" required>
              <input
                className={inputClass}
                value={maintenanceForm.title}
                onChange={(event) =>
                  setMaintenanceForm((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                maxLength={150}
                placeholder="e.g. Water leakage in bathroom"
                required
              />
            </FormField>

            <FormField label="Description" required>
              <textarea
                className={inputClass}
                rows={4}
                value={maintenanceForm.description}
                onChange={(event) =>
                  setMaintenanceForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                maxLength={2000}
                placeholder="Explain the issue..."
                required
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Category" required>
                <select
                  className={inputClass}
                  value={maintenanceForm.category}
                  onChange={(event) =>
                    setMaintenanceForm((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                >
                  {[
                    "plumbing",
                    "electrical",
                    "structural",
                    "appliance",
                    "cleaning",
                    "pest_control",
                    "other",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {formatStatus(item)}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Priority" required>
                <select
                  className={inputClass}
                  value={maintenanceForm.priority}
                  onChange={(event) =>
                    setMaintenanceForm((previous) => ({
                      ...previous,
                      priority: event.target.value,
                    }))
                  }
                >
                  {["low", "medium", "high", "urgent"].map((item) => (
                    <option key={item} value={item}>
                      {formatStatus(item)}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <FormField label="Image URLs (Optional)">
              <textarea
                className={inputClass}
                rows={3}
                value={maintenanceForm.images}
                onChange={(event) =>
                  setMaintenanceForm((previous) => ({
                    ...previous,
                    images: event.target.value,
                  }))
                }
                placeholder={"Enter one HTTP/HTTPS image URL per line"}
              />
              <span className="mt-1 block text-xs text-[#756B70]">
                Maximum 5 image URLs. Image upload is not included in this API.
              </span>
            </FormField>

            <div className="flex justify-end gap-2">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" loading={submitting}>
                <Send size={15} /> Submit Request
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      );
    }

    if (modal.type === "inspection") {
      return (
        <Modal
          title="Request Property Inspection"
          description="Choose a preferred date and time for your inspection."
          onClose={closeModal}
        >
          <form onSubmit={handleInspectionSubmit} className="space-y-4">
            <FormField label="Rental Agreement" required>
              <select
                className={inputClass}
                value={inspectionForm.agreementId}
                onChange={(event) =>
                  setInspectionForm((previous) => ({
                    ...previous,
                    agreementId: event.target.value,
                  }))
                }
                required
              >
                <option value="">Select agreement</option>
                {activeAgreements.map((agreement) => (
                  <option key={agreement._id} value={agreement._id}>
                    {propertyTitle(agreement)}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Inspection Type" required>
              <select
                className={inputClass}
                value={inspectionForm.inspectionType}
                onChange={(event) =>
                  setInspectionForm((previous) => ({
                    ...previous,
                    inspectionType: event.target.value,
                  }))
                }
              >
                {[
                  "routine",
                  "move_in",
                  "move_out",
                  "maintenance",
                  "follow_up",
                  "other",
                ].map((item) => (
                  <option key={item} value={item}>
                    {formatStatus(item)}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Purpose" required>
              <textarea
                className={inputClass}
                rows={3}
                maxLength={1500}
                value={inspectionForm.purpose}
                onChange={(event) =>
                  setInspectionForm((previous) => ({
                    ...previous,
                    purpose: event.target.value,
                  }))
                }
                placeholder="Explain why you need this inspection..."
                required
              />
            </FormField>

            <FormField label="Preferred Date" required>
              <input
                type="date"
                className={inputClass}
                min={new Date(Date.now() + 86400000)
                  .toISOString()
                  .split("T")[0]}
                value={inspectionForm.scheduledDate}
                onChange={(event) =>
                  setInspectionForm((previous) => ({
                    ...previous,
                    scheduledDate: event.target.value,
                  }))
                }
                required
              />
            </FormField>

            <FormField label="Preferred Time Slot" required>
              <input
                className={inputClass}
                maxLength={100}
                value={inspectionForm.timeSlot}
                onChange={(event) =>
                  setInspectionForm((previous) => ({
                    ...previous,
                    timeSlot: event.target.value,
                  }))
                }
                placeholder="e.g. 10:00 AM - 11:00 AM"
                required
              />
            </FormField>

            <div className="rounded-xl bg-[#F5EFE6] p-4 text-sm text-[#756B70]">
              Your inspection will remain in requested status until the
              property owner reviews it.
            </div>

            <div className="flex justify-end gap-2">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" loading={submitting}>
                <Send size={15} /> Send Request
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      );
    }

    if (modal.type === "details") {
      if (details?.loading || !details) {
        return (
          <Modal
            title="Loading Details"
            onClose={closeModal}
          >
            <LoadingState />
          </Modal>
        );
      }

      if (details.error) {
        return (
          <Modal title="Unable to Load Details" onClose={closeModal}>
            <p className="text-sm text-red-600">{details.error}</p>
          </Modal>
        );
      }

      const data = details.data || {};

      const displayFields = {
        application: [
          ["Property", data.property?.title],
          ["Status", formatStatus(data.status)],
          ["Move-in Date", formatDate(data.moveInDate)],
          ["Occupants", data.numberOfOccupants],
          ["Submitted", formatDateTime(data.createdAt)],
          ["Message", data.message],
          ["Owner Response", data.ownerResponse],
        ],
        agreement: [
          ["Property", data.property?.title],
          ["Owner", data.owner?.name],
          ["Rent", formatCurrency(data.rentAmount)],
          ["Security Deposit", formatCurrency(data.securityDeposit)],
          ["Rent Frequency", data.rentFrequency],
          ["Start Date", formatDate(data.startDate)],
          ["End Date", formatDate(data.endDate)],
          ["Status", formatStatus(data.status)],
          ["Terms", data.terms],
          ["Tenant Response", data.tenantResponse],
        ],
        payment: [
          ["Property", data.property?.title],
          ["Amount", formatCurrency(data.amount)],
          ["Status", formatStatus(data.status)],
          ["Due Date", formatDate(data.dueDate)],
          ["Payment Method", formatStatus(data.paymentMethod)],
          ["Transaction Reference", data.transactionReference],
          ["Payment Date", formatDate(data.paymentDate)],
          ["Owner Response", data.ownerResponse],
        ],
        maintenance: [
          ["Title", data.title],
          ["Property", data.property?.title],
          ["Category", formatStatus(data.category)],
          ["Priority", formatStatus(data.priority)],
          ["Status", formatStatus(data.status)],
          ["Description", data.description],
          ["Owner Response", data.ownerResponse],
          ["Submitted", formatDateTime(data.createdAt)],
        ],
        inspection: [
          ["Property", data.property?.title],
          ["Inspection Type", formatStatus(data.inspectionType)],
          ["Status", formatStatus(data.status)],
          ["Purpose", data.purpose],
          ["Scheduled Date", formatDate(data.scheduledDate)],
          ["Time Slot", data.timeSlot],
          ["Owner Notes", data.ownerNotes],
          ["Inspection Report", data.inspectionReport],
        ],
      };

      return (
        <Modal
          title="Record Details"
          description="Information retrieved from your Rentify account."
          onClose={closeModal}
          wide
        >
          <div className="space-y-4">
            {displayFields[details.type]?.map(([label, value]) => {
              if (
                value === undefined ||
                value === null ||
                value === ""
              ) {
                return null;
              }

              return (
                <div
                  key={label}
                  className="border-b border-[#F0EAE5] pb-3 last:border-0"
                >
                  <p className="text-xs font-semibold text-[#A99BA0]">
                    {label}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#482D3F]">
                    {String(value)}
                  </p>
                </div>
              );
            })}

            {details.type === "inspection" &&
              Array.isArray(data.findings) &&
              data.findings.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#A99BA0]">
                    Findings
                  </p>
                  <ul className="list-inside list-disc text-sm text-[#482D3F]">
                    {data.findings.map((finding, index) => (
                      <li key={index}>{finding}</li>
                    ))}
                  </ul>
                </div>
              )}

            <div className="flex justify-end">
              <PrimaryButton onClick={closeModal}>Close</PrimaryButton>
            </div>
          </div>
        </Modal>
      );
    }

    return null;
  };

  const activeNavigation = NAVIGATION.find(
    (item) => item.id === activeTab
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFCF8]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#482D3F] text-white">
            <Home size={30} />
          </div>
          <RefreshCw className="animate-spin text-[#C66B50]" size={24} />
          <p className="text-sm text-[#756B70]">
            Loading your Rentify dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-[#29262B]">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#30202B]/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#482D3F] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-white/10 px-6">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C66B50]">
              <Home size={23} />
            </div>
            <div className="text-left">
              <p className="text-xl font-extrabold tracking-wide">RENTIFY</p>
              <p className="text-[10px] tracking-[0.2em] text-white/60">
                TENANT PORTAL
              </p>
            </div>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
            Workspace
          </p>

          <nav className="space-y-1">
            {NAVIGATION.map((item) => {
              const Icon = item.icon;
              const selected = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => navigateToTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? "bg-[#C66B50] text-white shadow-lg shadow-black/10"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>

                  {item.id === "notifications" && unreadCount > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-bold text-[#482D3F]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#D6AD72] text-[#482D3F]">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={20} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {user.name || "Tenant"}
              </p>
              <p className="truncate text-xs text-white/55">
                {user.email || "Tenant Account"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-[270px]">
        <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-[#EAE2DC] bg-[#FFFCF8]/95 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#EAE2DC] p-2 text-[#482D3F] lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-xs text-[#756B70]">
                Tenant Portal / {activeNavigation?.label}
              </p>
              <h1 className="mt-1 text-lg font-bold text-[#482D3F]">
                {activeNavigation?.label || "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => fetchDashboardData(false)}
              disabled={refreshing}
              title="Refresh dashboard"
              className="rounded-xl border border-[#EAE2DC] bg-white p-2.5 text-[#756B70] transition hover:bg-[#F5EFE6] disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>

            <button
              onClick={() => navigateToTab("notifications")}
              className="relative rounded-xl border border-[#EAE2DC] bg-white p-2.5 text-[#756B70] transition hover:bg-[#F5EFE6]"
              title="Notifications"
            >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C66B50] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => navigateToTab("profile")}
              className="hidden items-center gap-2 rounded-xl border border-[#EAE2DC] bg-white px-3 py-2 sm:flex"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5EFE6] text-[#482D3F]">
                <UserRound size={16} />
              </div>
              <span className="max-w-[130px] truncate text-sm font-semibold text-[#482D3F]">
                {user.name || "My Account"}
              </span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-8">
          {activeTab === "overview" && renderOverview()}
          {activeTab === "applications" && renderApplications()}
          {activeTab === "agreements" && renderAgreements()}
          {activeTab === "payments" && renderPayments()}
          {activeTab === "maintenance" && renderMaintenance()}
          {activeTab === "inspections" && renderInspections()}
          {activeTab === "notifications" && renderNotifications()}
          {activeTab === "profile" && renderProfile()}

          <footer className="mt-10 border-t border-[#EAE2DC] pt-5">
            <div className="flex flex-col justify-between gap-2 text-xs text-[#A99BA0] sm:flex-row">
              <p>© {new Date().getFullYear()} Rentify. All rights reserved.</p>
              <p>Find your place. Feel at home.</p>
            </div>
          </footer>
        </main>
      </div>

      {renderModalContent()}
    </div>
  );
}

function CheckCheckIcon() {
  return <CheckCircle2 size={16} />;
}

export default TenantDashboard;
