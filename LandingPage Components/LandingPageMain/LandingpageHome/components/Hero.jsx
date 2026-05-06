// import React from 'react';

// export default function Hero() {
//   return (
//     <section className="bg-blue-950 text-white py-20 px-6 lg:px-24 flex flex-col lg:flex-row items-center gap-12">
//       <div className="lg:w-1/2 space-y-6">
//         <h1 className="text-5xl font-bold leading-tight">
//           The Centralized Ecosystem for <span className="text-blue-400">E-commerce Growth.</span>
//         </h1>
//         <p className="text-lg text-slate-300 max-w-lg">
//           Eleventre bridges the gap between fragmented resources, providing a unified platform for sourcing, mentorship, and logistics.
//         </p>
//         <div className="flex gap-4">
//           <button className="bg-white text-blue-950 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition">Get Started</button>
//           <button className="border border-white/30 px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition">View Partners</button>
//         </div>
//       </div>
//       <div className="lg:w-1/2 bg-blue-900/50 border border-blue-800 h-80 w-full rounded-2xl shadow-2xl flex items-center justify-center">
//         <p className="text-blue-300 italic">[ Interactive Dashboard Preview ]</p>
//       </div>
//     </section>
//   );
// }

import React from 'react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="bg-blue-950 text-white py-24 px-6 lg:px-24 flex flex-col lg:flex-row items-center gap-12">
      <div className="lg:w-1/2 space-y-6">
        <h1 className="text-5xl font-bold leading-tight font-sans">
          The Centralized Ecosystem for <span className="text-blue-400">E-commerce Growth.</span>
        </h1>
        <p className="text-lg text-slate-300 max-w-lg leading-relaxed">
          Upstart bridges the gap between fragmented resources, providing a unified platform for sourcing, mentorship, and logistics.
        </p>
        <div className="flex gap-4 pt-2">
          <Link to="/login" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition shadow-md">
            Get Started
          </Link>
          <Link to="/marketplace" className="border border-white/30 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition">
            Explore Marketplace
          </Link>
        </div>
      </div>
      
      {/* Coded Illustrative Graphical Interface Mockup */}
      <div className="lg:w-1/2 bg-blue-900/40 border border-blue-800/60 p-6 w-full rounded-2xl shadow-2xl flex flex-col gap-4 backdrop-blur-sm">
        <div className="flex items-center gap-2 border-b border-blue-800 pb-3">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-xs text-blue-300 ml-2 font-mono">upstart-analytics-mesh</span>
        </div>
        <div className="h-48 w-full flex items-end gap-3 pt-4 px-2">
          <div className="w-full bg-blue-500 h-[40%] rounded-t-md animate-pulse"></div>
          <div className="w-full bg-blue-400 h-[75%] rounded-t-md"></div>
          <div className="w-full bg-blue-600 h-[55%] rounded-t-md"></div>
          <div className="w-full bg-blue-300 h-[90%] rounded-t-md"></div>
          <div className="w-full bg-blue-500 h-[65%] rounded-t-md"></div>
        </div>
      </div>
    </section>
  );
}