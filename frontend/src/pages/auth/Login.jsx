
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function Login() {
  const navigate = useNavigate();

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

      const response = await api.post("/auth/login", formData);

      if (!response.data.success || !response.data.token) {
        toast.error(response.data.message || "Login failed");
        return;
      }

      const { token, user } = response.data;

      if (user?.role !== "admin") {
        toast.error("Access denied. Admin account required.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Login successful!");

      navigate("/admin/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#482D3F] text-white shadow-lg">
            <Building2 size={32} />
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#482D3F]">
            RENTIFY
          </h1>

          <p className="mt-2 text-sm text-[#968B8D]">
            Property Rental Management Platform
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAE2DC] bg-white p-7 shadow-xl sm:p-9">
          <h2 className="text-2xl font-bold text-[#482D3F]">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-[#968B8D]">
            Sign in to access your admin dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#482D3F]">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99FA0]"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#EAE2DC] py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#482D3F]">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99FA0]"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[#EAE2DC] py-3.5 pl-11 pr-12 text-sm outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#968B8D] hover:text-[#482D3F]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#482D3F] py-3.5 text-sm font-semibold text-white transition hover:bg-[#5A3A50] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-[#968B8D]">
          Secure access for Rentify administrators
        </p>
      </div>
    </div>
  );
}

export default Login;
