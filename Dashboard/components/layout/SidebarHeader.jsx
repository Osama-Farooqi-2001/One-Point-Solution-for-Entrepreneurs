import React from "react";
import AppIcon from "../../../src/components/ui/AppIcon";

export default function SidebarHeader({ isAdmin = false }) {
  return (
    <div className={`px-6 py-6 border-b ${isAdmin ? "border-indigo-800/50" : "border-slate-700"}`}>
      <p className={`text-sm uppercase tracking-[0.2em] ${isAdmin ? "text-indigo-300" : "text-slate-400"}`}>
        {isAdmin ? "Admin" : "Upstart"}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
            isAdmin ? "bg-indigo-500/20 text-indigo-200" : "bg-white/10 text-slate-100"
          }`}
        >
          <AppIcon name={isAdmin ? "settings" : "rocket"} size="md" />
        </div>
        <div>
          <p className={`text-xs uppercase tracking-[0.2em] ${isAdmin ? "text-indigo-300" : "text-slate-400"}`}>
            {isAdmin ? "Control Panel" : "UPSTART"}
          </p>
          <h1 className="text-xl font-bold">{isAdmin ? "Admin Console" : "Enterprise Hub"}</h1>
        </div>
      </div>
    </div>
  );
}
