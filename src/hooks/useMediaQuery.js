import { useEffect, useState } from "react";

/**
 * Tailwind-aligned breakpoints (min-width px).
 * Prefer CSS utilities when possible; use this hook only for JS layout branching.
 */
export const BREAKPOINTS = Object.freeze({
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
});

function canUseDom() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

function safeMatchMedia(query) {
  try {
    if (!canUseDom() || !query) return null;
    return window.matchMedia(String(query));
  } catch {
    return null;
  }
}

function subscribeMedia(media, handler) {
  if (!media || typeof handler !== "function") {
    return () => {};
  }
  try {
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", handler);
      return () => {
        try {
          media.removeEventListener("change", handler);
        } catch {
          /* ignore */
        }
      };
    }
    // Legacy Safari / older WebViews
    if (typeof media.addListener === "function") {
      media.addListener(handler);
      return () => {
        try {
          media.removeListener(handler);
        } catch {
          /* ignore */
        }
      };
    }
  } catch {
    /* ignore */
  }
  return () => {};
}

/**
 * Crash-safe matchMedia subscription.
 * @param {string} query e.g. "(min-width: 768px)"
 * @param {boolean} [defaultMatches=false] used before mount / when matchMedia unavailable
 */
export function useMediaQuery(query, defaultMatches = false) {
  const [matches, setMatches] = useState(() => {
    const media = safeMatchMedia(query);
    return media ? Boolean(media.matches) : Boolean(defaultMatches);
  });

  useEffect(() => {
    const media = safeMatchMedia(query);
    if (!media) {
      setMatches(Boolean(defaultMatches));
      return undefined;
    }

    const sync = (event) => {
      try {
        setMatches(Boolean(event?.matches ?? media.matches));
      } catch {
        setMatches(Boolean(media.matches));
      }
    };

    sync();
    return subscribeMedia(media, sync);
  }, [query, defaultMatches]);

  return matches;
}

/**
 * Min-width breakpoint helper aligned with Tailwind.
 * @param {keyof typeof BREAKPOINTS | number} bp
 */
export function useMinWidth(bp, defaultMatches = false) {
  const px = typeof bp === "number" ? bp : BREAKPOINTS[bp];
  const query =
    Number.isFinite(px) && px > 0 ? `(min-width: ${px}px)` : "";
  return useMediaQuery(query, defaultMatches);
}

/**
 * Live viewport flags for adaptive React layouts.
 * Safe on SSR / restricted WebViews — never throws.
 */
export function useBreakpoint() {
  const isSm = useMinWidth("sm");
  const isMd = useMinWidth("md");
  const isLg = useMinWidth("lg");
  const isXl = useMinWidth("xl");
  const is2xl = useMinWidth("2xl");
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)"
  );
  const isLandscape = useMediaQuery("(orientation: landscape)");
  const isCoarsePointer = useMediaQuery("(pointer: coarse)");

  return {
    isSm,
    isMd,
    isLg,
    isXl,
    is2xl,
    /** Phones / narrow drawers */
    isMobile: !isMd,
    /** md–lg tablets */
    isTablet: isMd && !isLg,
    /** Desktop sidebar breakpoint */
    isDesktop: isLg,
    prefersReducedMotion,
    isLandscape,
    isCoarsePointer,
  };
}

/**
 * Responsive column count for card grids (1 → 2 → 3).
 */
export function useResponsiveColumns({
  mobile = 1,
  tablet = 2,
  desktop = 3,
} = {}) {
  const { isMd, isXl } = useBreakpoint();
  if (isXl) return desktop;
  if (isMd) return tablet;
  return mobile;
}
