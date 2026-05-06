import React from "react";

export default function MentorsHero() {
  return (
    <section className="w-full bg-blue-950 text-white py-12 md:py-16 px-4 sm:px-6 rounded-2xl shadow-xl border border-blue-900 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-900/20 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <span className="text-[11px] font-bold tracking-widest text-blue-400 uppercase bg-blue-900/60 px-3 py-1 rounded-full border border-blue-800">
          On-Demand Strategy Hub
        </span>
        
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans tracking-tight mt-4 text-white">
          Connect with Industrial Mentors
        </h1>
        
        <p className="text-gray-300 text-xs sm:text-sm mt-3 max-w-2xl mx-auto leading-relaxed">
          Skip expensive mistakes. Book 1-on-1 guidance sessions with verified industry specialists who understand formulation, packaging, and local retail systems inside out.
        </p>

        {/* Live System Stats Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-lg mx-auto mt-10 pt-8 border-t border-blue-900/60 text-center">
          <div>
            <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400">1-on-1</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mt-1">Direct Access</p>
          </div>
          <div className="border-x border-blue-900/60">
            <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400">100%</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mt-1">Vetted Profiles</p>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400">Free</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mt-1">Initial Review</p>
          </div>
        </div>
      </div>
    </section>
  );
}