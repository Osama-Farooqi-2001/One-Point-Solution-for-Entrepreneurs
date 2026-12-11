import React, { useMemo } from "react";
import AppIcon from "../../../src/components/ui/AppIcon";

export const TIER_PRESETS = ["Basic", "Standard", "Premium", "Enterprise"];
export const MIN_TIERS = 1;
/** Default (vendor) package cap. */
export const MAX_TIERS_DEFAULT = 2;
/** Mentor mentorship packages. */
export const MAX_TIERS_MENTOR = 3;
/** Courier delivery packages. */
export const MAX_TIERS_COURIER = 3;
/** Marketing campaign packages. */
export const MAX_TIERS_MARKETING = 3;
/** @deprecated Prefer getMaxTiers(mode) — kept for callers that import MAX_TIERS. */
export const MAX_TIERS = MAX_TIERS_MENTOR;

export function getMaxTiers(mode = "mentor") {
  if (mode === "courier") return MAX_TIERS_COURIER;
  if (mode === "marketing") return MAX_TIERS_MARKETING;
  if (mode === "mentor") return MAX_TIERS_MENTOR;
  return MAX_TIERS_DEFAULT;
}

export function getMaxTiersMessage(mode = "mentor") {
  const max = getMaxTiers(mode);
  return `You can publish a maximum of ${max} package plans. Remove extra plans to publish.`;
}

/** @deprecated Prefer getMaxTiersMessage(mode) */
export const MAX_TIERS_MESSAGE = getMaxTiersMessage("mentor");

/** Session limits by mentorship package name: Basic=1, Standard=3–5, Premium≤8. */
export function mentorSessionLimitsForPackage(name) {
  const title = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s*\(\d+\s+sessions?\)\s*$/i, "")
    .trim();
  if (!title) return { min: 1, max: 8 };
  if (title === "basic" || /\bbasic\b/.test(title)) return { min: 1, max: 1 };
  if (/\bstandard\b/.test(title)) return { min: 3, max: 5 };
  if (/\bpremium\b/.test(title)) return { min: 1, max: 8 };
  return { min: 1, max: 8 };
}

export function defaultMentorSessionsForPackage(name) {
  const { min, max } = mentorSessionLimitsForPackage(name);
  if (max === 1) return "1";
  if (/\bstandard\b/i.test(String(name || ""))) return "3";
  if (/\bpremium\b/i.test(String(name || ""))) return "6";
  return String(min);
}

export function createEmptyTier(index = 0, mode = "mentor") {
  const base = {
    id: `tier-${Date.now()}-${index}`,
    name: TIER_PRESETS[index] ?? `Tier ${index + 1}`,
    price: "",
  };
  if (mode === "mentor") {
    return {
      ...base,
      sessions: defaultMentorSessionsForPackage(base.name),
      description: "",
      deliveryDays: "",
      revisions: "",
      features: [""],
      parcelWeight: "",
    };
  }
  if (mode === "courier") {
    return {
      ...base,
      parcelWeight: "",
      description: "",
      deliveryDays: "",
      sessions: "",
      revisions: "",
      features: [""],
      campaignDays: "",
    };
  }
  if (mode === "marketing") {
    return {
      ...base,
      campaignDays: "",
      description: "",
      deliveryDays: "",
      sessions: "",
      revisions: "",
      features: [""],
      parcelWeight: "",
    };
  }
  return {
    ...base,
    deliveryDays: "",
    revisions: "",
    features: [""],
    sessions: "",
    description: "",
    parcelWeight: "",
    campaignDays: "",
  };
}

function descriptionFromItem(item) {
  const direct = String(item.description ?? item.Description ?? "").trim();
  if (direct) return direct;
  if (Array.isArray(item.features) && item.features.length) {
    return item.features.map(String).map((s) => s.trim()).filter(Boolean).join("\n");
  }
  return "";
}

