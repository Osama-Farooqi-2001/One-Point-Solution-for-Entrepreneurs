import React, { useCallback, useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import { useToast } from "../../../src/components/ui/ToastProvider";
import CompareResultModal from "../../components/compare/CompareResultModal";
import {
  SERVICE_COMPARE_MAX,
  compareCourierRates,
  compareServicePackages,
  discoverServicePackages,
} from "../../../src/api/serviceDiscoveryApi";
import { VIEW_KEYS } from "../../constants/views";
import { useBreakpoint } from "../../../src/hooks/useMediaQuery";

const MODES = {
  PACKAGES: "packages",
  COURIER_RATES: "courier-rates",
};

const SERVICE_TYPES = [
  { id: "Marketing", label: "Marketing" },
  { id: "Courier", label: "Courier" },
];

function formatMoney(amount, currency = "PKR") {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "—";
  return `${currency} ${n.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

/**
 * Entrepreneur Compare Prices — Marketing/Courier packages (max 3) + courier route rates.
 */
export default function ComparePricesView({ onOpenProfile }) {
  const { showToast } = useToast();
  const { isMobile } = useBreakpoint();

  const [mode, setMode] = useState(MODES.PACKAGES);
  const [serviceType, setServiceType] = useState("Marketing");
  const [search, setSearch] = useState("");
  const [catalog, setCatalog] = useState([]);
  const [catalogMeta, setCatalogMeta] = useState({ total: 0, noResultsMessage: null });
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [comparing, setComparing] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareResult, setCompareResult] = useState(null);
  const [compareError, setCompareError] = useState("");

  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [sameDay, setSameDay] = useState(false);
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState("");
  const [rateResult, setRateResult] = useState(null);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError("");
    try {
      const result = await discoverServicePackages({
        serviceType,
        search: search.trim() || undefined,
        take: 80,
      });
      setCatalog(result.items || []);
      setCatalogMeta({
        total: result.total,
        noResultsMessage: result.noResultsMessage,
      });
      setSelectedKeys((prev) =>
        prev.filter((key) => (result.items || []).some((p) => p.packageKey === key))
      );
    } catch (err) {
      setCatalog([]);
      setCatalogMeta({ total: 0, noResultsMessage: null });
      setCatalogError(err?.message || "Unable to load packages.");
    } finally {
      setLoadingCatalog(false);
    }
  }, [serviceType, search]);

  useEffect(() => {
    if (mode !== MODES.PACKAGES) return undefined;
    const timer = setTimeout(() => {
      loadCatalog();
    }, 250);
    return () => clearTimeout(timer);
  }, [mode, loadCatalog]);

  useEffect(() => {
    setCompareResult(null);
    setCompareError("");
    setCompareOpen(false);
    setSelectedKeys([]);
  }, [serviceType]);

  const closeCompareModal = useCallback(() => {
    if (comparing) return;
    setCompareOpen(false);
  }, [comparing]);

  const toggleKey = (key) => {
    setSelectedKeys((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      if (prev.length >= SERVICE_COMPARE_MAX) {
        showToast(`You can compare at most ${SERVICE_COMPARE_MAX} packages.`, {
          tone: "error",
        });
        return prev;
      }
      return [...prev, key];
    });
  };

  const runCompare = async () => {
    if (selectedKeys.length === 0) {
      showToast("Select at least one package to compare.", { tone: "error" });
      return;
    }
    setCompareOpen(true);
    setComparing(true);
    setCompareError("");
    setCompareResult(null);
    try {
      const result = await compareServicePackages({
        serviceType,
        packageKeys: selectedKeys,
      });
      setCompareResult(result);
    } catch (err) {
      setCompareResult(null);
      setCompareError(err?.message || "Unable to compare packages.");
    } finally {
      setComparing(false);
    }
  };

  const runCourierRates = async (event) => {
    event?.preventDefault?.();
    setRateLoading(true);
    setRateError("");
    try {
      const result = await compareCourierRates({
        fromCity,
        toCity,
        weightKg: weightKg === "" ? undefined : weightKg,
        sameDay,
      });
      setRateResult(result);
    } catch (err) {
      setRateResult(null);
      setRateError(err?.message || "Unable to compare courier rates.");
    } finally {
      setRateLoading(false);
    }
  };

  const attributeRows = useMemo(() => {
    if (!compareResult?.packages?.length) return [];

    // Already shown on the compact package cards — skip in the options table.
    const skipLabels = new Set(["provider name", "package name"]);

    const isPresentOnPlatform = (attr) => {
      if (!attr) return false;
      const status = String(attr.status || "").toLowerCase().replace(/[\s_-]+/g, "");
      // Backend marks missing platform fields as NotAvailable / NotSpecified.
      if (status === "notavailable" || status === "notspecified") return false;
      const display = String(attr.displayValue || "")
        .trim()
        .toLowerCase();
      if (
        !display ||
        display === "—" ||
        display === "-" ||
        display === "n/a" ||
        display === "na" ||
        display === "not specified" ||
        display === "not available" ||
        display === "notavailable" ||
        display === "notspecified"
      ) {
        return false;
      }
      return true;
    };

    const labels = compareResult.attributeLabels?.length
      ? compareResult.attributeLabels
      : Array.from(
          new Set(
            compareResult.packages.flatMap((p) =>
              (p.attributes || []).map((a) => a.label)
            )
          )
        );

    return labels
      .filter((label) => !skipLabels.has(String(label || "").trim().toLowerCase()))
      .map((label) => ({
        label,
        cells: compareResult.packages.map((pkg) => {
          const attr =
            (pkg.attributes || []).find((a) => a.label === label) || null;
          return attr;
        }),
      }))
      // Drop option rows that do not exist for any selected package on the platform.
      .filter((row) => row.cells.some(isPresentOnPlatform));
  }, [compareResult]);

  const lowestRate = useMemo(() => {
    const items = rateResult?.items || [];
    if (!items.length) return null;
    return Math.min(...items.map((i) => i.rate).filter((n) => Number.isFinite(n)));
  }, [rateResult]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl">
      <PageHeader
        title="Compare Prices"
        icon="circle-dollar-sign"
        subtitle=""
      />

      <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: MODES.PACKAGES, label: "Service packages" },
          { id: MODES.COURIER_RATES, label: "Courier rates" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === item.id
                ? "bg-[#0a66c2] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === MODES.PACKAGES ? (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="flex min-w-0 flex-1 flex-wrap gap-2">
              {SERVICE_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setServiceType(t.id)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                    serviceType === t.id
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex min-w-0 flex-[2] flex-col gap-2 sm:flex-row">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${serviceType.toLowerCase()} packages…`}
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none ring-[#0a66c2] focus:ring-2"
              />
              <button
                type="button"
                onClick={loadCatalog}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <p className="text-sm text-slate-600">
              Selected{" "}
              <span className="font-semibold text-slate-900">
                {selectedKeys.length}/{SERVICE_COMPARE_MAX}
              </span>{" "}
              · Mentors and marketplace products are not comparable here.
            </p>
            <button
              type="button"
              disabled={comparing || selectedKeys.length === 0}
              onClick={runCompare}
              className={`inline-flex ${isMobile ? "min-h-11 w-full" : "h-10"} items-center justify-center rounded-full bg-[#0a66c2] px-5 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50`}
            >
              {comparing ? "Comparing…" : "Compare selected"}
            </button>
          </div>

          {loadingCatalog ? (
            <LoadingInline label="Loading packages…" />
          ) : catalogError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {catalogError}
            </div>
          ) : catalog.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
              {catalogMeta.noResultsMessage ||
                `No ${serviceType.toLowerCase()} packages available yet.`}
            </div>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {catalog.map((pkg) => {
                const checked = selectedKeys.includes(pkg.packageKey);
                const disabled =
                  !checked && selectedKeys.length >= SERVICE_COMPARE_MAX;
                return (
                  <li key={pkg.packageKey}>
                    <label
                      className={`flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border bg-white p-4 shadow-sm transition ${
                        checked
                          ? "border-[#0a66c2] ring-2 ring-[#0a66c2]/20"
                          : "border-slate-200 hover:border-slate-300"
                      } ${disabled ? "opacity-60" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleKey(pkg.packageKey)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0a66c2]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              user={{
                                fullName: pkg.providerName,
                                profileImageUrl: pkg.providerImageUrl,
                              }}
                              name={pkg.providerName}
                              size="md"
                              shape="circle"
                              showVerifiedBadge={false}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {pkg.packageName}
                              </p>
                              <button
                                type="button"
                                className="truncate text-xs font-medium text-[#0a66c2] hover:underline"
                                onClick={(e) => {
                                  e.preventDefault();
                                  if (pkg.providerUserId) {
                                    onOpenProfile?.(VIEW_KEYS.PUBLIC_PROFILE, {
                                      userId: pkg.providerUserId,
                                    });
                                  }
                                }}
                              >
                                {pkg.providerName}
                              </button>
                            </div>
                          </div>
                          {pkg.shortDescription ? (
                            <p className="mt-2 line-clamp-2 text-xs text-slate-500">
                              {pkg.shortDescription}
                            </p>
                          ) : null}
                          <p className="mt-3 text-base font-semibold text-slate-900">
                            {formatMoney(pkg.price, pkg.currency)}
                            {pkg.priceUnit ? (
                              <span className="ml-1 text-xs font-medium text-slate-500">
                                / {pkg.priceUnit}
                              </span>
                            ) : null}
                          </p>
                          {pkg.category ? (
                            <p className="mt-1 text-xs capitalize text-slate-500">
                              {pkg.category}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={runCourierRates}
            className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-5 xl:items-end"
          >
            <label className="block min-w-0 text-sm">
              <span className="mb-1 block font-semibold text-slate-700">From city</span>
              <input
                required
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 outline-none ring-[#0a66c2] focus:ring-2"
                placeholder="e.g. Karachi"
              />
            </label>
            <label className="block min-w-0 text-sm">
              <span className="mb-1 block font-semibold text-slate-700">To city</span>
              <input
                required
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 outline-none ring-[#0a66c2] focus:ring-2"
                placeholder="e.g. Lahore"
              />
            </label>
            <label className="block min-w-0 text-sm">
              <span className="mb-1 block font-semibold text-slate-700">Weight (kg)</span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 outline-none ring-[#0a66c2] focus:ring-2"
                placeholder="Optional"
              />
            </label>
            <label className="flex h-10 items-center gap-2 text-sm font-semibold text-slate-700 xl:mb-0">
              <input
                type="checkbox"
                checked={sameDay}
                onChange={(e) => setSameDay(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0a66c2]"
              />
              Same-day only
            </label>
            <button
              type="submit"
              disabled={rateLoading}
              className={`inline-flex w-full ${isMobile ? "min-h-11" : "h-10"} items-center justify-center rounded-full bg-[#0a66c2] px-4 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50 sm:col-span-2 xl:col-span-1 xl:w-auto`}
            >
              {rateLoading ? "Comparing…" : "Compare rates"}
            </button>
          </form>

          {rateError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {rateError}
            </div>
          ) : null}

          {rateLoading ? (
            <LoadingInline label="Comparing courier rates…" />
          ) : rateResult ? (
            rateResult.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
                {rateResult.message || "No couriers match this route or filter."}
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-4 py-3 sm:px-5">
                  <p className="text-sm font-semibold text-slate-900">
                    {rateResult.count} courier{rateResult.count === 1 ? "" : "s"} matched
                  </p>
                </div>
                <ul className="divide-y divide-slate-100">
                  {rateResult.items.map((item) => {
                    const isLowest =
                      lowestRate != null && Number(item.rate) === lowestRate;
                    return (
                      <li
                        key={`${item.providerId}-${item.rate}-${item.deliveryDays}`}
                        className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <UserAvatar
                            user={{
                              fullName: item.name,
                              profileImageUrl: item.profileImageUrl,
                            }}
                            name={item.name}
                            size="md"
                            shape="circle"
                            showVerifiedBadge={false}
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                item.providerId &&
                                onOpenProfile?.(VIEW_KEYS.PUBLIC_PROFILE, {
                                  userId: item.providerId,
                                })
                              }
                              className="truncate text-sm font-semibold text-[#0a66c2] hover:underline"
                            >
                              {item.name}
                            </button>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.deliveryDays} day
                              {item.deliveryDays === 1 ? "" : "s"}
                              {item.sameDay ? " · Same day" : ""}
                              {item.vehicleType ? ` · ${item.vehicleType}` : ""}
                              {item.city ? ` · ${item.city}` : ""}
                            </p>
                            {item.reviewCount > 0 ? (
                              <p className="mt-0.5 text-xs text-slate-400">
                                ★ {item.averageRating.toFixed(1)} ({item.reviewCount})
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                          <p className="text-base font-semibold text-slate-900">
                            {formatMoney(item.rate)}
                          </p>
                          {isLowest ? (
                            <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
                              Lowest
                            </span>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => {
                              if (item.providerId) {
                                onOpenProfile?.(VIEW_KEYS.PUBLIC_PROFILE, {
                                  userId: item.providerId,
                                });
                              }
                            }}
                            className="text-xs font-semibold text-[#0a66c2] hover:underline"
                          >
                            View courier
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
              Enter a route to compare courier rates across providers.
            </div>
          )}
        </div>
      )}

      <CompareResultModal
        open={compareOpen}
        loading={comparing}
        error={compareError}
        result={compareResult}
        attributeRows={attributeRows}
        onClose={closeCompareModal}
      />
    </div>
  );
}
