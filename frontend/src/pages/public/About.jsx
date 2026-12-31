
import {
  Home,
  ShieldCheck,
  Users,
  Heart,
  Search,
  KeyRound,
  Building2,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import PublicNavbar from "../../components/layout/PublicNavbar";
import Footer from "../../components/layout/Footer";

function About() {
  const values = [
    {
      icon: ShieldCheck,
      title: "Trust & Transparency",
      description:
        "We believe renting should be a transparent experience. We aim to make property information and rental processes clear for everyone.",
    },
    {
      icon: Users,
      title: "People First",
      description:
        "Our platform is designed around the needs of tenants and property owners, making property rental more convenient.",
    },
    {
      icon: Heart,
      title: "Simple Experiences",
      description:
        "We focus on creating an easy-to-use platform that helps people discover properties and manage rental activities.",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: Search,
      title: "Explore Properties",
      description:
        "Browse available properties and discover places that match your requirements.",
    },
    {
      number: "02",
      icon: KeyRound,
      title: "Connect & Apply",
      description:
        "Find a suitable property and submit your rental application through Rentify.",
    },
    {
      number: "03",
      icon: Building2,
      title: "Manage Your Rental",
      description:
        "Manage rental agreements, payments, maintenance requests and inspections in one place.",
    },
  ];

  return (
    <>
      <PublicNavbar />

      <main className="min-h-screen bg-[#FFFCF8]">
        <section className="relative overflow-hidden bg-[#482D3F] px-6 py-24 text-center text-white">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#C66B50]/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#D6AD72]/10 blur-3xl" />

          <div className="relative mx-auto max-w-4xl">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold tracking-wider text-[#E8C99B]">
              ABOUT RENTIFY
            </span>

            <h1 className="mt-7 text-4xl font-bold leading-tight sm:text-6xl">
              Making Property Rental
              <span className="mt-2 block text-[#E8C99B]">
                Simple & Convenient
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
              Rentify is a property rental platform designed to bring
              property owners and tenants together through a convenient
              and organised digital experience.
            </p>

            <Link
              to="/properties"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-7 py-4 font-semibold text-white transition hover:bg-[#A94F38]"
            >
              Explore Properties
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-10">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#C66B50]">
              Who We Are
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-[#482D3F] sm:text-4xl">
              A Better Way to Find and Manage Rental Properties
            </h2>

            <p className="mt-6 leading-8 text-[#756B70]">
              Finding the right property or managing rental activities
              can involve many separate steps. Rentify aims to bring
              these activities together in one accessible platform.
            </p>

            <p className="mt-4 leading-8 text-[#756B70]">
              Tenants can explore properties and submit rental
              applications, while property owners can list properties
              and manage applications. The platform also supports
              important rental activities such as agreements, payments,
              maintenance requests and property inspections.
            </p>

            <p className="mt-4 leading-8 text-[#756B70]">
              Our goal is to make the rental journey more organised,
              convenient and straightforward for both sides.
            </p>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-[#F5EFE6] p-8 sm:p-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#482D3F] text-white">
                <Home size={32} />
              </div>

              <h3 className="mt-7 text-2xl font-bold text-[#482D3F]">
                Your Rental Journey, All in One Place
              </h3>

              <p className="mt-4 leading-8 text-[#756B70]">
                From discovering a property to managing ongoing rental
                activities, Rentify provides a central platform for
                organising the rental experience.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-5">
                  <Search className="text-[#C66B50]" size={25} />
                  <p className="mt-3 font-semibold text-[#482D3F]">
                    Property Discovery
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-5">
                  <ShieldCheck className="text-[#C66B50]" size={25} />
                  <p className="mt-3 font-semibold text-[#482D3F]">
                    Rental Management
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-4 -z-10 h-full w-full rounded-3xl border-2 border-[#D6AD72]" />
          </div>
        </section>

        <section className="bg-[#F5EFE6]/70 px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#C66B50]">
                What Matters to Us
              </span>

              <h2 className="mt-4 text-3xl font-bold text-[#482D3F] sm:text-4xl">
                Our Core Values
              </h2>

              <p className="mt-4 leading-8 text-[#756B70]">
                The principles behind the experience we want to
                provide to property owners and tenants.
              </p>
            </div>

            <div className="mt-12 grid gap-7 md:grid-cols-3">
              {values.map((value) => {
                const Icon = value.icon;

                return (
                  <div
                    key={value.title}
                    className="rounded-2xl border border-[#EAE2DC] bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#C66B50]">
                      <Icon size={27} />
                    </div>

                    <h3 className="mt-6 text-xl font-bold text-[#482D3F]">
                      {value.title}
                    </h3>

                    <p className="mt-4 leading-7 text-[#756B70]">
                      {value.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#C66B50]">
              How Rentify Works
            </span>

            <h2 className="mt-4 text-3xl font-bold text-[#482D3F] sm:text-4xl">
              A Simple Rental Process
            </h2>

            <p className="mt-4 leading-8 text-[#756B70]">
              We bring the essential rental activities together in
              a straightforward process.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  <div className="rounded-2xl border border-[#EAE2DC] bg-white p-8">
                    <div className="flex items-center justify-between">
                      <span className="text-4xl font-bold text-[#EAD7C5]">
                        {step.number}
                      </span>

                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#482D3F] text-white">
                        <Icon size={23} />
                      </div>
                    </div>

                    <h3 className="mt-7 text-xl font-bold text-[#482D3F]">
                      {step.title}
                    </h3>

                    <p className="mt-3 leading-7 text-[#756B70]">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-[#482D3F] px-6 py-20 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Ready to Start Your Rental Journey?
            </h2>

            <p className="mt-5 leading-8 text-white/75">
              Explore available properties or create an account to
              experience what Rentify has to offer.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/properties"
                className="rounded-xl bg-[#C66B50] px-7 py-4 font-semibold text-white transition hover:bg-[#A94F38]"
              >
                Browse Properties
              </Link>

              <Link
                to="/register"
                className="rounded-xl border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default About;
