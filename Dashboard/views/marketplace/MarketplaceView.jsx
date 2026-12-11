import React, { useCallback, useEffect, useMemo, useState } from "react";
import ProductCard from "../../components/marketplace/ProductCard";
import MarketplaceSearch, {
  productMatchesSearch,
  rankByRelevance,
} from "../../components/marketplace/MarketplaceSearch";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import AppIcon from "../../../src/components/ui/AppIcon";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import { fetchMarketplaceProducts, isOutOfStock } from "../../../src/api/marketplaceApi";
import { addToCart, getCartCount } from "../../../src/api/cartApi";
import { normalizeRole, ROLES } from "../../constants/roles";
import { PERMISSIONS } from "../../constants/permissions";

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "bestsellers", label: "Best sellers" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name A–Z" },
];

const PRICE_PRESETS = [
  { id: "any", label: "Any price", min: null, max: null },
  { id: "u2k", label: "Under 2,000", min: 0, max: 2000 },
  { id: "2to5", label: "2,000 – 5,000", min: 2000, max: 5000 },
  { id: "5to10", label: "5,000 – 10,000", min: 5000, max: 10000 },
  { id: "10p", label: "10,000+", min: 10000, max: null },
];

const selectClass =
  "h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2] sm:w-auto sm:min-w-[9rem]";

