
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Home,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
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

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (!response.data.success || !response.data.token) {
        toast.error(response.data.message || "Login failed.");
        return;
      }

      const { token, user } = response.data;

      if (!user || !["admin", "owner", "tenant"].includes(user.role)) {
        toast.error("Unable to identify your account role.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Welcome back! Login successful.");

      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
        return;
      }

      if (user.role === "owner") {
        navigate("/owner/dashboard", { replace: true });
        return;
      }

      if (user.role === "tenant" && location.state?.from) {
        const destination = location.state.from;

        if (typeof destination === "string") {
          navigate(destination, { replace: true });
          return;
        }

        if (typeof destination === "object" && destination.pathname) {
          navigate(
            `${destination.pathname}${destination.search || ""}${destination.hash || ""}`,
            { replace: true }
          );
          return;
        }
      }

      if (user.role === "tenant") {
        navigate("/tenant/dashboard", { replace: true });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-sm font-semibold text-[#685563] transition hover:text-[#A94F38]"
        >
          <Home size={17} />
          Back to Home
        </Link>

        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#482D3F] text-white shadow-lg">
            <Building2 size={32} />
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#482D3F]">
            RENTIFY
          </h1>

          <p className="mt-2 text-sm text-[#756B70]">
            Property Rental Management Platform
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAE2DC] bg-white p-7 shadow-xl sm:p-9">
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-[#756B70]">
            Sign in to your Rentify account to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#482D3F]"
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
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-4 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#482D3F]"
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
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[#EAE2DC] bg-white py-3.5 pl-11 pr-12 text-sm text-[#29262B] outline-none transition placeholder:text-[#93888B] focus:border-[#A94F38] focus:ring-2 focus:ring-[#C66B50]/15"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md text-[#756B70] transition hover:text-[#482D3F]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#482D3F] bg-[#482D3F] py-3.5 text-sm font-bold text-white transition hover:border-[#30202B] hover:bg-[#30202B] disabled:cursor-not-allowed disabled:border-[#756B70] disabled:bg-[#756B70] disabled:text-white"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 border-t border-[#EAE2DC] pt-6 text-center">
            <p className="text-sm text-[#756B70]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-[#A94F38] transition hover:text-[#482D3F]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#756B70]">
          Secure access for Rentify users
        </p>
      </div>
    </div>
  );
}

export default Login;
