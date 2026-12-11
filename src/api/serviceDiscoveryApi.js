import API from "./api";
import { getApiErrorMessage } from "./authApi";
import { normalizeList } from "./apiUtils";

const MAX_COMPARE = 3;

function mapPackage(dto = {}) {
  const specsRaw = dto.specs ?? dto.Specs ?? {};
  const specs =
    specsRaw && typeof specsRaw === "object" && !Array.isArray(specsRaw)
      ? Object.fromEntries(
          Object.entries(specsRaw).map(([k, v]) => [String(k), v == null ? "" : String(v)])
        )
      : {};

  return {
    packageKey: String(dto.packageKey ?? dto.PackageKey ?? ""),
    serviceType: String(dto.serviceType ?? dto.ServiceType ?? ""),
    providerUserId: String(dto.providerUserId ?? dto.ProviderUserId ?? ""),
    providerName: dto.providerName ?? dto.ProviderName ?? "Provider",
    providerImageUrl: dto.providerImageUrl ?? dto.ProviderImageUrl ?? null,
    packageName: dto.packageName ?? dto.PackageName ?? "Package",
    shortDescription: dto.shortDescription ?? dto.ShortDescription ?? "",
    price: Number(dto.price ?? dto.Price ?? 0),
    currency: dto.currency ?? dto.Currency ?? "PKR",
    priceUnit: dto.priceUnit ?? dto.PriceUnit ?? null,
    category: dto.category ?? dto.Category ?? null,
    highlights: normalizeList(dto.highlights ?? dto.Highlights),
    specs,
    averageRating: dto.averageRating ?? dto.AverageRating ?? null,
    reviewCount: dto.reviewCount ?? dto.ReviewCount ?? null,
  };
}

function mapAttribute(dto = {}) {
  return {
    key: String(dto.key ?? dto.Key ?? ""),
    label: String(dto.label ?? dto.Label ?? ""),
    status: String(dto.status ?? dto.Status ?? "Value"),
    displayValue: String(dto.displayValue ?? dto.DisplayValue ?? ""),
    isPrice: Boolean(dto.isPrice ?? dto.IsPrice),
    isLowestPrice: Boolean(dto.isLowestPrice ?? dto.IsLowestPrice),
  };
}

function mapComparedPackage(dto = {}) {
  return {
    package: mapPackage(dto.package ?? dto.Package ?? dto),
    attributes: normalizeList(dto.attributes ?? dto.Attributes).map(mapAttribute),
  };
}

function mapDiscoveryResult(data = {}) {
  return {
    serviceType: data.serviceType ?? data.ServiceType ?? null,
    total: Number(data.total ?? data.Total ?? 0),
    items: normalizeList(data.items ?? data.Items).map(mapPackage),
    categories: normalizeList(data.categories ?? data.Categories),
    channels: normalizeList(data.channels ?? data.Channels),
    coverageAreas: normalizeList(data.coverageAreas ?? data.CoverageAreas),
    noResultsMessage:
      data.noResultsMessage ?? data.NoResultsMessage ?? null,
  };
}

function mapCompareResult(data = {}) {
  return {
    serviceType: data.serviceType ?? data.ServiceType ?? "",
    packages: normalizeList(data.packages ?? data.Packages).map(mapComparedPackage),
    attributeLabels: normalizeList(data.attributeLabels ?? data.AttributeLabels),
    lowestPricePackageKey:
      data.lowestPricePackageKey ?? data.LowestPricePackageKey ?? null,
    summary: data.summary ?? data.Summary ?? "",
  };
}

function mapCourierRate(dto = {}) {
  return {
    providerId: String(dto.providerId ?? dto.ProviderId ?? ""),
    name: dto.name ?? dto.Name ?? "Courier",
    rate: Number(dto.rate ?? dto.Rate ?? 0),
    deliveryDays: Number(dto.deliveryDays ?? dto.DeliveryDays ?? 0),
    sameDay: Boolean(dto.sameDay ?? dto.SameDay),
    vehicleType: dto.vehicleType ?? dto.VehicleType ?? null,
    averageRating: Number(dto.averageRating ?? dto.AverageRating ?? 0),
    reviewCount: Number(dto.reviewCount ?? dto.ReviewCount ?? 0),
    coverageMatch: Boolean(dto.coverageMatch ?? dto.CoverageMatch),
    rankScore: Number(dto.rankScore ?? dto.RankScore ?? 0),
    city: dto.city ?? dto.City ?? null,
    profileImageUrl: dto.profileImageUrl ?? dto.ProfileImageUrl ?? null,
  };
}

/** Discover Marketing / Courier packages (products & mentors excluded). */
export async function discoverServicePackages(params = {}) {
  try {
    const response = await API.get("/services/discover", {
      params: {
        serviceType: params.serviceType || undefined,
        search: params.search || undefined,
        minPrice: params.minPrice ?? undefined,
        maxPrice: params.maxPrice ?? undefined,
        category: params.category || undefined,
        channel: params.channel || undefined,
        deliveryType: params.deliveryType || undefined,
        coverage: params.coverage || undefined,
        maxDeliveryDays: params.maxDeliveryDays ?? undefined,
        sameDayOnly: params.sameDayOnly ?? undefined,
        take: params.take ?? 60,
        skip: params.skip ?? 0,
      },
    });
    return mapDiscoveryResult(response.data ?? {});
  } catch (err) {
    const error = new Error(
      getApiErrorMessage(err, "Unable to load service packages.")
    );
    error.cause = err;
    error.status = err?.response?.status;
    throw error;
  }
}

/** Compare 1–3 packages of the same category (Marketing or Courier). */
export async function compareServicePackages({ serviceType, packageKeys }) {
  const keys = (Array.isArray(packageKeys) ? packageKeys : [])
    .map((k) => String(k || "").trim())
    .filter(Boolean);
  if (keys.length === 0) {
    throw new Error("Select at least one package to compare.");
  }
  if (keys.length > MAX_COMPARE) {
    throw new Error(`You can compare at most ${MAX_COMPARE} packages at a time.`);
  }

  try {
    const response = await API.post("/services/compare", {
      serviceType,
      packageKeys: keys,
    });
    return mapCompareResult(response.data ?? {});
  } catch (err) {
    const error = new Error(
      getApiErrorMessage(err, "Unable to compare packages.")
    );
    error.cause = err;
    error.status = err?.response?.status;
    throw error;
  }
}

/** Live courier rate comparison by route / weight. */
export async function compareCourierRates({
  fromCity,
  toCity,
  weightKg,
  sameDay = false,
}) {
  if (!String(fromCity || "").trim() || !String(toCity || "").trim()) {
    throw new Error("From city and to city are required.");
  }
  try {
    const response = await API.get("/couriers/compare", {
      params: {
        fromCity: String(fromCity).trim(),
        toCity: String(toCity).trim(),
        weightKg: weightKg != null && weightKg !== "" ? Number(weightKg) : undefined,
        sameDay: Boolean(sameDay),
      },
    });
    const data = response.data ?? {};
    return {
      count: Number(data.count ?? 0),
      message: data.message ?? null,
      items: normalizeList(data.items ?? data).map(mapCourierRate),
    };
  } catch (err) {
    const error = new Error(
      getApiErrorMessage(err, "Unable to compare courier rates.")
    );
    error.cause = err;
    error.status = err?.response?.status;
    throw error;
  }
}

export const SERVICE_COMPARE_MAX = MAX_COMPARE;
