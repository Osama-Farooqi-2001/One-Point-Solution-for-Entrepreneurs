import React, { useEffect, useMemo, useState } from "react";
import MarketplaceHero from "../LandingPageMarketplace/MarketplaceHero";
import MarketplaceGrid from "../LandingPageMarketplace/MarketplaceGrid";
import JoinVendorSection from "../LandingPageMarketplace/JoinVendorSection";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { browseProviders } from "../../../src/api/providersApi";
import { mapProviderToMarketplaceCard } from "../../../src/api/apiUtils";
import { localSuppliers } from "./marketplaceData";

/** Featured vendors shown in the sector carousel (same card UI as the grid). */
const featuredVendors = localSuppliers.slice(0, 4);

function mergeVendorCards(apiItems, featured) {
  const seen = new Set();
  const out = [];
  const push = (v) => {
    const key = String(v.id ?? v.company ?? "")
      .trim()
      .toLowerCase();
    if (!key || seen.has(key)) return;
    // Skip empty API placeholders like company "Vendor" with no description
    const company = String(v.company || "").trim();
    if (!company || company.toLowerCase() === "vendor") {
      if (!v.description) return;
    }
    seen.add(key);
    out.push(v);
  };
  featured.forEach(push);
  (apiItems || []).forEach(push);
  return out.length ? out : featured;
}

export default function Marketplace() {
  const [apiItems, setApiItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    browseProviders({ role: "vendor" })
      .then((providers) => {
        if (cancelled) return;
        setApiItems(providers.map(mapProviderToMarketplaceCard));
      })
      .catch((err) => {
        console.error("Marketplace browse failed, using featured vendors:", err);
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
    () => mergeVendorCards(apiItems, featuredVendors),
    [apiItems]
  );

  return (
    <main className="w-full bg-slate-50 min-h-screen py-8 md:py-12 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        <MarketplaceHero
          count={items.length}
          featuredNames={featuredVendors.map((v) => v.company)}
        />
        {loading ? (
          <LoadingInline label="Loading vendors…" />
        ) : (
          <MarketplaceGrid items={items} />
        )}
        <JoinVendorSection />
      </div>
    </main>
  );
}
