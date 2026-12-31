import { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import PublicNavbar from "../../components/layout/PublicNavbar";
import Footer from "../../components/layout/Footer";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      toast.error("Please complete all fields.");
      return;
    }

    setLoading(true);

    const subject = encodeURIComponent(formData.subject);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );

    window.location.href = `mailto:support@rentify.lk?subject=${subject}&body=${body}`;

    setLoading(false);
  };

  return (
    <>
      <PublicNavbar />

      <main className="min-h-screen bg-[#FFFCF8]">
        <section className="bg-[#482D3F] px-6 py-20 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <span className="mb-5 inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium text-[#E8C99B]">
              WE ARE HERE TO HELP
            </span>

            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Get in Touch With Us
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/75">
              Have a question about finding a property or listing your
              property? Our team is here to help you.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:px-10">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#C66B50]">
              Contact Information
            </span>

            <h2 className="mt-3 text-3xl font-bold text-[#482D3F]">
              Let's Start a Conversation
            </h2>

            <p className="mt-5 leading-8 text-[#756B70]">
              Whether you are a tenant looking for a place to call home or
              a property owner looking for reliable tenants, we would love
              to hear from you.
            </p>

            <div className="mt-9 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                  <Mail size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#482D3F]">
                    Email Address
                  </h3>
                  <p className="mt-1 text-sm text-[#756B70]">
                    support@rentify.lk
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                  <Phone size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#482D3F]">
                    Phone Number
                  </h3>
                  <p className="mt-1 text-sm text-[#756B70]">
                    Contact details coming soon
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                  <MapPin size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#482D3F]">
                    Location
                  </h3>
                  <p className="mt-1 text-sm text-[#756B70]">
                    Sri Lanka
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                  <Clock size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#482D3F]">
                    Support Hours
                  </h3>
                  <p className="mt-1 text-sm text-[#756B70]">
                    Monday - Friday
                  </p>
                  <p className="text-sm text-[#756B70]">
                    9:00 AM - 5:00 PM
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 rounded-2xl border border-[#EAE2DC] bg-[#F5EFE6]/60 p-6">
              <div className="flex items-center gap-3">
                <MessageCircle className="text-[#C66B50]" size={23} />
                <h3 className="font-bold text-[#482D3F]">
                  Need an account?
                </h3>
              </div>

              <p className="mt-3 text-sm leading-7 text-[#756B70]">
                Create a Rentify account to explore available properties
                and manage your rental activities.
              </p>

              <Link
                to="/register"
                className="mt-5 inline-flex items-center rounded-lg bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A94F38]"
              >
                Create Account
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#EAE2DC] bg-white p-7 shadow-[0_15px_50px_rgba(72,45,63,0.07)] sm:p-10">
            <h2 className="text-2xl font-bold text-[#482D3F]">
              Send Us a Message
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#756B70]">
              Fill out the form below and we will be happy to hear from you.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-[#482D3F]"
                >
                  Your Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#EAE2DC] bg-[#FFFCF8] px-4 py-3.5 text-sm text-[#29262B] outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#482D3F]"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#EAE2DC] bg-[#FFFCF8] px-4 py-3.5 text-sm text-[#29262B] outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-[#482D3F]"
                >
                  Subject
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is your message about?"
                  className="w-full rounded-xl border border-[#EAE2DC] bg-[#FFFCF8] px-4 py-3.5 text-sm text-[#29262B] outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-[#482D3F]"
                >
                  Your Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  maxLength="2000"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  className="w-full resize-y rounded-xl border border-[#EAE2DC] bg-[#FFFCF8] px-4 py-3.5 text-sm text-[#29262B] outline-none transition focus:border-[#C66B50] focus:ring-2 focus:ring-[#C66B50]/10"
                />

                <p className="mt-1 text-right text-xs text-[#756B70]">
                  {formData.message.length}/2000
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#482D3F] px-6 py-4 font-semibold text-white transition hover:bg-[#30202B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={18} />
                {loading ? "Opening Email..." : "Send Message"}
              </button>

              <p className="text-center text-xs leading-6 text-[#756B70]">
                This form opens your default email application to send the
                message. It does not submit directly to Rentify.
              </p>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Contact;