function useCartCount() {
  const [count, setCount] = useState(() => getCartCount());
  useEffect(() => {
    const sync = () => setCount(getCartCount());
    window.addEventListener("upstart:cart-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("upstart:cart-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return count;
}

function effectivePrice(p) {
  return p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;
}

export default function MarketplaceView({ navigateToView, auth }) {
  const { showToast, dismissToast } = useToast();
  const cartCount = useCartCount();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [pricePreset, setPricePreset] = useState("any");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [bestSellerOnly, setBestSellerOnly] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const role = normalizeRole(auth?.role);
  const isVendor = role === ROLES.VENDOR;
  const canUseCart =
    !isVendor && auth?.hasPermission?.(PERMISSIONS.CART_VIEW) !== false;

  const goCart = useCallback(() => navigateToView?.(VIEW_KEYS.CART), [navigateToView]);

  const openProduct = useCallback(
    (product) => {
      if (!product?.id) return;
      navigateToView?.(VIEW_KEYS.MARKETPLACE_PRODUCT, { productId: product.id });
    },
    [navigateToView]
  );

  const handleQuickAdd = useCallback(
    (product) => {
      try {
        addToCart(product, 1);
        const id = showToast({
          title: "Added to cart",
          description: product.name,
          actionProps: {
            children: "View cart",
            onClick() {
              dismissToast(id);
              goCart();
            },
          },
        });
      } catch (err) {
        showToast({
          title: "Could not add",
          description: err?.message || "Unable to add to cart.",
          tone: "error",
        });
      }
    },
    [showToast, dismissToast, goCart]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const apiSort =
      debouncedSearch && (sort === "newest" || sort === "relevance")
        ? "relevance"
        : sort;
    fetchMarketplaceProducts({
      search: debouncedSearch || undefined,
      sort: apiSort,
      pageSize: 200,
    })
      .then((list) => {
        if (!cancelled) setProducts(list);
      })
      .catch(() => {
        if (!cancelled) {
          setProducts([]);
          showToast({
            title: "Catalog unavailable",
            description: "Unable to load products.",
            tone: "error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, sort]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim();
    const preset = PRICE_PRESETS.find((p) => p.id === pricePreset) || PRICE_PRESETS[0];

    let list = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (inStockOnly && isOutOfStock(p)) return false;
      if (bestSellerOnly && !p.isBestSeller) return false;
      const price = effectivePrice(p);
      if (preset.min != null && price < preset.min) return false;
      if (preset.max != null && price > preset.max) return false;
      // Smart client gate: only keep true product matches (name/tags/sku/category/unit).
      if (q && !productMatchesSearch(p, q)) return false;
      return true;
    });

    if ((sort === "relevance" || sort === "bestsellers") && q) {
      list = rankByRelevance(list, search);
      if (sort === "bestsellers") {
        list = [...list].sort(
          (a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || 0
        );
      }
    } else if (sort === "bestsellers") {
      list = [...list].sort(
        (a, b) =>
          Number(b.isBestSeller) - Number(a.isBestSeller) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else if (sort === "relevance" && q) {
      list = rankByRelevance(list, search);
    } else {
      list = [...list].sort((a, b) => {
        if (sort === "price-desc") return effectivePrice(b) - effectivePrice(a);
        if (sort === "price-asc") return effectivePrice(a) - effectivePrice(b);
        if (sort === "name") return a.name.localeCompare(b.name);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }
    return list;
  }, [products, search, category, sort, pricePreset, inStockOnly, bestSellerOnly]);

  const clearFilters = () => {
    setCategory("");
    setPricePreset("any");
    setInStockOnly(false);
    setBestSellerOnly(false);
    setSearch("");
    setSort("newest");
  };

  const hasActiveFilters =
    Boolean(category) ||
    pricePreset !== "any" ||
    inStockOnly ||
    bestSellerOnly ||
    Boolean(search.trim());

  return (
    <div className="relative mx-auto max-w-[1400px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-6 -z-10 h-56 rounded-[2rem] bg-[radial-gradient(ellipse_at_top,_rgba(10,102,194,0.10),_transparent_60%),linear-gradient(180deg,#f8fafc_0%,transparent_100%)]"
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0a66c2]">
            Shop
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-[2rem]">
            Marketplace
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-slate-500">
            Discover products from verified vendors — compare prices, check stock, and add to cart.
          </p>
        </div>
        {canUseCart ? (
          <button
            type="button"
            onClick={goCart}
            className="inline-flex h-11 items-center gap-2.5 rounded-full bg-slate-950 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0a66c2]"
          >
            <AppIcon name="shopping-cart" size="sm" />
            <span>Cart</span>
            <span className="inline-flex min-w-[1.5rem] items-center justify-center rounded-full bg-white/15 px-2 py-0.5 text-xs font-bold tabular-nums">
              {cartCount}
            </span>
          </button>
        ) : null}
      </div>

      <div className="mb-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur">
        <div className="border-b border-slate-100 px-4 py-3 sm:px-5">
          <MarketplaceSearch
            value={search}
            onChange={(v) => {
              setSearch(v);
              if (v.trim() && sort === "newest") setSort("relevance");
            }}
            products={products}
            onPick={openProduct}
          />
        </div>

        <div className="grid grid-cols-1 gap-2 px-4 py-3 sm:flex sm:flex-wrap sm:items-center sm:px-5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={selectClass}
            aria-label="Category"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={pricePreset}
            onChange={(e) => setPricePreset(e.target.value)}
            className={selectClass}
            aria-label="Price range"
          >
            {PRICE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <select
            value={inStockOnly ? "in" : "all"}
            onChange={(e) => setInStockOnly(e.target.value === "in")}
            className={selectClass}
            aria-label="Availability"
          >
            <option value="all">All availability</option>
            <option value="in">In stock only</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={selectClass}
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <label className="inline-flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm sm:w-auto">
            <input
              type="checkbox"
              checked={bestSellerOnly}
              onChange={(e) => setBestSellerOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
            />
            Best sellers only
          </label>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-slate-900 sm:w-auto"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {loading ? (
        <LoadingInline label="Loading catalog…" />
      ) : (
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
            <p className="text-sm text-slate-600">
              Showing{" "}
              <span className="font-bold tabular-nums text-slate-950">
                {filtered.length}
              </span>{" "}
              {filtered.length === 1 ? "product" : "products"}
              {category ? (
                <span className="text-slate-400">
                  {" "}
                  in <span className="font-medium text-slate-700">{category}</span>
                </span>
              ) : null}
              {search.trim() ? (
                <span className="text-slate-400"> for “{search.trim()}”</span>
              ) : null}
            </p>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {sort === "price-asc"
                ? "Sorted by price ↑"
                : sort === "price-desc"
                  ? "Sorted by price ↓"
                  : sort === "name"
                    ? "Sorted A–Z"
                    : sort === "bestsellers"
                      ? "Best sellers first"
                      : sort === "relevance"
                        ? "Best match"
                        : "Newest first"}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <p className="font-semibold text-slate-900">No products found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing filters or another search.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Reset
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={openProduct}
                  canAddToCart={canUseCart}
                  onAddToCart={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
