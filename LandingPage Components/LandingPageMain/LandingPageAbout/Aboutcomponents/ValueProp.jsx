import React from "react";

export default function ValueProp() {
  const values = [
    { name: "Curated", desc: "Every vendor and mentor is vetted for enterprise-grade quality." },
    { name: "Connected", desc: "Seamless data flow between your sourcing and your shipping." },
    { name: "Committed", desc: "A platform built by developers who understand the scale of e-commerce." }
  ];

  return (
    <section className="bg-slate-50 px-4 py-14 sm:px-6 sm:py-24 lg:px-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-8 text-center text-2xl font-bold text-blue-950 sm:mb-16 sm:text-3xl">The Upstart Standard</h2>
        <div className="grid gap-6 sm:gap-8 md:grid-cols-3">
          {values.map((v, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-blue-400 sm:p-10">
              <h3 className="mb-3 text-lg font-bold text-blue-950 sm:mb-4 sm:text-xl">{v.name}</h3>
              <p className="leading-relaxed text-slate-600">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}