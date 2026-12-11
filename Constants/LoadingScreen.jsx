import React from "react";

/**
 * Mandatory project loading animation (AHLoader).
 * Use for route Suspense, full-page waits, overlays, and section loads.
 *
 * Variants:
 * - fullScreen / opaque overlay → AHLoaderWrapper
 * - light overlay → AHLoaderWrapperLight
 * - default (in-flow) → AHLoaderInline
 */
export default function LoadingScreen({
  message = "",
  fullScreen = false,
  light = false,
  className = "",
}) {
  if (fullScreen) {
    const wrapperClass = light ? "AHLoaderWrapperLight" : "AHLoaderWrapper";
    return (
      <div
        className={`${wrapperClass} ${className}`.trim()}
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={message || "Loading"}
      >
        <div className="AHLoader" aria-hidden="true" />
        {message ? (
          <p
            className="pointer-events-none fixed left-0 right-0 text-center text-sm font-medium text-slate-600"
            style={{ top: "calc(50vh + 56px)" }}
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`AHLoaderInline ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message || "Loading"}
    >
      <div className="AHLoader" aria-hidden="true" />
      {message ? (
        <p className="mt-4 text-sm font-medium text-slate-500">{message}</p>
      ) : null}
    </div>
  );
}

/** Compact inline loader for cards / panels / list sections */
export function LoadingInline({ label = "", size = "md", className = "" }) {
  return (
    <div
      className={`AHLoaderInline ${size === "sm" ? "AHLoaderInline--sm" : ""} ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label || "Loading"}
    >
      <div className="AHLoader" aria-hidden="true" />
      {label ? <p className="mt-3 text-sm font-medium text-slate-500">{label}</p> : null}
    </div>
  );
}

/** Fixed translucent overlay — for in-place actions (save/upload) without unmounting the page */
export function LoadingOverlay({ message = "", light = true }) {
  return <LoadingScreen fullScreen light={light} message={message} />;
}
