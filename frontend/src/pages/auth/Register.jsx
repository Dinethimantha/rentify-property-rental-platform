
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  UserRound,
  Users,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Home,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "tenant",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.name.trim().length === 0) {
      toast.error("Please enter your full name.");
      return;
    }

    if (formData.name.trim().length > 100) {
      toast.error("Name cannot exceed 100 characters.");
      return;
    }

    if (formData.phone.trim().length > 20) {
      toast.error("Phone number cannot exceed 20 characters.");
      return;
    }

    const email = formData.email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!["owner", "tenant"].includes(formData.role)) {
      toast.error("Please select a valid account type.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: formData.name.trim(),
        email,
        phone: formData.phone.trim(),
        password: formData.password,
        role: formData.role,
      });

      if (
        !response.data.success ||
        !response.data.token ||
        !response.data.user
      ) {
        toast.error(
          response.data.message || "Registration failed."
        );
        return;
      }

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Your Rentify account has been created successfully.");

      navigate("/", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-10">
      <div className="w-full max-w-xl">
        <Link
          to="/"
          className="mb-7 flex items-center justify-center gap-2 text-sm font-semibold text-[#685563] transition hover:text-[#A94F38]"
        >
          <Home size={17} />
          Back to Home
        </Link>

        <div className="mb-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#482D3F] text-white shadow-lg">
            <Building2 size={32} />
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-[0.12em] text-[#482D3F]">
            RENTIFY
          </h1>

          <p className="mt-2 text-sm text-[#756B70]">
            Find your place. Start your journey.
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAE2DC] bg-white p-6 shadow-xl sm:p-9">
          <div>
            <h2 className="text-2xl font-extrabold text-[#482D3F]">
              Create Your Account
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#756B70]">
              Join Rentify to find rental properties or list your
              property for others.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="mb-3 block text-sm font-bold text-[#482D3F]">
                I want to join as
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      role: "tenant",
                    }))
                  }
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 text-center transition ${
                    formData.role === "tenant"
                      ? "border-[#482D3F] bg-[#482D3F] text-white"
                      : "border-[#EAE2DC] bg-white text-[#482D3F] hover:border-[#A94F38] hover:bg-[#F5EFE6]"
                  }`}
                >
                  <Users size={24} />
                  <span className="text-sm font-bold">Tenant</span>
                  <span
                    className={`text-xs ${
                      formData.role === "tenant"
                        ? "text-white"
                        : "text-[#756B70]"
                    }`}
                  >
                    Find a property
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      role: "owner",
                    }))
                  }
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 text-center transition ${
                    formData.role === "owner"
                      ? "border-[#482D3F] bg-[#482D3F] text-white"
                      : "border-[#EAE2DC] bg-white text-[#482D3F] hover:border-[#A94F38] hover:bg-[#F5EFE6]"
                  }`}
                >
                  <Building2 size={24} />
                  <span className="text-sm font-bold">Property Owner</span>
                  <span
                    className={`text-xs ${
                      formData.role === "owner"
                        ? "text-white"
                        : "text-[#756B70]"
                    }`}
                  >
                    List my property
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-bold text-[#482D3F]"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#756B70]"
                />

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  maxLength={100}
                  autoComplete="name"
                  required
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-4 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-[#482D3F]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#756B70]"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-4 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-bold text-[#482D3F]"
              >
                Phone Number
                <span className="ml-2 font-normal text-[#93888B]">
                  (Optional)
                </span>
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#756B70]"
                />

                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  maxLength={20}
                  autoComplete="tel"
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-4 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-[#482D3F]"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#756B70]"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-12 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md text-[#756B70] transition hover:text-[#482D3F]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="mt-2 text-xs text-[#756B70]">
                Password must contain at least 8 characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-bold text-[#482D3F]"
              >
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#756B70]"
                />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-12 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md text-[#756B70] transition hover:text-[#482D3F]"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#482D3F] bg-[#482D3F] py-3.5 text-sm font-bold text-white transition hover:border-[#30202B] hover:bg-[#30202B] disabled:cursor-not-allowed disabled:border-[#756B70] disabled:bg-[#756B70] disabled:text-white"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 border-t border-[#EAE2DC] pt-6 text-center">
            <p className="text-sm text-[#756B70]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-[#A94F38] transition hover:text-[#482D3F]"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#756B70]">
          By creating an account, you agree to use Rentify responsibly.
        </p>
      </div>
    </div>
  );
}

export default Register;
