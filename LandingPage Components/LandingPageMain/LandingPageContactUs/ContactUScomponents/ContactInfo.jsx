import React from 'react';

export default function ContactInfo() {
  return (
    <div className="w-full lg:w-1/3 space-y-8">
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-blue-950">Direct Support</h3>
        <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <span className="text-blue-600">📧</span>
          <div>
            <p className="font-bold text-blue-900 text-sm">Email Us</p>
            <p className="text-sm text-slate-600">support@upstart.com</p>
          </div>
        </div>
      </div>
      
      <div className="p-6 bg-slate-900 rounded-2xl text-white shadow-lg">
        <h3 className="text-lg font-bold mb-2">Help Center</h3>
        <p className="text-sm text-slate-400 mb-4">Find instant answers in our documentation.</p>
        <button className="text-sm font-bold text-blue-400 hover:underline">View FAQ →</button>
      </div>
    </div>
  );
}