function readSessionsCount(item = {}) {
  const tier0 = Array.isArray(item.pricingTiers)
    ? item.pricingTiers[0]
    : Array.isArray(item.PricingTiers)
      ? item.PricingTiers[0]
      : null;
  const raw =
    item.sessions ??
    item.Sessions ??
    item.sessionCount ??
    item.SessionCount ??
    item.deliveryDays ??
    item.DeliveryDays ??
    item.delivery_days ??
    tier0?.sessions ??
    tier0?.Sessions ??
    tier0?.deliveryDays ??
    tier0?.DeliveryDays ??
    "";
  if (raw === 0 || raw === "0") return "0";
  if (raw === "" || raw == null) return "";
  const n = Number(raw);
  return Number.isFinite(n) ? String(n) : String(raw).trim();
}

function readParcelWeight(item = {}) {
  const raw =
    item.parcelWeight ??
    item.ParcelWeight ??
    item.weightKg ??
    item.WeightKg ??
    item.weight ??
    item.Weight ??
    "";
  if (raw !== "" && raw != null) {
    const n = Number(raw);
    if (Number.isFinite(n)) return String(n);
    const digits = String(raw).replace(/[^\d]/g, "");
    if (digits) return digits;
  }
  return readSessionsCount(item);
}

export function normalizePricingTiers(items = [], mode = "mentor") {
  if (!Array.isArray(items) || items.length === 0) {
    return [createEmptyTier(0, mode)];
  }
  // Keep every saved tier (even beyond max) so users can see and remove extras;
  // publishing is blocked while the count exceeds max.
  return items.map((item, index) => {
    const sessions = readSessionsCount(item);
    const parcelWeight = mode === "courier" ? readParcelWeight(item) : "";
    const campaignDays =
      mode === "marketing"
        ? String(
            item.campaignDays ??
              item.CampaignDays ??
              item.durationDays ??
              item.DurationDays ??
              sessions
          ).replace(/[^\d]/g, "") || sessions
        : "";
    const description = descriptionFromItem(item);
    const features = Array.isArray(item.features)
      ? item.features.length
        ? item.features.map(String)
        : description
          ? description.split("\n").filter(Boolean)
          : [""]
      : description
        ? description.split("\n").filter(Boolean)
        : [""];

    const numeric =
      mode === "courier" ? parcelWeight : mode === "marketing" ? campaignDays : sessions;

    return {
      id: item.id ?? `tier-${index}`,
      name: item.name ?? item.title ?? TIER_PRESETS[index] ?? `Tier ${index + 1}`,
      price: item.price ?? item.basePrice ?? item.BasePrice ?? "",
      sessions: numeric,
      parcelWeight: mode === "courier" ? parcelWeight : "",
      campaignDays: mode === "marketing" ? campaignDays : "",
      description,
      deliveryDays: numeric,
      revisions: item.revisions ?? item.revisionCount ?? "",
      features: features.length ? features : [""],
    };
  });
}

export function formatCurrencyInput(raw) {
  const digits = String(raw ?? "").replace(/[^\d.]/g, "");
  if (!digits) return "";
  const [whole, fraction] = digits.split(".");
  const formatted = Number(whole || 0).toLocaleString("en-PK");
  return fraction !== undefined ? `${formatted}.${fraction.slice(0, 2)}` : formatted;
}

export function parseCurrencyInput(raw) {
  const cleaned = String(raw ?? "").replace(/,/g, "").replace(/[^\d.]/g, "");
  if (!cleaned) return "";
  return cleaned;
}

/**
 * Validate tiers for publish. Draft mode skips this.
 * @returns {{ valid: boolean, message?: string }}
 */
