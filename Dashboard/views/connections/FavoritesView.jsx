import React, { useState } from "react";

import PageHeader from "../../components/common/PageHeader";
import { LoadingInline } from "../../../Constants/LoadingScreen";

import ServiceProviderCard from "../../components/search/ServiceProviderCard";

import { useBookmarksContext } from "../../context/BookmarksContext";

import { VIEW_KEYS } from "../../constants/views";

import { normalizeRole } from "../../constants/roles";



const TYPE_FILTERS = [

  { value: "all", label: "All" },

  { value: "vendor", label: "Vendors" },

  { value: "mentor", label: "Mentors" },

  { value: "marketing", label: "Marketing" },

  { value: "courier", label: "Couriers" },

];



export default function FavoritesView({ onOpenProfile }) {

  const { bookmarks, loading, removeBookmark } = useBookmarksContext();

  const [typeFilter, setTypeFilter] = useState("all");



  const filtered = bookmarks.filter((b) =>

    typeFilter === "all"

      ? true

      : normalizeRole(b.targetType ?? b.role) === typeFilter

  );



  const openBookmark = (bookmark) => {

    onOpenProfile?.(VIEW_KEYS.PUBLIC_PROFILE, {

      userId: bookmark.targetUserId ?? bookmark.userId,

    });

  };



  return (

    <>

      <PageHeader title="Favorites" icon="bookmark" subtitle="" />

      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 border-b border-slate-200">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setTypeFilter(f.value)}
            className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold transition ${
              typeFilter === f.value
                ? "border-[#0a66c2] text-[#0a66c2]"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingInline label="Loading favorites…" />
      ) : filtered.length === 0 ? (

        <div className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-900">No favorites yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Browse Discover and save someone to see them here.
          </p>
        </div>

      ) : (

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-200">
            {filtered.map((bookmark) => (
              <li key={bookmark.id ?? bookmark.bookmarkId} className="relative">
                <ServiceProviderCard
                  provider={{
                    id: bookmark.targetUserId ?? bookmark.userId,
                    userId: bookmark.targetUserId ?? bookmark.userId,
                    displayName: bookmark.displayName,
                    role: bookmark.targetType ?? bookmark.role,
                    category: bookmark.category,
                    tagline: bookmark.tagline,
                    averageRating: bookmark.averageRating,
                    minPrice: bookmark.minPrice,
                    isVerified: bookmark.isVerified,
                    profileImageUrl: bookmark.profileImageUrl,
                  }}
                  onOpen={() => openBookmark(bookmark)}
                />
                <button
                  type="button"
                  onClick={() => removeBookmark(bookmark.id ?? bookmark.targetUserId)}
                  className="absolute bottom-3 right-5 text-xs font-medium text-slate-500 underline-offset-2 hover:text-red-600 hover:underline sm:bottom-auto sm:top-3"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

      )}

    </>

  );

}


