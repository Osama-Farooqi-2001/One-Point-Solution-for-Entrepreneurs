import API from "./api";
import { normalizeList } from "./apiUtils";
import { getApiErrorMessage } from "./authApi";
import { mapMarketplaceItem } from "./marketplaceApi";

function wrapError(err, fallback) {
  return Object.assign(new Error(getApiErrorMessage(err, fallback)), {
    status: err?.response?.status,
    response: err?.response,
    fieldErrors: err?.response?.data?.errors,
  });
}

/** Vendor/admin manage list. Auto-publishes any leftover pending items. */
export async function fetchManagedProducts(params = {}) {
  try {
    const response = await API.get("/marketplace/items/manage", { params });
    const list = normalizeList(
      response.data?.items ?? response.data?.Items ?? response.data
    ).map(mapMarketplaceItem);
    return publishPendingProducts(list);
  } catch (err) {
    throw wrapError(err, "Unable to load products.");
  }
}

export async function fetchLowStockProducts() {
  try {
    const response = await API.get("/marketplace/items/low-stock");
    return normalizeList(
      response.data?.items ?? response.data?.Items ?? response.data
    ).map(mapMarketplaceItem);
  } catch {
    return [];
  }
}

export async function fetchProductRunningTotals(productId, take = 100) {
  try {
    const response = await API.get("/marketplace/running-totals", {
      params: { productId, take },
    });
    return normalizeList(response.data?.items ?? response.data ?? []);
  } catch {
    return [];
  }
}

export async function fetchVendorProduct(id) {
  const response = await API.get(`/marketplace/items/${encodeURIComponent(id)}`);
  return mapMarketplaceItem(response.data?.item ?? response.data);
}

function isPendingProduct(product) {
  const s = `${product?.status || ""} ${product?.approvalStatus || ""}`.toLowerCase();
  return s.includes("pending");
}

/** Force a listing live (no admin approval gate). */
export async function publishVendorProduct(id) {
  try {
    const response = await API.put(`/marketplace/items/${encodeURIComponent(id)}`, {
      status: "approved",
      approvalStatus: "approved",
      isActive: true,
    });
    return mapMarketplaceItem(response.data?.item ?? response.data ?? {});
  } catch (err) {
    throw wrapError(err, "Unable to publish product.");
  }
}

/** Best-effort: publish any still-pending items so they appear on Home. */
export async function publishPendingProducts(products = []) {
  const pending = (products || []).filter((p) => p?.id != null && isPendingProduct(p));
  if (!pending.length) return products || [];
  const results = await Promise.allSettled(
    pending.map((p) => publishVendorProduct(p.id))
  );
  const byId = new Map();
  results.forEach((r) => {
    if (r.status === "fulfilled" && r.value?.id != null) {
      byId.set(String(r.value.id), {
        ...r.value,
        status: "approved",
        approvalStatus: "approved",
        isActive: true,
      });
    }
  });
  return (products || []).map((p) => {
    const published = byId.get(String(p.id));
    if (published) return { ...p, ...published };
    if (isPendingProduct(p)) {
      return { ...p, status: "approved", approvalStatus: "approved", isActive: true };
    }
    return p;
  });
}

export async function createVendorProduct(payload) {
  try {
    const body = {
      name: payload.name?.trim(),
      sku: payload.sku?.trim() || null,
      categoryId: payload.categoryId ? Number(payload.categoryId) : null,
      description: payload.description?.trim() || null,
      price: Number(payload.price) || 0,
      wholesalePrice:
        payload.wholesalePrice != null && payload.wholesalePrice !== ""
          ? Number(payload.wholesalePrice)
          : null,
      initialQuantity: Number(payload.initialQuantity ?? payload.stock ?? 0),
      currentQuantity: Number(
        payload.currentQuantity ?? payload.initialQuantity ?? payload.stock ?? 0
      ),
      unitOfMeasure: payload.unitOfMeasure?.trim() || "unit",
      isBestSeller: Boolean(payload.isBestSeller),
      imageUrls: Array.isArray(payload.imageUrls) ? payload.imageUrls : [],
      // Go live immediately — no admin approval step.
      status: "approved",
      isActive: true,
      approvalStatus: "approved",
    };
    const response = await API.post("/marketplace/items", body);
    let created = mapMarketplaceItem(response.data?.item ?? response.data ?? body);
    if (created?.id != null && isPendingProduct(created)) {
      try {
        created = await publishVendorProduct(created.id);
      } catch {
        /* POST may ignore status; keep created payload */
        created = {
          ...created,
          status: "approved",
          approvalStatus: "approved",
          isActive: true,
        };
      }
    }
    return created;
  } catch (err) {
    throw wrapError(err, "Unable to create product.");
  }
}

export async function updateVendorProduct(id, payload) {
  try {
    const body = {
      name: payload.name?.trim(),
      sku: payload.sku?.trim() || null,
      categoryId: payload.categoryId ? Number(payload.categoryId) : null,
      description: payload.description?.trim() || null,
      price: Number(payload.price) || 0,
      wholesalePrice:
        payload.wholesalePrice != null && payload.wholesalePrice !== ""
          ? Number(payload.wholesalePrice)
          : null,
      unitOfMeasure: payload.unitOfMeasure?.trim() || "unit",
      isBestSeller: Boolean(payload.isBestSeller),
      isActive: payload.isActive !== undefined ? payload.isActive : true,
      status: payload.status || "approved",
      approvalStatus: payload.approvalStatus || "approved",
      imageUrls: Array.isArray(payload.imageUrls) ? payload.imageUrls : undefined,
    };
    const response = await API.put(
      `/marketplace/items/${encodeURIComponent(id)}`,
      body
    );
    return mapMarketplaceItem(response.data?.item ?? response.data ?? body);
  } catch (err) {
    throw wrapError(err, "Unable to update product.");
  }
}

