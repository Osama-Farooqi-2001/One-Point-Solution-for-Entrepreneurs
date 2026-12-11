import React from "react";
import { Link } from "react-router-dom";

export default function ServicesGrid() {
  return (
    <section className="bg-gray-50 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-6 sm:gap-8 lg:grid-cols-2">
        <div className="flex min-h-[240px] flex-col justify-between rounded-2xl bg-blue-950 p-6 text-white shadow-md sm:p-10">
          <div>
            <h4 className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
              Platform Core
            </h4>
            <h3 className="mb-2 text-xl font-bold sm:text-2xl">The Sourcing Exchange</h3>
            <p className="max-w-md text-sm text-slate-300">
              A hub for raw materials, inventories, and packaging manufacturers.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="mt-6 inline-block w-fit border-b-2 border-blue-400 pb-1 text-sm font-semibold text-white transition hover:text-blue-300"
          >
            Explore Vendors →
          </Link>
        </div>

        <div className="flex min-h-[240px] flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <div>
            <h4 className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
              Strategic Advisory
            </h4>
            <h3 className="mb-2 text-xl font-bold text-blue-950 sm:text-2xl">Consultation Matrix</h3>
            <p className="max-w-md text-sm text-slate-600">
              Connect with vetted professionals for logistics, operations, and scaling.
            </p>
          </div>
          <Link
            to="/mentors"
            className="mt-6 inline-block w-fit text-sm font-bold text-blue-950 transition hover:text-blue-800"
          >
            Find Mentors →
          </Link>
        </div>
      </div>
    </section>
  );
}
