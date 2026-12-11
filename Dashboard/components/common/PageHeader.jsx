import React from "react";
import AppIcon from "../../../src/components/ui/AppIcon";

export default function PageHeader({ title, icon, subtitle = "" }) {
  const showSubtitle = Boolean(String(subtitle ?? "").trim());

  return (
    <div className="mb-4 min-w-0 sm:mb-6">
      <div className="flex items-start gap-2.5 sm:gap-3">
        {icon && (
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0a66c2] text-white sm:h-10 sm:w-10">
            <AppIcon name={icon} size="lg" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            {title}
          </h2>
          {showSubtitle ? (
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