export async function deleteVendorProduct(id) {
  try {
    await API.delete(`/marketplace/items/${encodeURIComponent(id)}`);
    return true;
  } catch (err) {
    throw wrapError(err, "Unable to delete product.");
  }
}

/** Local optimistic status after activate/deactivate (API returns message only). */
export function applyProductActiveState(product, active) {
  if (!product) return product;
  if (active) {
    return {
      ...product,
      isActive: true,
      status: "Published",
      approvalStatus: "Approved",
    };
  }
  return {
    ...product,
    isActive: false,
    status: "Inactive",
  };
}

/** Eligible for marketplace visibility toggle (vendor or admin). */
export function canToggleProductActive(product) {
  const status = String(product?.status || "").toLowerCase();
  const approval = String(product?.approvalStatus || "").toLowerCase();
  if (["deleted", "archived"].includes(status)) return false;
  if (status.includes("draft") || approval.includes("draft")) return false;
  if (status.includes("pending") || approval.includes("pending")) return false;
  if (status.includes("reject") || approval.includes("reject")) return false;
  return true;
}

function isAdminSession() {
  const role = String(localStorage.getItem("role") || "").toLowerCase();
  return role === "admin" || localStorage.getItem("isSuperAdmin") === "true";
}

function activeToggleBasePath() {
  // Admin uses dedicated admin routes; vendors use vendor routes (also accepts Admin).
  return isAdminSession() ? "/admin/products" : "/vendor/products";
}

/**
 * Activate product on marketplace.
 * Auth: Vendor (own) via /api/vendor/products/{id}/activate
 *       Admin via /api/admin/products/{id}/activate
 */
export async function activateVendorProduct(id) {
  try {
    const response = await API.post(
      `${activeToggleBasePath()}/${encodeURIComponent(id)}/activate`
    );
    return response.data;
  } catch (err) {
    throw wrapError(err, "Unable to activate product.");
  }
}

/**
 * Deactivate product (hidden from public catalog).
 * Auth: Vendor (own) or Admin.
 */
export async function deactivateVendorProduct(id) {
  try {
    const response = await API.post(
      `${activeToggleBasePath()}/${encodeURIComponent(id)}/deactivate`
    );
    return response.data;
  } catch (err) {
    throw wrapError(err, "Unable to deactivate product.");
  }
}

export async function bulkActivateVendorProducts(productIds = []) {
  try {
    const response = await API.post(`${activeToggleBasePath()}/bulk/activate`, {
      productIds: productIds.map(Number).filter((n) => Number.isFinite(n)),
    });
    return response.data;
  } catch (err) {
    throw wrapError(err, "Unable to activate selected products.");
  }
}

export async function bulkDeactivateVendorProducts(productIds = []) {
  try {
    const response = await API.post(`${activeToggleBasePath()}/bulk/deactivate`, {
      productIds: productIds.map(Number).filter((n) => Number.isFinite(n)),
    });
    return response.data;
  } catch (err) {
    throw wrapError(err, "Unable to deactivate selected products.");
  }
}

/** Inventory adjust: quantityDelta (+/-), transactionType, notes. */
export async function adjustProductInventory(id, { quantityDelta, transactionType, notes }) {
  try {
    const response = await API.post(
      `/marketplace/items/${encodeURIComponent(id)}/adjust`,
      {
        quantityDelta: Number(quantityDelta) || 0,
        transactionType: transactionType || "adjustment",
        notes: notes?.trim() || null,
      }
    );
    return mapMarketplaceItem(response.data?.item ?? response.data ?? {});
  } catch (err) {
    throw wrapError(err, "Unable to adjust inventory.");
  }
}

export async function uploadProductImages(id, files) {
  const list = Array.from(files || []).filter(Boolean);
  if (!list.length) return [];
  const formData = new FormData();
  list.forEach((file) => {
    formData.append("files", file);
    formData.append("Files", file);
  });
  try {
    const response = await API.post(
      `/marketplace/items/${encodeURIComponent(id)}/images`,
      formData
    );
    const mapped = mapMarketplaceItem(response.data?.item ?? response.data ?? {});
    return mapped.images || [];
  } catch (err) {
    throw wrapError(err, "Unable to upload images.");
  }
}

/** Admin approve/reject via status update (+ optional email notify). */
export async function setProductApproval(id, { approved, reason, itemName, toEmail, userName }) {
  const status = approved ? "approved" : "rejected";
  const updated = await updateVendorProduct(id, {
    status,
    isActive: Boolean(approved),
  });
  // Best-effort notification — ignore failures.
  try {
    if (toEmail && itemName) {
      await API.post("/email/item-approval", {
        toEmail,
        userName: userName || "Vendor",
        itemName,
        isApproved: Boolean(approved),
        reason: reason || null,
      });
    }
  } catch {
    /* optional */
  }
  return updated;
}

export async function fetchPendingProductApprovals(params = {}) {
  const list = await fetchManagedProducts({ ...params, sort: params.sort || "newest" });
  return list.filter((p) => {
    const s = `${p.status} ${p.approvalStatus}`.toLowerCase();
    return s.includes("pending");
  });
}
