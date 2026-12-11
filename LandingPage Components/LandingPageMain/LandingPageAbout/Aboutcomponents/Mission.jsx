import React from "react";

export default function Mission() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-24 lg:px-24">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 sm:gap-16 lg:flex-row">
        <div className="w-full lg:w-1/2">
          <h2 className="mb-4 text-2xl font-bold text-blue-950 sm:mb-6 sm:text-3xl">The Ecosystem Gap</h2>
          <p className="mb-4 text-base text-slate-600 sm:text-lg">
            Aspiring e-commerce leaders often fail not for lack of talent, but due to fragmented logistics, unreliable sourcing, and isolated decision-making.
          </p>
          <p className="text-base text-slate-600 sm:text-lg">
            Our mission is to centralize the professional network, providing a high-performance infrastructure where sourcing, advisory, and transit operate as one.
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 lg:w-1/2">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 sm:p-6">
            <h3 className="mb-2 text-3xl font-bold text-blue-600 sm:text-4xl">90%</h3>
            <p className="text-sm font-semibold text-blue-950">Centralized Workflow</p>
          </div>
          <div className="rounded-xl bg-blue-950 p-4 text-white sm:p-6">
            <h3 className="mb-2 text-3xl font-bold text-blue-400 sm:text-4xl">24/7</h3>
            <p className="text-sm font-semibold">Advisory Access</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 sm:p-6">
            <h3 className="mb-2 text-3xl font-bold text-blue-950 sm:text-4xl">50+</h3>
            <p className="text-sm font-semibold">Verified Partners</p>
          </div>
          <div className="rounded-xl bg-blue-600 p-4 text-white sm:p-6">
            <h3 className="mb-2 text-3xl font-bold sm:text-4xl">0</h3>
            <p className="text-sm font-semibold">Resource Fragmentation</p>
          </div>
        </div>
      </div>
    </section>
  );
}