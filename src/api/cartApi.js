/**
 * Client-side cart — backend has no cart endpoints.
 * Checkout creates orders via POST /api/orders (one order per line).
 */
import { createOrder } from "./ordersApi";

const STORAGE_KEY = "upstart:cart:v1";

function readCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("upstart:cart-changed", { detail: items }));
  return items;
}

export function getCartItems() {
  return readCart();
}

export function getCartCount() {
  return readCart().reduce((sum, i) => sum + Number(i.qty || 0), 0);
}

export function clearCart() {
  return writeCart([]);
}

export function removeFromCart(productId) {
  const id = String(productId);
  return writeCart(readCart().filter((i) => String(i.productId) !== id));
}

export function setCartQuantity(productId, qty, maxStock = Infinity) {
  const id = String(productId);
  const nextQty = Math.max(0, Math.min(Number(qty) || 0, Number(maxStock) || Infinity));
  if (nextQty <= 0) return removeFromCart(id);
  const items = readCart();
  const idx = items.findIndex((i) => String(i.productId) === id);
  if (idx < 0) return items;
  items[idx] = { ...items[idx], qty: nextQty };
  return writeCart([...items]);
}

/**
 * Add product snapshot to cart. Rejects quantities above available stock (no silent over-order).
 */
export function addToCart(product, qty = 1) {
  if (!product?.id) throw new Error("Invalid product.");
  const stock = Number(product.stock ?? 0);
  if (stock <= 0) throw new Error("This product is out of stock.");
  if (product.isActive === false) throw new Error("This product is not available.");

  const items = readCart();
  const id = String(product.id);
  const existing = items.find((i) => String(i.productId) === id);
  const addQty = Math.floor(Number(qty));
  if (!Number.isFinite(addQty) || addQty < 1) {
    throw new Error("Quantity must be at least 1.");
  }
  if (addQty > stock) {
    throw new Error(
      `Cannot add ${addQty} — only ${stock} available in stock.`
    );
  }
  const alreadyInCart = Number(existing?.qty || 0);
  const nextQty = alreadyInCart + addQty;
  if (nextQty > stock) {
    throw new Error(
      `Cannot add ${addQty} more — you already have ${alreadyInCart} in cart. Only ${stock} available in stock.`
    );
  }

  const vendorUserId =
    product.vendorUserId ||
    product.vendorId ||
    product.VendorId ||
    product.providerUserId ||
    null;

  const line = {
    productId: product.id,
    name: product.name,
    price: Number(product.salePrice || product.price || 0),
    image: product.images?.[0] || null,
    vendorName: product.vendorName || "Vendor",
    vendorUserId,
    stock,
    qty: nextQty,
  };

  if (existing) {
    return writeCart(items.map((i) => (String(i.productId) === id ? line : i)));
  }
  return writeCart([...items, line]);
}

/** Fixed marketplace product tax (must match backend MarketplaceTax.ProductTaxRate). */
export const PRODUCT_TAX_RATE = 0.15;

/** Fixed platform fee per marketplace product order (must match backend). */
export const PLATFORM_FEE_AMOUNT = 200;

export function cartSubtotal(items = readCart()) {
  return items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0), 0);
}

export function cartTaxAmount(items = readCart()) {
  const sub = cartSubtotal(items);
  return Math.round(sub * PRODUCT_TAX_RATE * 100) / 100;
}

/** Platform fee is charged once per product order (one order per cart line). */
export function cartPlatformFee(items = readCart()) {
  const count = Array.isArray(items) ? items.length : 0;
  return Math.round(count * PLATFORM_FEE_AMOUNT * 100) / 100;
}

export function cartPayableTotal(items = readCart()) {
  const sub = cartSubtotal(items);
  return Math.round((sub + cartTaxAmount(items) + cartPlatformFee(items)) * 100) / 100;
}

/**
 * Checkout: create one order per cart line, then clear cart on full success.
 * @param {{ shippingAddress: string, notes?: string, paymentMethod?: string }} options
 *   paymentMethod: cod | ibft | stripe
 */
export async function checkoutCart({ shippingAddress, notes, paymentMethod = "ibft" } = {}) {
  const items = readCart();
  if (!items.length) throw new Error("Your cart is empty.");
  if (!String(shippingAddress || "").trim()) {
    throw new Error("Shipping address is required.");
  }

  const method = String(paymentMethod || "ibft").trim().toLowerCase();
  const created = [];
  const errors = [];

  for (const line of items) {
    try {
      const order = await createOrder({
        productId: Number(line.productId) || line.productId,
        listingId: Number(line.productId) || 0,
        listingTitle: line.name,
        listingDescription: line.name,
        unitPrice: Number(line.price) || 0,
        quantity: Number(line.qty) || 1,
        paymentMethod: method,
        orderType: "marketplace",
        shippingAddress: shippingAddress.trim(),
        notes: notes?.trim() || null,
        // Prefer cart snapshot; backend also resolves vendor from productId when omitted.
        providerUserId: line.vendorUserId || line.vendorId || undefined,
        providerRole: "vendor",
      });
      created.push(order);
    } catch (err) {
      errors.push({
        productId: line.productId,
        name: line.name,
        message: err?.message || "Failed to create order.",
      });
    }
  }

  if (created.length && !errors.length) {
    clearCart();
  } else if (created.length && errors.length) {
    // Remove successfully ordered lines only
    const failedIds = new Set(errors.map((e) => String(e.productId)));
    writeCart(items.filter((i) => failedIds.has(String(i.productId))));
  }

  return { created, errors };
}
