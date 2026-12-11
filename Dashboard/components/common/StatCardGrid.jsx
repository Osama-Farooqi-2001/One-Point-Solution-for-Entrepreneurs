import React from "react";
import AppIcon from "../../../src/components/ui/AppIcon";

export default function StatCardGrid({ cards }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card) => (
        <div key={card.title} className="bg-white rounded-xl shadow-md border border-slate-100 p-6">
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-blue-700 border border-slate-100">
            <AppIcon name={card.icon} size="lg" />
          </div>
          <h3 className="font-semibold text-lg text-slate-900">{card.title}</h3>
          <p className="text-4xl font-bold text-slate-900 mt-3">{card.value}</p>
          <p className="text-slate-600 text-sm mt-2">{card.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
