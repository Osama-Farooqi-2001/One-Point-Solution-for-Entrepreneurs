import React from 'react';

export default function ContactForm() {
  return (
    <div className="w-full lg:w-2/3 bg-slate-50 p-8 rounded-2xl border border-slate-200 shadow-sm">
      <h2 className="text-2xl font-bold text-blue-950 mb-6">Send a Message</h2>
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-blue-900">Full Name</label>
            <input type="text" className="p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-400 outline-none" placeholder="Enter your name" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-blue-900">Email Address</label>
            <input type="email" className="p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-400 outline-none" placeholder="name@example.com" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-blue-900">Message</label>
          <textarea className="p-3 rounded-lg border border-slate-300 h-32 outline-none resize-none" placeholder="How can we help?"></textarea>
        </div>
        <button className="w-full bg-blue-950 text-white font-bold py-4 rounded-lg hover:bg-blue-900 transition-all shadow-md active:scale-95">
          Send Message
        </button>
      </form>
    </div>
  );
}