export function validatePricingForPublish(tiers, mode = "mentor") {
  const max = getMaxTiers(mode);
  if (!Array.isArray(tiers) || tiers.length < MIN_TIERS) {
    return {
      valid: false,
      message: `Add at least ${MIN_TIERS} pricing package before publishing.`,
    };
  }
  if (tiers.length > max) {
    return { valid: false, message: getMaxTiersMessage(mode) };
  }
  for (const tier of tiers) {
    if (!String(tier.name || "").trim()) {
      return { valid: false, message: "Each package needs a title." };
    }
    const price = Number(parseCurrencyInput(tier.price));
    if (!price || price <= 0) {
      return { valid: false, message: `Set a valid price for “${tier.name || "package"}”.` };
    }
    if (mode === "mentor") {
      const sessions = Number(tier.sessions);
      if (!sessions || sessions < 1) {
        return { valid: false, message: `Set sessions for “${tier.name}”.` };
      }
      const { min, max } = mentorSessionLimitsForPackage(tier.name);
      if (sessions < min || sessions > max) {
        return {
          valid: false,
          message:
            min === max
              ? `“${tier.name}” must include exactly ${min} session.`
              : `“${tier.name}” sessions must be between ${min} and ${max}.`,
        };
      }
      if (!String(tier.description || "").trim()) {
        return { valid: false, message: `Add a description for “${tier.name}”.` };
      }
    } else if (mode === "courier") {
      const weight = Number(tier.parcelWeight ?? tier.sessions ?? tier.deliveryDays);
      if (!weight || weight < 1) {
        return {
          valid: false,
          message: `Set parcel weight (kg) for “${tier.name}”.`,
        };
      }
      if (!String(tier.description || "").trim()) {
        return { valid: false, message: `Add a description for “${tier.name}”.` };
      }
    } else if (mode === "marketing") {
      const days = Number(tier.campaignDays ?? tier.sessions ?? tier.deliveryDays);
      if (!days || days < 1) {
        return {
          valid: false,
          message: `Set campaign duration (days) for “${tier.name}”.`,
        };
      }
      if (!String(tier.description || "").trim()) {
        return { valid: false, message: `Add a description for “${tier.name}”.` };
      }
    } else {
      if (!Number(tier.deliveryDays) || Number(tier.deliveryDays) < 1) {
        return { valid: false, message: `Set delivery days for “${tier.name}”.` };
      }
      const features = (tier.features || []).map((f) => String(f).trim()).filter(Boolean);
      if (features.length === 0) {
        return { valid: false, message: `Add at least one feature for “${tier.name}”.` };
      }
    }
  }
  return { valid: true };
}

export function serializeTiersForApi(tiers, mode = "mentor") {
  return tiers.map((tier, index) => {
    const title = String(tier.name || "").trim();
    const price = Number(parseCurrencyInput(tier.price)) || 0;
    if (mode === "mentor") {
      const sessions = Math.max(
        0,
        parseInt(String(tier.sessions ?? tier.deliveryDays ?? "0").replace(/[^\d]/g, ""), 10) || 0
      );
      const description = String(tier.description || "").trim();
      return {
        id: tier.id,
        title,
        name: title,
        price,
        basePrice: price,
        sessions,
        sessionCount: sessions,
        deliveryDays: sessions,
        description,
        features: description ? [description] : [],
        // Nested tier so backend can recover sessions even if top-level binding fails.
        pricingTiers: [
          {
            tierName: title,
            price,
            deliveryDays: sessions,
            sessions,
            description,
            features: description ? [description] : [],
          },
        ],
        unit: "package",
        priceUnit: "package",
        category: "Mentorship",
        sortOrder: index,
      };
    }
    if (mode === "courier") {
      const parcelWeight = Math.max(
        0,
        parseInt(
          String(tier.parcelWeight ?? tier.sessions ?? tier.deliveryDays ?? "0").replace(
            /[^\d]/g,
            ""
          ),
          10
        ) || 0
      );
      const description = String(tier.description || "").trim();
      return {
        id: tier.id,
        title,
        name: title,
        price,
        basePrice: price,
        // Persist kg in DeliveryDays/Sessions (existing int column), same pattern as mentor sessions.
        sessions: parcelWeight,
        sessionCount: parcelWeight,
        deliveryDays: parcelWeight,
        parcelWeight,
        weightKg: parcelWeight,
        description,
        features: description ? [description] : [],
        pricingTiers: [
          {
            tierName: title,
            price,
            deliveryDays: parcelWeight,
            sessions: parcelWeight,
            description,
            features: description ? [description] : [],
          },
        ],
        unit: "delivery",
        priceUnit: "delivery",
        category: "Courier",
        sortOrder: index,
      };
    }
    if (mode === "marketing") {
      const campaignDays = Math.max(
        0,
        parseInt(
          String(tier.campaignDays ?? tier.sessions ?? tier.deliveryDays ?? "0").replace(
            /[^\d]/g,
            ""
          ),
          10
        ) || 0
      );
      const description = String(tier.description || "").trim();
      return {
        id: tier.id,
        title,
        name: title,
        price,
        basePrice: price,
        // Persist campaign days in DeliveryDays/Sessions (existing int column).
        sessions: campaignDays,
        sessionCount: campaignDays,
        deliveryDays: campaignDays,
        campaignDays,
        durationDays: campaignDays,
        description,
        features: description ? [description] : [],
        pricingTiers: [
          {
            tierName: title,
            price,
            deliveryDays: campaignDays,
            sessions: campaignDays,
            description,
            features: description ? [description] : [],
          },
        ],
        unit: "campaign",
        priceUnit: "campaign",
        category: "Marketing",
        sortOrder: index,
      };
    }
    const features = (tier.features || []).map((f) => String(f).trim()).filter(Boolean);
    const deliveryDays = Math.max(
      0,
      parseInt(String(tier.deliveryDays ?? "0").replace(/[^\d]/g, ""), 10) || 0
    );
    return {
      id: tier.id,
      title,
      name: title,
      price,
      basePrice: price,
      deliveryDays,
      sessions: deliveryDays,
      sessionCount: deliveryDays,
      revisions: Number(tier.revisions) || 0,
      features,
      description: features.join("\n"),
      pricingTiers: [
        {
          tierName: title,
          price,
          deliveryDays,
          sessions: deliveryDays,
          features,
        },
      ],
      unit: "package",
      priceUnit: "package",
      sortOrder: index,
    };
  });
}

