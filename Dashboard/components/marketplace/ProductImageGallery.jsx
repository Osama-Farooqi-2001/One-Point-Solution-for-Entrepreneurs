import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { resolveMediaUrl } from "../../../src/utils/profileUtils";

const FALLBACK =
  "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=1200&q=80";

/**
 * PakWheels / OLX style gallery:
 * large main photo + thumbnail strip; click opens a lightbox to browse all images.
 */
export default function ProductImageGallery({
  images = [],
  alt = "Product",
  layout = "stack",
}) {
  const list = (images.length ? images : [FALLBACK])
    .map((src) => resolveMediaUrl(src) || src)
    .filter(Boolean);
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActive(0);
    setLightboxOpen(false);
  }, [images]);

  const current = list[Math.min(active, list.length - 1)] || FALLBACK;
  const total = list.length;

  const go = useCallback(
    (dir) => {
      setActive((i) => (i + dir + total) % total);
    },
    [total]
  );

  const openAt = (index) => {
    setActive(index);
    setLightboxOpen(true);
  };

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, go]);

  const thumbs = (
    <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1">
      {list.map((src, index) => (
        <button
          key={`${src}-${index}`}
          type="button"
          onClick={() => setActive(index)}
          onDoubleClick={() => openAt(index)}
          className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-[4.5rem] sm:w-[4.5rem] ${
            index === active
              ? "border-[#0a66c2] ring-1 ring-[#0a66c2]/30"
              : "border-slate-200 opacity-80 hover:opacity-100"
          }`}
          aria-label={`Select image ${index + 1}`}
          aria-pressed={index === active}
        >
          <img src={src} alt="" className="h-full w-full object-cover" />
        </button>
      ))}
    </div>
  );

  const stage = (
    <div className="group relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => openAt(active)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0a66c2]"
        aria-label="Enlarge photo"
      >
        <img
          src={current}
          alt={alt}
          className={`w-full object-cover transition duration-200 group-hover:scale-[1.01] ${
            layout === "pdp"
              ? "aspect-square max-h-[32rem] sm:aspect-[4/3]"
              : "aspect-[4/3]"
          }`}
        />
        <span className="pointer-events-none absolute inset-0 bg-slate-900/0 transition group-hover:bg-slate-900/5" />
        {total > 1 ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white opacity-90">
            {active + 1}/{total}
          </span>
        ) : null}
      </button>
      {total > 1 ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            className="absolute left-2 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-lg text-slate-700 shadow-sm hover:bg-white"
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            className="absolute right-2 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-lg text-slate-700 shadow-sm hover:bg-white"
            aria-label="Next image"
          >
            ›
          </button>
        </>
      ) : null}
    </div>
  );

  const lightbox =
    lightboxOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[300] flex flex-col bg-black/92"
            role="dialog"
            aria-modal="true"
            aria-label="Product photos"
            onClick={() => setLightboxOpen(false)}
          >
            <div className="flex items-center justify-between px-4 py-3 text-white">
              <p className="text-sm font-semibold tracking-wide">
                {active + 1} / {total}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-12 pb-4"
              onClick={(e) => e.stopPropagation()}
            >
              {total > 1 ? (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute left-3 top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-slate-800 shadow-lg hover:bg-slate-100 sm:left-6"
                  aria-label="Previous image"
                >
                  ‹
                </button>
              ) : null}

              <img
                src={current}
                alt={`${alt} — photo ${active + 1}`}
                className="max-h-full max-w-full object-contain"
              />

              {total > 1 ? (
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute right-3 top-1/2 z-10 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-slate-800 shadow-lg hover:bg-slate-100 sm:right-6"
                  aria-label="Next image"
                >
                  ›
                </button>
              ) : null}
            </div>

            {total > 1 ? (
              <div
                className="flex justify-center gap-2 overflow-x-auto px-4 pb-5"
                onClick={(e) => e.stopPropagation()}
              >
                {list.map((src, index) => (
                  <button
                    key={`lb-${src}-${index}`}
                    type="button"
                    onClick={() => setActive(index)}
                    className={`h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 ${
                      index === active
                        ? "border-white"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                    aria-label={`Go to image ${index + 1}`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div className="min-w-0 space-y-3">
        {stage}
        {total > 1 ? thumbs : null}
      </div>
      {lightbox}
    </>
  );
}
