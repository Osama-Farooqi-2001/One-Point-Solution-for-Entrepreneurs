// import React from "react";

// export default function ServicesGrid() {
//   return (
//     <section className="bg-slate-50 py-24 px-6">
//       <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
//         <div className="bg-blue-950 p-10 rounded-2xl text-white">
//           <h4 className="text-blue-400 font-mono mb-2 uppercase tracking-widest text-sm">Marketplace</h4>
//           <h3 className="text-3xl font-bold mb-4">The Exchange</h3>
//           <p className="text-slate-300 mb-6">A high-volume sourcing hub for raw materials and finished goods.</p>
//           <button className="text-white underline underline-offset-8">Explore Vendors</button>
//         </div>
//         <div className="bg-white p-10 rounded-2xl border border-slate-200">
//           <h4 className="text-blue-600 font-mono mb-2 uppercase tracking-widest text-sm">Logistics</h4>
//           <h3 className="text-3xl font-bold text-blue-950 mb-4">Transit Control</h3>
//           <p className="text-slate-600 mb-6">Automated courier comparisons and fulfillment tracking in one view.</p>
//           <button className="text-blue-950 font-bold">Calculate Rates →</button>
//         </div>
//       </div>
//     </section>
//   );
// }

import React from "react";
import { Link } from "react-router-dom";

export default function ServicesGrid() {
  return (
    <section className="bg-gray-50 py-16 px-6">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
        
        {/* Marketplace Tile */}
        <div className="bg-blue-950 p-10 rounded-2xl text-white shadow-md flex flex-col justify-between items-start h-64">
          <div>
            <h4 className="text-blue-400 font-mono mb-1 uppercase tracking-widest text-xs font-semibold">Platform Core</h4>
            <h3 className="text-2xl font-bold mb-2">The Sourcing Exchange</h3>
            <p className="text-slate-300 text-sm max-w-md">A high-volume hub for raw materials, product inventories, and packaging manufacturers.</p>
          </div>
          <Link to="/marketplace" className="text-white text-sm font-semibold border-b-2 border-blue-400 pb-1 hover:text-blue-300 transition">
            Explore Vendors →
          </Link>
        </div>

        {/* Mentorship/Logistics Tile */}
        <div className="bg-white p-10 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between items-start h-64">
          <div>
            <h4 className="text-blue-600 font-mono mb-1 uppercase tracking-widest text-xs font-semibold">Strategic Advisory</h4>
            <h3 className="text-2xl font-bold text-blue-950 mb-2">Consultation Matrix</h3>
            <p className="text-slate-600 text-sm max-w-md">Connect directly with vetted industry professionals to refine logistics, operations, and scaling pipelines.</p>
          </div>
          <Link to="/mentors" className="text-blue-950 text-sm font-bold flex items-center gap-1 hover:text-blue-800 transition">
            Find Mentors →
          </Link>
        </div>

      </div>
    </section>
  );
}