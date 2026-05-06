import React from "react";

export default function LiveCounter() {
  return (
    <div className="w-full bg-white border-y border-gray-200 py-8 my-6">
      <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-8">
        
        {/* Metric 1 */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-1">
          <span className="text-4xl font-bold text-blue-900 font-mono tracking-tight">
            4+
          </span>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider mt-1">
            Active Entrepreneurs
          </span>
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-8 w-px bg-gray-200"></div>

        {/* Metric 2 */}
        <div className="flex flex-col items-center flex-1">
          <span className="text-4xl font-bold text-blue-900 font-mono tracking-tight">
            3+
          </span>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider mt-1">
            Expert Mentors
          </span>
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-8 w-px bg-gray-200"></div>

        {/* Metric 3 */}
        <div className="flex flex-col items-center sm:items-end text-center sm:text-right flex-1">
          <span className="text-4xl font-bold text-blue-900 font-mono tracking-tight">
            3+
          </span>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider mt-1">
            Verified Suppliers
          </span>
        </div>

      </div>
    </div>
  );
}