/**
 * Package pricing editor.
 * Mentor mode: Title, Price, Sessions, Description (max 3).
 * Courier mode: Title, Price, Parcel weight (kg), Description (max 3).
 * Marketing mode: Title, Price, Campaign duration (days), Description (max 3).
 * Default mode: Title, Price, Delivery, Revisions, Features (max 2).
 */
export default function PricingEditor({
  items = [],
  onChange,
  onPublish,
  onSaveDraft,
  saving,
  publishError = "",
  mode = "mentor",
}) {
  const maxTiers = getMaxTiers(mode);
  const tiers = useMemo(() => normalizePricingTiers(items, mode), [items, mode]);
  const overLimit = tiers.length > maxTiers;
  const atLimit = tiers.length >= maxTiers;
  const publishBlockedMessage = overLimit ? getMaxTiersMessage(mode) : "";
  const isMentor = mode === "mentor";
  const isCourier = mode === "courier";
  const isMarketing = mode === "marketing";

  const sync = (next) => onChange?.(next);

  const updateTier = (index, field, value) => {
    const next = tiers.map((tier, i) => {
      if (i !== index) return tier;
      if (field === "sessions" || field === "parcelWeight" || field === "campaignDays") {
        const digits = String(value ?? "").replace(/[^\d]/g, "");
        if (field === "parcelWeight" || isCourier) {
          return {
            ...tier,
            parcelWeight: digits,
            sessions: digits,
            deliveryDays: digits,
          };
        }
        if (field === "campaignDays" || isMarketing) {
          return {
            ...tier,
            campaignDays: digits,
            sessions: digits,
            deliveryDays: digits,
          };
        }
        return { ...tier, sessions: digits, deliveryDays: digits };
      }
      return { ...tier, [field]: value };
    });
    sync(next);
  };

  const updateFeature = (tierIndex, featureIndex, value) => {
    const next = tiers.map((tier, i) => {
      if (i !== tierIndex) return tier;
      const features = [...(tier.features || [])];
      features[featureIndex] = value;
      return { ...tier, features };
    });
    sync(next);
  };

  const addFeature = (tierIndex) => {
    const next = tiers.map((tier, i) =>
      i === tierIndex ? { ...tier, features: [...(tier.features || []), ""] } : tier
    );
    sync(next);
  };

  const removeFeature = (tierIndex, featureIndex) => {
    const next = tiers.map((tier, i) => {
      if (i !== tierIndex) return tier;
      const features = (tier.features || []).filter((_, fi) => fi !== featureIndex);
      return { ...tier, features: features.length ? features : [""] };
    });
    sync(next);
  };

  const addTier = () => {
    if (tiers.length >= maxTiers) return;
    sync([...tiers, createEmptyTier(tiers.length, mode)]);
  };

  const removeTier = (index) => {
    if (tiers.length <= MIN_TIERS) return;
    sync(tiers.filter((_, i) => i !== index));
  };

  const gridCols =
    tiers.length >= 3
      ? "lg:grid-cols-3 xl:grid-cols-3"
      : "lg:grid-cols-2 xl:grid-cols-2";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Plans</p>
          <p className="mt-0.5 text-sm text-slate-500">
            {isMarketing
              ? `Offer ${MIN_TIERS}–${maxTiers} campaign plans (e.g. Basic, Standard, Premium). Each needs a name, price, campaign duration, and description.`
              : isCourier
                ? `Offer ${MIN_TIERS}–${maxTiers} delivery packages (e.g. Basic, Standard, Premium). Each needs a name, price, parcel weight, and description.`
                : isMentor
                  ? `Offer ${MIN_TIERS}–${maxTiers} mentorship packages (e.g. Basic, Standard, Premium). Publishing requires at least ${MIN_TIERS} complete package and allows at most ${maxTiers}.`
                  : `Offer ${MIN_TIERS}–${maxTiers} packages (e.g. Basic and Standard). Publishing requires at least ${MIN_TIERS} complete tier and allows at most ${maxTiers}.`}
          </p>
        </div>
        <button
          type="button"
          onClick={addTier}
          disabled={atLimit || saving}
          title={atLimit ? `Maximum of ${maxTiers} packages reached` : "Add a package"}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-blue-300 px-4 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <AppIcon name="plus" size="sm" />
          Add plan ({tiers.length}/{maxTiers})
        </button>
      </div>

      <div className={`grid gap-4 ${gridCols}`}>
        {tiers.map((tier, index) => (
          <div
            key={tier.id ?? index}
            className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm"
          >
            <div className="mb-4 flex items-start justify-between gap-2">
              <input
                type="text"
                value={tier.name ?? ""}
                onChange={(e) => updateTier(index, "name", e.target.value)}
                placeholder={TIER_PRESETS[index] ?? "Package title"}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-semibold text-slate-900 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
              />
              {tiers.length > MIN_TIERS && (
                <button
                  type="button"
                  onClick={() => removeTier(index)}
                  className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>

            <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Price (PKR)
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  Rs
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={
                    tier.price === "" || tier.price == null
                      ? ""
                      : formatCurrencyInput(tier.price)
                  }
                  onChange={(e) =>
                    updateTier(index, "price", parseCurrencyInput(e.target.value))
                  }
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm tabular-nums focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                />
              </div>
              {tier.price !== "" && Number(parseCurrencyInput(tier.price)) > 0 && (
                <p className="mt-1 text-[11px] font-normal normal-case tracking-normal text-slate-500">
                  Display: PKR {formatCurrencyInput(tier.price)}
                </p>
              )}
            </label>

            {isMarketing ? (
              <>
                <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Campaign duration (days)
                  <div className="relative mt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={tier.campaignDays ?? ""}
                      onChange={(e) => updateTier(index, "campaignDays", e.target.value)}
                      placeholder="e.g. 30"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-14 text-sm tabular-nums text-slate-800 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold uppercase text-slate-400">
                      days
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-normal normal-case tracking-normal text-slate-500">
                    How long this campaign plan runs.
                  </p>
                </label>

                <label className="mb-0 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                  <textarea
                    rows={3}
                    value={tier.description ?? ""}
                    onChange={(e) => updateTier(index, "description", e.target.value)}
                    placeholder="Channels, posts/ads included, audience targeting, reporting…"
                    className="mt-1 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal normal-case leading-relaxed tracking-normal text-slate-800 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                  />
                </label>
              </>
            ) : isCourier ? (
              <>
                <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Parcel weight (kg)
                  <div className="relative mt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={tier.parcelWeight ?? ""}
                      onChange={(e) => updateTier(index, "parcelWeight", e.target.value)}
                      placeholder="e.g. 5"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-12 text-sm tabular-nums text-slate-800 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold uppercase text-slate-400">
                      kg
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-normal normal-case tracking-normal text-slate-500">
                    Max parcel weight covered by this package.
                  </p>
                </label>

                <label className="mb-0 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                  <textarea
                    rows={3}
                    value={tier.description ?? ""}
                    onChange={(e) => updateTier(index, "description", e.target.value)}
                    placeholder="Cities covered, pickup/drop-off notes, COD, fragile handling…"
                    className="mt-1 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal normal-case leading-relaxed tracking-normal text-slate-800 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                  />
                </label>
              </>
            ) : isMentor ? (
              <>
                <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Sessions
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={tier.sessions ?? ""}
                    onChange={(e) => updateTier(index, "sessions", e.target.value)}
                    placeholder={
                      mentorSessionLimitsForPackage(tier.name).max === 1
                        ? "1"
                        : `e.g. ${defaultMentorSessionsForPackage(tier.name)}`
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                  />
                  <p className="mt-1 text-[11px] font-normal normal-case tracking-normal text-slate-500">
                    {(() => {
                      const { min, max } = mentorSessionLimitsForPackage(tier.name);
                      if (min === max) return "Basic packages include 1 session only.";
                      if (/\bstandard\b/i.test(String(tier.name || ""))) {
                        return "Standard packages: 3–5 sessions (rebook remaining after payment).";
                      }
                      if (/\bpremium\b/i.test(String(tier.name || ""))) {
                        return "Premium packages: up to 8 sessions (rebook remaining after payment).";
                      }
                      return `Allowed range: ${min}–${max} sessions.`;
                    })()}
                  </p>
                </label>

                <label className="mb-0 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                  <input
                    type="text"
                    value={tier.description ?? ""}
                    onChange={(e) => updateTier(index, "description", e.target.value)}
                    placeholder="What this package includes…"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal normal-case tracking-normal text-slate-800 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                  />
                </label>
              </>
            ) : (
              <>
                <div className="mb-3 grid grid-cols-2 gap-3">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Delivery (days)
                    <input
                      type="number"
                      min="1"
                      value={tier.deliveryDays ?? ""}
                      onChange={(e) => updateTier(index, "deliveryDays", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                    />
                  </label>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Revisions
                    <input
                      type="number"
                      min="0"
                      value={tier.revisions ?? ""}
                      onChange={(e) => updateTier(index, "revisions", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                    />
                  </label>
                </div>

                <div className="flex-1">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Features
                  </p>
                  <ul className="space-y-2">
                    {(tier.features || [""]).map((feature, fi) => (
                      <li key={`${tier.id}-f-${fi}`} className="flex gap-2">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updateFeature(index, fi, e.target.value)}
                          placeholder="e.g. Source files included"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                        />
                        <button
                          type="button"
                          onClick={() => removeFeature(index, fi)}
                          className="shrink-0 px-2 text-xs font-semibold text-slate-400 hover:text-red-600"
                          aria-label="Remove feature"
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => addFeature(index)}
                    className="mt-2 text-xs font-semibold text-[#0a66c2] hover:underline"
                  >
                    + Add feature
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {publishError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {publishError}
        </p>
      ) : null}

      {publishBlockedMessage ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {publishBlockedMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={saving}
          className="inline-flex h-10 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save as Draft"}
        </button>
        <button
          type="button"
          onClick={onPublish}
          disabled={saving || overLimit}
          title={publishBlockedMessage || undefined}
          className="inline-flex h-10 items-center justify-center rounded-full bg-[#0a66c2] px-5 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
        >
          {saving ? "Publishing…" : "Publish"}
        </button>
      </div>
    </div>
  );
}
