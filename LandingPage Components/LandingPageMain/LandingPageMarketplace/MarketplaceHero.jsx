// src/components/Marketplace/MarketplaceHero.jsx
import React from "react";

export default function MarketplaceHero() {
  return (
    <section className="w-full bg-blue-950 text-white py-12 md:py-16 px-4 sm:px-6 rounded-2xl shadow-xl border border-blue-900 overflow-hidden relative">
      {/* Background Subtle Geometric Accents */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-900/20 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <span className="text-[11px] font-bold tracking-widest text-blue-400 uppercase bg-blue-900/60 px-3 py-1 rounded-full border border-blue-800">
          Verified Micro-Vendor Ecosystem
        </span>
        
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans tracking-tight mt-4 text-white">
          Source From Karachi's Local Wholesale Hubs
        </h1>
        
        <p className="text-gray-300 text-xs sm:text-sm mt-3 max-w-2xl mx-auto leading-relaxed">
          Bypassing massive corporate mills. Connect directly with small-scale workshops, Jodia Bazar suppliers, and SITE stitching units with realistic low MOQs for your startup.
        </p>

        {/* Inline Micro-Metrics Display Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-lg mx-auto mt-10 pt-8 border-t border-blue-900/60 text-center">
          <div>
            <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400">9</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mt-1">Verified Hubs</p>
          </div>
          <div className="border-x border-blue-900/60">
            <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400">12 Pcs</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mt-1">Lowest MOQ</p>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold font-mono text-blue-400">100%</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mt-1">Karachi Sourced</p>
          </div>
        </div>
      </div>
    </section>
  );
}