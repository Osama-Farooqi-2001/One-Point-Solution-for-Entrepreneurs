// src/components/Marketplace/MarketplaceGrid.jsx
import React, { useState } from "react";
import Slider from "react-slick";
import VerifiedBadge from "../../../src/components/ui/VerifiedBadge";
import AppIcon from "../../../src/components/ui/AppIcon";
import { isUserVerified } from "../../../src/utils/profileUtils";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function MarketplaceGrid({ items }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Extract separate categories out of our array dynamically
  const categories = ["All", ...new Set(items.map((i) => i.category))];

  // Filter vendors based purely on category chips
  const filteredVendors = selectedCategory === "All"
    ? items
    : items.filter((vendor) => vendor.category === selectedCategory);

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 700,
    slidesToShow: 2,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false,
    centerMode: false,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        }
      }
    ]
  };

  return (
    <div className="w-full mt-6">
      
      {/* FILTER CONTROLLER CHIPS BAR - Responsive Scrolling on Mobile Layouts */}
      <div className="w-full border-b border-gray-200 pb-4 mb-8">
        <div className="no-scrollbar -mx-2 flex max-w-full items-center gap-2 overflow-x-auto scroll-smooth px-2 pb-2 pt-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1 hidden sm:inline">
            Sectors:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full border shrink-0 transition duration-150 focus:outline-none ${
                selectedCategory === cat
                  ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                  : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* SLIDER SHOWCASE - Two cards visible at a time, infinite left-looping */}
      <Slider {...sliderSettings} className="-mx-3">
        {filteredVendors.map((vendor) => (
          <div key={vendor.id} className="px-3">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition duration-200 flex flex-col justify-between h-full min-h-[260px]">
              <div>
                {/* Badge Top Container Row */}
                <div className="flex justify-between items-start gap-4 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50/80 px-2.5 py-1 rounded-md border border-blue-100">
                    {vendor.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-gray-900 bg-slate-100 px-2 py-0.5 rounded">
                    MOQ: {vendor.moq}
                  </span>
                </div>

                {/* Company Name Title */}
                <h3 className="text-base sm:text-lg font-bold text-blue-950 tracking-tight mb-1 flex items-center gap-2">
                  <span>{vendor.company}</span>
                  {isUserVerified(vendor) && <VerifiedBadge user={vendor} size="sm" />}
                </h3>
                
                {/* Geographic Marker Segment */}
                <p className="text-xs text-gray-400 flex items-center gap-1 mb-3">
                  <AppIcon name="map-pin" size="xs" className="text-slate-400" /> {vendor.location}
                </p>

                {/* Operational Capabilities Summary Text */}
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed italic mb-4">
                  "{vendor.description}"
                </p>

                {/* Scope-specific Meta Badges */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {(vendor.tags ?? []).map((tag, idx) => (
                    <span key={idx} className="text-[9px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Form Footer */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-4 mt-auto">
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Point of Contact</p>
                  <p className="text-xs font-bold text-gray-800 truncate">{vendor.manager}</p>
                </div>
                <button className="bg-blue-950 hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shrink-0 shadow-sm">
                  Contact Unit
                </button>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
}