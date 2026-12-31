
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  House,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Properties", path: "/properties" },
  { name: "About Us", path: "/about" },
  { name: "Contact", path: "/contact" },
];

function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-[#C66B50]"
        : "text-[#685563] hover:text-[#C66B50]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE2DC] bg-[#FFFCF8]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#482D3F] text-white">
            <House size={23} strokeWidth={2.2} />
          </div>

          <div>
            <h1 className="text-[23px] font-extrabold tracking-[0.12em] text-[#482D3F]">
              RENTIFY
            </h1>
            <p className="-mt-1 text-[9px] font-medium tracking-[0.2em] text-[#A85C49]">
              FIND YOUR PLACE
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="rounded-xl px-5 py-3 text-sm font-semibold text-[#482D3F] transition hover:bg-[#F5EFE6]"
          >
            Log In
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#482D3F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3A50]"
          >
            Get Started
            <ArrowRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#482D3F] transition hover:bg-[#F5EFE6] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#EAE2DC] bg-[#FFFCF8] px-5 py-5 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#F5EFE6] text-[#C66B50]"
                      : "text-[#685563] hover:bg-[#F5EFE6]"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EAE2DC] pt-4">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-[#EAE2DC] px-4 py-3 text-center text-sm font-semibold text-[#482D3F]"
            >
              Log In
            </Link>

            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-[#482D3F] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default PublicNavbar;
