import React, { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import ConfirmDialog from "../../../src/components/ui/ConfirmDialog";
import AppIcon from "../../../src/components/ui/AppIcon";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import {
  cartPayableTotal,
  cartPlatformFee,
  cartSubtotal,
  cartTaxAmount,
  clearCart,
  getCartItems,
  PLATFORM_FEE_AMOUNT,
  PRODUCT_TAX_RATE,
  removeFromCart,
  setCartQuantity,
} from "../../../src/api/cartApi";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=200&q=60";

/** Shared column track so header + rows stay aligned. */
const CART_COLS =
  "grid-cols-[2.5rem_minmax(0,1fr)] md:grid-cols-[2.5rem_minmax(12rem,1fr)_8.5rem_7rem_7.5rem]";

const money = (n) => `PKR ${Number(n || 0).toLocaleString("en-PK")}`;

function digitsOnly(raw) {
  return String(raw ?? "").replace(/[^\d]/g, "");
}

function CartQtyControl({ item, onCommit }) {
  const [draft, setDraft] = useState(String(item.qty));

  useEffect(() => {
    setDraft(String(item.qty));
  }, [item.qty, item.productId]);

  const stock = Math.max(0, Number(item.stock) || 0);

  const commit = (raw) => {
    const cleaned = digitsOnly(raw);
    if (cleaned === "") {
      setDraft(String(item.qty));
      return;
    }
    const n = parseInt(cleaned, 10);
    if (!Number.isFinite(n) || n < 1) {
      setDraft(String(Math.max(1, item.qty)));
      return;
    }
    if (stock > 0 && n > stock) {
      setDraft(String(stock));
    }
    onCommit(item, n);
  };

  return (
    <div className="inline-flex h-9 items-stretch overflow-hidden rounded-md border border-slate-300 bg-white">
      <button
        type="button"
        onClick={() => onCommit(item, Math.max(1, Number(item.qty) - 1))}
        disabled={item.qty <= 1}
        className="w-8 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft}
        onChange={(e) => setDraft(digitsOnly(e.target.value))}
        onBlur={() => commit(draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        aria-label={`Quantity for ${item.name}`}
        className="w-12 border-x border-slate-200 bg-white text-center text-sm font-semibold tabular-nums text-slate-900 outline-none focus:bg-slate-50"
      />
      <button
        type="button"
        onClick={() => onCommit(item, Number(item.qty) + 1)}
        disabled={stock > 0 && item.qty >= stock}
        className="w-8 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}

export default function CartView({ navigateToView }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => getCartItems());
  const [clearOpen, setClearOpen] = useState(false);

  useEffect(() => {
    const sync = () => setItems(getCartItems());
    window.addEventListener("upstart:cart-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("upstart:cart-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const changeQty = (item, next) => {
    const qty = Math.floor(Number(next) || 0);
    const stock = Math.max(0, Number(item.stock) || 0);
    if (qty > stock) {
      const msg = `Only ${stock} available in stock. You entered ${qty}.`;
      window.alert(msg);
      showToast(msg, { tone: "warning" });
      setCartQuantity(item.productId, stock, stock);
      return;
    }
    setCartQuantity(item.productId, Math.max(1, qty), stock);
  };

  const removeItem = (item) => {
    removeFromCart(item.productId);
    showToast({
      title: "Item removed",
      description: `${item.name} was removed from your cart.`,
      tone: "success",
    });
  };

  const confirmClear = () => {
    clearCart();
    setClearOpen(false);
    showToast({
      title: "Cart cleared",
      description: "All items have been removed from your cart.",
      tone: "success",
    });
  };

  const subtotal = cartSubtotal(items);
  const tax = cartTaxAmount(items);
  const fee = cartPlatformFee(items);
  const payable = cartPayableTotal(items);
  const totalUnits = items.reduce((s, i) => s + Number(i.qty || 0), 0);
  const taxPct = Math.round(PRODUCT_TAX_RATE * 100);

  return (
    <>
      <PageHeader
        title="Your Cart"
        icon="shopping-cart"
        subtitle=""
      />

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <AppIcon name="shopping-cart" size="lg" />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">Your cart is empty</p>
          <p className="mt-1 text-sm text-slate-500">
            Browse the marketplace to add products.
          </p>
          <button
            type="button"
            onClick={() => navigateToView?.(VIEW_KEYS.MARKETPLACE)}
            className="mt-6 rounded-full bg-[#0a66c2] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#004182]"
          >
            Browse marketplace
          </button>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div
              className={`hidden ${CART_COLS} items-center gap-x-4 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 md:grid`}
            >
              <span aria-hidden="true" />
              <span>Product</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Price</span>
              <span className="text-right">Total</span>
            </div>

            <ul className="divide-y divide-slate-100">
              {items.map((item) => {
                const lineTotal = Number(item.price || 0) * Number(item.qty || 0);
                return (
                  <li key={item.productId} className={`grid ${CART_COLS} items-center gap-x-4 gap-y-3 px-4 py-4`}>
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      aria-label={`Remove ${item.name}`}
                      title="Remove"
                      className="inline-flex h-8 w-8 items-center justify-center justify-self-center rounded-full text-xl font-bold leading-none text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      ×
                    </button>

                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.image || FALLBACK_IMAGE}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover sm:h-20 sm:w-20"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
                          Sold by {item.vendorName || "Vendor"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {item.stock} available
                        </p>
                      </div>
                    </div>

                    <div className="col-span-2 flex items-center justify-between md:col-span-1 md:justify-center">
                      <span className="text-xs font-medium text-slate-400 md:hidden">Qty</span>
                      <CartQtyControl item={item} onCommit={changeQty} />
                    </div>

                    <div className="hidden text-right md:block">
                      <p className="text-sm tabular-nums text-slate-700">{money(item.price)}</p>
                    </div>

                    <div className="col-span-2 flex items-center justify-between border-t border-slate-100 pt-3 md:col-span-1 md:border-0 md:pt-0 md:text-right">
                      <div className="md:hidden">
                        <p className="text-xs text-slate-400">{money(item.price)} each</p>
                      </div>
                      <p className="text-sm font-bold tabular-nums text-slate-900 sm:text-base">
                        {money(lineTotal)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className="order-first rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:order-none xl:sticky xl:top-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900">Order summary</h3>
              <button
                type="button"
                onClick={() => setClearOpen(true)}
                className="text-xs font-medium text-slate-400 hover:text-red-600"
              >
                Clear all
              </button>
            </div>

            <dl className="mt-5 space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-600">
                  Subtotal
                  <span className="mt-0.5 block text-xs text-slate-400">
                    {totalUnits} {totalUnits === 1 ? "item" : "items"}
                  </span>
                </dt>
                <dd className="shrink-0 tabular-nums font-medium text-slate-900">
                  {money(subtotal)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-600">Tax ({taxPct}%)</dt>
                <dd className="shrink-0 tabular-nums font-medium text-slate-900">{money(tax)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-600">
                  Platform fee
                  <span className="mt-0.5 block text-xs text-slate-400">
                    {money(PLATFORM_FEE_AMOUNT)} × {items.length}{" "}
                    {items.length === 1 ? "order" : "orders"}
                  </span>
                </dt>
                <dd className="shrink-0 tabular-nums font-medium text-slate-900">{money(fee)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <dt className="font-semibold text-slate-900">Estimated total</dt>
                <dd className="shrink-0 text-base font-bold tabular-nums text-slate-900">
                  {money(payable)}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Final total is confirmed at checkout. Pay by cash on delivery, bank transfer, or
              card.
            </p>

            <button
              type="button"
              onClick={() => navigateToView?.(VIEW_KEYS.CHECKOUT)}
              className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0a66c2] text-sm font-semibold text-white hover:bg-[#004182]"
            >
              Proceed to checkout
              <AppIcon name="chevron-right" size="sm" />
            </button>
            <button
              type="button"
              onClick={() => navigateToView?.(VIEW_KEYS.MARKETPLACE)}
              className="mt-3 flex w-full items-center justify-center gap-1 text-sm font-medium text-[#0a66c2] hover:underline"
            >
              <AppIcon name="chevron-left" size="sm" />
              Continue shopping
            </button>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={clearOpen}
        title="Clear cart?"
        message="All items will be removed from your cart."
        confirmLabel="Clear cart"
        tone="danger"
        onConfirm={confirmClear}
        onCancel={() => setClearOpen(false)}
      />
    </>
  );
}
