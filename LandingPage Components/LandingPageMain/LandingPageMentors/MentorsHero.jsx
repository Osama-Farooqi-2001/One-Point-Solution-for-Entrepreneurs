import React from "react";
import SaaSHeroSection from "../../../src/components/ui/SaaSHeroSection";

export default function MentorsHero({ count, featuredNames = [] }) {
  const namesLine =
    featuredNames.length > 0
      ? ` Featured advisors include ${featuredNames.slice(0, 3).join(", ")}.`
      : "";

  return (
    <SaaSHeroSection
      badge="On-demand strategy hub"
      title="Connect with"
      highlight="industrial mentors"
      description={`Skip expensive mistakes. Book 1-on-1 guidance with verified specialists who understand formulation, packaging, and local retail systems.${namesLine}`}
      stats={[
        { value: count != null ? String(count) : "—", label: "Verified mentors" },
        { value: "100%", label: "Vetted profiles" },
        { value: "Free", label: "Initial review" },
      ]}
    />
  );
}
