import React from "react";
import MarketplaceHero from '../LandingPageMarketplace/MarketplaceHero';
import MarketplaceGrid from '../LandingPageMarketplace/MarketplaceGrid';
import JoinVendorSection from '../LandingPageMarketplace/JoinVendorSection';
import { localSuppliers } from '../LandingPageMarketplace/marketplaceData';

export default function Marketplace() {
  return (
    <main className="w-full bg-slate-50 min-h-screen py-8 md:py-12 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* MODULAR SECTION 1: HERO DISPLAY PANEL */}
        <MarketplaceHero />

        {/* MODULAR SECTION 2: MARKETPLACE GRID CATALOG */}
        <MarketplaceGrid items={localSuppliers} />

        {/* MODULAR SECTION 3: JOIN VENDOR SECTION */}
        <JoinVendorSection />

      </div>
    </main>
  );
}