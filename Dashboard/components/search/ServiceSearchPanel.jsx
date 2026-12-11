import React, { useState, useEffect, useRef } from "react";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import AppIcon from "../../../src/components/ui/AppIcon";
import {
  searchServices,
  searchAutocomplete,
  fetchSearchFilters,
} from "../../../src/api/searchApi";
import UserDirectoryCard from "../users/UserDirectoryCard";
import { fetchConnectionStatuses } from "../../../src/api/connectionsApi";

const TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "vendor", label: "Vendors" },
  { value: "mentor", label: "Mentors" },
  { value: "marketing", label: "Marketing" },
  { value: "courier", label: "Couriers" },
];

/**
 * Discover search + LinkedIn-style people results.
 */
export default function ServiceSearchPanel({
  defaultType = "",
  title,
  onOpenProfile,
  onBook,
  onMessage,
  categories = [],
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState(defaultType);
  const [category, setCategory] = useState("");
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [filterCategories, setFilterCategories] = useState(categories);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [statusByUserId, setStatusByUserId] = useState({});
  const debounceRef = useRef(null);

  const activeType = type || defaultType;
  const directoryLabel = title ?? "People";

  useEffect(() => {
    fetchSearchFilters(activeType)
      .then((filters) => {
        const fromApi = filters?.categories ?? [];
        setFilterCategories(fromApi.length > 0 ? fromApi : categories);
      })
      .catch(() => setFilterCategories(categories));
  }, [activeType, categories]);

  const runSearch = async (searchQuery = query) => {
    setLoading(true);
    try {
      const data = await searchServices({
        query: searchQuery,
        type: activeType,
        category,
      });
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch("");
  }, [type, category, defaultType]);

  useEffect(() => {
    const ids = results
      .map((row) => String(row.id ?? row.userId ?? "").trim())
      .filter(Boolean)
      .slice(0, 100);
    if (!ids.length) {
      setStatusByUserId({});
      return undefined;
    }
    let cancelled = false;
    fetchConnectionStatuses(ids)
      .then((map) => {
        if (!cancelled) setStatusByUserId(map || {});
      })
      .catch(() => {
        if (!cancelled) setStatusByUserId({});
      });
    return () => {
      cancelled = true;
    };
  }, [results]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim() || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await searchAutocomplete(query, activeType, category);
        setSuggestions(data.slice(0, 8));
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, activeType, category]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    runSearch();
  };

  const pickSuggestion = (item) => {
    const label = item.label ?? item.displayName ?? "";
    setQuery(label);
    setShowSuggestions(false);
    if (item.userId && onOpenProfile) {
      onOpenProfile({ userId: item.userId, id: item.userId, ...item });
      return;
    }
    runSearch(label);
  };

  const categoryOptions =
    filterCategories.length > 0
      ? filterCategories
      : ["Technology", "Retail", "Logistics", "Branding", "Finance", "Healthcare"];

  return (
    <div className="space-y-5">
      {/* Search bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <AppIcon
              name="search"
              size="sm"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder={`Search ${directoryLabel.toLowerCase()} by name or specialty`}
              className="w-full rounded-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
            />
            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                {suggestions.map((item, idx) => (
                  <li key={item.userId ?? item.id ?? idx}>
                    <button
                      type="button"
                      onClick={() => pickSuggestion(item)}
                      className="w-full border-b border-slate-100 px-4 py-2.5 text-left text-sm last:border-0 hover:bg-slate-50"
                    >
                      <span className="font-semibold text-[#0a66c2]">
                        {item.label ?? item.displayName}
                      </span>
                      {item.category && (
                        <span className="ml-2 text-xs text-slate-500">
                          {item.category}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#0a66c2] px-5 text-sm font-semibold text-white hover:bg-[#004182]"
          >
            Search
          </button>
        </div>

        <div
          className={`mt-3 grid gap-3 ${
            defaultType ? "sm:grid-cols-1 md:grid-cols-2" : "sm:grid-cols-2"
          }`}
        >
          {!defaultType && (
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
          >
            <option value="">All categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <LoadingInline label="Searching…" />
      ) : results.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-900">No people found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try another keyword or clear a filter.
          </p>
        </div>
      ) : (
        <div>
          <p className="mb-3 text-sm font-semibold text-slate-900">
            About {results.length.toLocaleString()}{" "}
            {results.length === 1 ? "result" : "results"}
          </p>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {results.map((provider) => {
              const id = String(provider.id ?? provider.userId ?? "").trim();
              return (
                <UserDirectoryCard
                  key={id || provider.email}
                  user={provider}
                  connectionStatus={statusByUserId[id] ?? null}
                  onViewProfile={onOpenProfile}
                  onBook={onBook}
                  onMessage={onMessage}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
