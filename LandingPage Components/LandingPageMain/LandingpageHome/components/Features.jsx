import React from "react";

export default function Features() {
  const feats = [
    {
      title: "Scalable Sourcing",
      desc: "Connect with verified manufacturers directly.",
      icon: (
        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      title: "Expert Advisory",
      desc: "On-demand consultation with industry veterans.",
      icon: (
        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      title: "Smart Fulfillment",
      desc: "Real-time tracking and courier integration.",
      icon: (
        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m1-4h12m0 0l-1.8-3.6a2 2 0 00-1.79-1.1H15M19 12V5a1 1 0 00-1-1h-3v12h4a1 1 0 001-1z" />
        </svg>
      ),
    },
  ];

  return (
    <section className="bg-gray-50 px-4 py-12 text-center sm:px-6 sm:py-20">
      <h2 className="mb-4 text-2xl font-bold text-blue-950 sm:text-3xl">Engineered for Efficiency</h2>
      <p className="mx-auto mb-8 max-w-lg text-sm text-slate-500 sm:mb-12">
        Everything you need to manage sourcing, mentors, and logistics in one place.
      </p>

      <div className="mx-auto grid max-w-6xl gap-6 sm:gap-8 md:grid-cols-3">
        {feats.map((f) => (
          <div
            key={f.title}
            className="saas-card p-6 text-left sm:p-8"
          >
            <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl mb-6 flex items-center justify-center">
              {f.icon}
            </div>
            <h3 className="text-xl font-bold text-blue-950 mb-3">{f.title}</h3>
            <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
