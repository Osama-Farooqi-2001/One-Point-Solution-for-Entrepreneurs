import React, { useEffect, useMemo, useState } from "react";
import MentorsHero from "../LandingPageMentors/MentorsHero";
import MentorsGrid from "../LandingPageMentors/MentorsGrid";
import JoinMentorSection from "../LandingPageMentors/JoinMentorSection";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { browseProviders } from "../../../src/api/providersApi";
import { mapProviderToMentorCard } from "../../../src/api/apiUtils";
import { localMentors } from "./mentorData";

/** Featured mentors shown in the expertise carousel (same card UI as the grid). */
const featuredMentors = localMentors.slice(0, 4);

function mergeMentorCards(apiItems, featured) {
  const seen = new Set();
  const out = [];
  const push = (m) => {
    const key = String(m.id ?? m.name ?? "")
      .trim()
      .toLowerCase();
    if (!key || seen.has(key)) return;
    const name = String(m.name || "").trim();
    if (!name || name.toLowerCase() === "mentor") {
      if (!m.bio) return;
    }
    seen.add(key);
    out.push(m);
  };
  featured.forEach(push);
  (apiItems || []).forEach(push);
  return out.length ? out : featured;
}

export default function FindMentors() {
  const [apiItems, setApiItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    browseProviders({ role: "mentor" })
      .then((providers) => {
        if (cancelled) return;
        setApiItems(providers.map(mapProviderToMentorCard));
      })
      .catch((err) => {
        console.error("Mentors browse failed, using featured mentors:", err);
        if (!cancelled) setApiItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const items = useMemo(
    () => mergeMentorCards(apiItems, featuredMentors),
    [apiItems]
  );

  return (
    <main className="w-full bg-slate-50 min-h-screen py-8 md:py-12 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        <MentorsHero
          count={items.length}
          featuredNames={featuredMentors.map((m) => m.name)}
        />
        {loading ? (
          <LoadingInline label="Loading mentors…" />
        ) : (
          <MentorsGrid items={items} />
        )}
        <JoinMentorSection />
      </div>
    </main>
  );
}
