
import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Save,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  CalendarDays,
  LockKeyhole,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

function AdminSettings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    isEmailVerified: false,
    isActive: true,
    createdAt: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/me");
      const user = response.data.user;

      setProfile(user);

      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...user,
        })
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load account settings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("/users/me", formData);
      const updatedUser = response.data.user;

      setProfile(updatedUser);

      setFormData({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
      });

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...updatedUser,
        })
      );

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((current) => ({
      ...current,
      [name]: value,
    }));

    setPasswordError("");
    setPasswordSuccess("");
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (passwordData.newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (
      passwordData.newPassword !== passwordData.confirmPassword
    ) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (
      passwordData.currentPassword === passwordData.newPassword
    ) {
      setPasswordError(
        "New password must be different from current password."
      );
      return;
    }

    try {
      setChangingPassword(true);

      await api.patch("/users/change-password", passwordData);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      });

      setPasswordSuccess(
        "Your password has been changed successfully."
      );
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          "Failed to change your password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const renderPasswordInput = (name, label, placeholder) => {
    const visible = showPasswords[name];

    return (
      <div>
        <label
          htmlFor={name}
          className="mb-2 block text-sm font-semibold text-[#685563]"
        >
          {label}
        </label>

        <div className="flex items-center gap-3 rounded-xl border border-[#EAE2DC] px-4 py-3 transition focus-within:border-[#C66B50]">
          <LockKeyhole
            size={18}
            className="shrink-0 text-[#A99FA0]"
          />

          <input
            id={name}
            name={name}
            type={visible ? "text" : "password"}
            value={passwordData[name]}
            onChange={handlePasswordChange}
            minLength={name === "currentPassword" ? undefined : 8}
            required
            autoComplete="new-password"
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-[#29262B] outline-none"
          />

          <button
            type="button"
            onClick={() => togglePasswordVisibility(name)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="shrink-0 text-[#968B8D] transition hover:text-[#482D3F]"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout title="Settings">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-[#482D3F]">
          Account Settings
        </h2>

        <p className="mt-2 text-sm text-[#968B8D]">
          Manage your administrator profile and account information.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center rounded-2xl border border-[#EAE2DC] bg-white px-5 py-16">
          <RefreshCw
            size={30}
            className="animate-spin text-[#A85C49]"
          />
          <p className="mt-3 text-sm text-[#968B8D]">
            Loading account settings...
          </p>
        </div>
      ) : (
        <>
          {error && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                className="font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <ShieldCheck size={18} />
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <section className="overflow-hidden rounded-2xl border border-[#EAE2DC] bg-white shadow-sm">
                <div className="border-b border-[#F0EBE6] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                      <UserRound size={21} />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#482D3F]">
                        Profile Information
                      </h3>
                      <p className="mt-1 text-xs text-[#968B8D]">
                        Update your personal account details.
                      </p>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="space-y-5 p-5 sm:p-6"
                >
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-sm font-semibold text-[#685563]"
                    >
                      Full Name
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-[#EAE2DC] px-4 py-3 focus-within:border-[#C66B50]">
                      <UserRound
                        size={18}
                        className="shrink-0 text-[#A99FA0]"
                      />

                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        maxLength={100}
                        required
                        placeholder="Enter your full name"
                        className="w-full bg-transparent text-sm text-[#29262B] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-[#685563]"
                    >
                      Email Address
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-[#EAE2DC] px-4 py-3 focus-within:border-[#C66B50]">
                      <Mail
                        size={18}
                        className="shrink-0 text-[#A99FA0]"
                      />

                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="Enter your email address"
                        className="w-full bg-transparent text-sm text-[#29262B] outline-none"
                      />
                    </div>

                    <p className="mt-2 text-xs text-[#A99FA0]">
                      Changing your email address will reset its verification status.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-2 block text-sm font-semibold text-[#685563]"
                    >
                      Phone Number
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-[#EAE2DC] px-4 py-3 focus-within:border-[#C66B50]">
                      <Phone
                        size={18}
                        className="shrink-0 text-[#A99FA0]"
                      />

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        maxLength={20}
                        placeholder="Enter your phone number"
                        className="w-full bg-transparent text-sm text-[#29262B] outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3 border-t border-[#F0EBE6] pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          name: profile.name || "",
                          email: profile.email || "",
                          phone: profile.phone || "",
                        });
                        setError("");
                        setSuccess("");
                      }}
                      disabled={saving}
                      className="rounded-xl border border-[#EAE2DC] px-5 py-3 text-sm font-semibold text-[#685563] transition hover:bg-[#FCFAF8] disabled:opacity-50"
                    >
                      Reset
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3A50] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="overflow-hidden rounded-2xl border border-[#EAE2DC] bg-white shadow-sm">
                <div className="border-b border-[#F0EBE6] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                      <KeyRound size={21} />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#482D3F]">
                        Change Password
                      </h3>
                      <p className="mt-1 text-xs text-[#968B8D]">
                        Update your password to keep your account secure.
                      </p>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="space-y-5 p-5 sm:p-6"
                >
                  {passwordError && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle size={17} />
                      {passwordError}
                    </div>
                  )}

                  {passwordSuccess && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                      <CheckCircle2 size={17} />
                      {passwordSuccess}
                    </div>
                  )}

                  {renderPasswordInput(
                    "currentPassword",
                    "Current Password",
                    "Enter your current password"
                  )}

                  {renderPasswordInput(
                    "newPassword",
                    "New Password",
                    "Enter your new password"
                  )}

                  {renderPasswordInput(
                    "confirmPassword",
                    "Confirm New Password",
                    "Re-enter your new password"
                  )}

                  <div className="rounded-xl bg-[#FCFAF8] p-4">
                    <p className="text-xs font-semibold text-[#685563]">
                      Password requirements
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#968B8D]">
                      Your new password must contain at least 8 characters
                      and must be different from your current password.
                    </p>
                  </div>

                  <div className="flex justify-end border-t border-[#F0EBE6] pt-5">
                    <button
                      type="submit"
                      disabled={changingPassword}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3A50] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <LockKeyhole size={17} />
                      {changingPassword
                        ? "Changing Password..."
                        : "Update Password"}
                    </button>
                  </div>
                </form>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                    <ShieldCheck size={21} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#482D3F]">
                      Account Status
                    </h3>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      Your account information.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#968B8D]">
                      Account Role
                    </span>
                    <span className="rounded-full bg-[#F5EFE6] px-3 py-1 text-xs font-semibold capitalize text-[#A85C49]">
                      {profile.role || "Admin"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#968B8D]">
                      Account Status
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        profile.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {profile.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#968B8D]">
                      Email Verification
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        profile.isEmailVerified
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {profile.isEmailVerified
                        ? "Verified"
                        : "Unverified"}
                    </span>
                  </div>

                  <div className="border-t border-[#F0EBE6] pt-4">
                    <div className="flex items-center gap-2 text-xs text-[#968B8D]">
                      <CalendarDays size={15} />
                      Member Since
                    </div>

                    <p className="mt-2 text-sm font-semibold text-[#482D3F]">
                      {formatDate(profile.createdAt)}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#EAE2DC] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#A85C49]">
                    <LockKeyhole size={21} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#482D3F]">
                      Security Tips
                    </h3>
                    <p className="mt-1 text-xs text-[#968B8D]">
                      Keep your account protected.
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-3 text-sm leading-6 text-[#817579]">
                  <li>Use a unique password for your Rentify account.</li>
                  <li>Avoid sharing your login credentials with others.</li>
                  <li>Sign out when using a shared computer.</li>
                </ul>
              </section>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default AdminSettings;
