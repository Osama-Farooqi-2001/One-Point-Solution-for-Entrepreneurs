import React from "react";
import { Link } from "react-router-dom";
import AuthNavLink from "../../../../src/components/AuthNavLink";

export default function Hero() {
  return (
    <section className="bg-blue-950 text-white py-20 px-6 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
        <div className="lg:w-1/2 space-y-6">
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
            The centralized ecosystem for{" "}
            <span className="text-blue-400">e-commerce growth.</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-lg leading-relaxed">
            Upstart bridges the gap between fragmented resources, providing a unified
            platform for sourcing, mentorship, and logistics.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <AuthNavLink
              to="/login"
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold transition shadow-md"
            >
              Get Started
            </AuthNavLink>
            <Link
              to="/marketplace"
              className="border border-white/30 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
            >
              Explore Marketplace
            </Link>
          </div>
        </div>

        <div className="lg:w-1/2 w-full rounded-2xl shadow-xl overflow-hidden">
          <img
            src="/images/landing-hero-dashboard.png"
            alt="Startup growth dashboard preview"
            className="block w-full h-auto object-cover object-top"
          />
        </div>
      </div>
    </section>
  );
}
