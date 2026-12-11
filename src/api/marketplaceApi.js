import API from "./api";
import { normalizeList } from "./apiUtils";
import { resolveMediaUrl } from "../utils/profileUtils";

const MAX_STOCK = 100;
const LOW_STOCK_RATIO = 0.1;

/** Normalize marketplace item DTOs from /api/marketplace/items*. */
export function mapMarketplaceItem(dto = {}) {
  const imagesRaw =
    dto.imageUrls ??
    dto.ImageUrls ??
    dto.images ??
    dto.Images ??
    dto.itemImages ??
    [];
  const imageList = Array.isArray(imagesRaw)
    ? imagesRaw
    : [imagesRaw].filter(Boolean);
  const images = imageList
    .map((img) => {
      if (typeof img === "string") return resolveMediaUrl(img);
      const url = img?.url ?? img?.Url ?? img?.imageUrl ?? img?.path;
      return resolveMediaUrl(url);
    })
    .filter(Boolean);

  const stock = Number(
    dto.currentQuantity ??
      dto.CurrentQuantity ??
      dto.stock ??
      dto.Stock ??
      dto.quantity ??
      0
  );
  const maxStock = Number(
    dto.initialQuantity ??
      dto.InitialQuantity ??
      dto.maxStock ??
      dto.MaxStock ??
      Math.max(stock, MAX_STOCK)
  );
  const status = String(
    dto.status ?? dto.Status ?? (dto.isActive === false ? "inactive" : "active")
  ).toLowerCase();
  const approvalStatus = String(
    dto.approvalStatus ?? dto.ApprovalStatus ?? status ?? "approved"
  ).toLowerCase();
  const isActive =
    dto.isActive ??
    dto.IsActive ??
    !["inactive", "rejected", "draft", "archived"].includes(status);

  const price = Number(dto.price ?? dto.Price ?? 0);
  const salePrice = Number(
    dto.salePrice ?? dto.SalePrice ?? dto.wholesalePrice ?? dto.WholesalePrice ?? 0
  );
  const isBestSeller = Boolean(
    dto.isBestSeller ?? dto.IsBestSeller ?? dto.bestSeller ?? dto.BestSeller
  );

  return {
    id: dto.id ?? dto.Id ?? dto.productId ?? dto.ProductId ?? dto.itemId,
    name: dto.name ?? dto.Name ?? dto.title ?? "Product",
    sku: dto.sku ?? dto.Sku ?? "",
    category:
      dto.categoryName ??
      dto.CategoryName ??
      dto.category ??
      dto.Category ??
      "General",
    categoryId: dto.categoryId ?? dto.CategoryId ?? null,
    shortDescription:
      dto.shortDescription ?? dto.ShortDescription ?? "",
    description: dto.description ?? dto.Description ?? "",
    tags: dto.tags ?? dto.Tags ?? "",
    searchKeywords: dto.searchKeywords ?? dto.SearchKeywords ?? "",
    isBestSeller,
    bestSellerSetAt:
      dto.bestSellerSetAt ?? dto.BestSellerSetAt ?? null,
    soldQuantity: Number(dto.soldQuantity ?? dto.SoldQuantity ?? 0) || 0,
    price,
    salePrice: salePrice > 0 && salePrice < price ? salePrice : null,
    wholesalePrice: Number(dto.wholesalePrice ?? dto.WholesalePrice ?? 0) || null,
    stock,
    maxStock: maxStock || MAX_STOCK,
    unitOfMeasure: dto.unitOfMeasure ?? dto.UnitOfMeasure ?? "unit",
    images,
    vendorName:
      dto.vendorName ??
      dto.VendorName ??
      dto.sellerName ??
      dto.ownerName ??
      dto.OwnerName ??
      "Vendor",
    vendorUserId:
      dto.vendorUserId ??
      dto.VendorUserId ??
      dto.vendorId ??
      dto.VendorId ??
      dto.ownerUserId ??
      dto.OwnerUserId ??
      dto.providerUserId ??
      dto.ProviderUserId ??
      null,
    status,
    approvalStatus,
    isActive: Boolean(isActive),
    createdAt:
      dto.createdAt ?? dto.CreatedAt ?? dto.created_at ?? new Date().toISOString(),
    updatedAt: dto.updatedAt ?? dto.UpdatedAt ?? null,
    lowStockThreshold: (() => {
      const raw =
        dto.lowStockThreshold ??
        dto.LowStockThreshold ??
        dto.stockThreshold ??
        dto.StockThreshold;
      const n = Number(raw);
      // Platform default for on-platform products is 10.
      if (Number.isFinite(n) && n > 0) return n;
      return 10;
    })(),
    history: normalizeList(dto.history ?? dto.History ?? dto.auditTrail),
  };
}

export function isLowStock(product) {
  const stock = Number(product?.stock ?? 0);
  const threshold = Number(product?.lowStockThreshold) || 10;
  return stock > 0 && stock <= threshold;
}

export function isOutOfStock(product) {
  return Number(product?.stock ?? 0) <= 0;
}

export function isPurchasable(product) {
  if (!product) return false;
  if (isOutOfStock(product)) return false;
  const status = String(product.status || "").toLowerCase();
  const approval = String(product.approvalStatus || "").toLowerCase();
  if (product.isActive === false) return false;
  if (["inactive", "draft", "rejected", "archived"].includes(status)) return false;
  if (approval === "rejected" || status === "rejected") return false;
  return true;
}

export function stockLabel(product) {
  if (isOutOfStock(product)) return "Out of Stock";
  if (isLowStock(product)) return "Low Stock";
  return "In Stock";
}

/** Map UI sort keys to backend browse sort values. */
export function toMarketplaceApiSort(sort) {
  switch (String(sort || "").toLowerCase()) {
    case "relevance":
    case "relevant":
    case "mostrelevant":
      return "relevant";
    case "bestsellers":
    case "best-sellers":
    case "best_sellers":
      return "bestsellers";
    case "price-asc":
    case "price_asc":
    case "pricelowhigh":
      return "price_asc";
    case "price-desc":
    case "price_desc":
    case "pricehighlow":
      return "price_desc";
    case "name":
      return "name";
    case "oldest":
      return "oldest";
    case "newest":
    default:
      return "newest";
  }
}

/** Public browse catalog (supports smart search + sort on the API). */
export async function fetchMarketplaceProducts(params = {}) {
  const apiParams = {
    ...params,
    search: params.search?.trim() || undefined,
    sort: params.sort ? toMarketplaceApiSort(params.sort) : undefined,
    page: params.page || 1,
    pageSize: params.pageSize || 200,
  };
  try {
    const response = await API.get("/marketplace/items", { params: apiParams });
    return normalizeList(
      response.data?.items ?? response.data?.Items ?? response.data
    ).map(mapMarketplaceItem);
  } catch {
    // Legacy path used by older builds
    try {
      const response = await API.get("/marketplace/products", { params: apiParams });
      return normalizeList(response.data).map(mapMarketplaceItem);
    } catch {
      return [];
    }
  }
}

export async function fetchMarketplaceItem(id) {
  const response = await API.get(`/marketplace/items/${encodeURIComponent(id)}`);
  return mapMarketplaceItem(response.data?.item ?? response.data);
}

export { MAX_STOCK };
