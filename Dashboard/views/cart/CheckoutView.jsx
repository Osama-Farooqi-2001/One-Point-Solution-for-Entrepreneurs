import React, { useEffect, useMemo, useRef, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import AppIcon from "../../../src/components/ui/AppIcon";
import { BankTransferCheckoutAttach } from "../../components/orders/BankTransferProofPanel";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import {
  cartPayableTotal,
  cartPlatformFee,
  cartSubtotal,
  cartTaxAmount,
  checkoutCart,
  getCartItems,
  PLATFORM_FEE_AMOUNT,
  PRODUCT_TAX_RATE,
} from "../../../src/api/cartApi";
import {
  queueStripeCheckoutOrders,
  redirectToStripeCheckout,
  uploadPaymentProof,
} from "../../../src/api/ordersApi";

const money = (n) => `PKR ${Number(n || 0).toLocaleString("en-PK")}`;

export const PAYMENT_METHODS = [
  {
    value: "cod",
    label: "Cash on Delivery",
    icon: "truck",
    hint: "Pay the courier in cash when your order arrives. No online payment needed.",
  },
  {
    value: "ibft",
    label: "Bank Transfer",
    icon: "upload",
    hint: "Transfer to the vendor’s account, then upload a PNG, JPG, WEBP, or PDF receipt on the order for verification.",
  },
  {
    value: "stripe",
    label: "Card (Debit / Credit)",
    icon: "credit-card",
    hint: "You’ll complete payment on Stripe’s secure checkout page.",
  },
];

function PaymentMethodPicker({ value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = useMemo(
    () => PAYMENT_METHODS.find((m) => m.value === value) ?? PAYMENT_METHODS[0],
    [value]
  );

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <p className="mb-1.5 text-sm font-medium text-slate-900">
        Payment method <span className="text-red-500">*</span>
      </p>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center gap-3 rounded-xl border bg-white px-3.5 py-3 text-left shadow-sm outline-none transition hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-[#0a66c2]/30 disabled:opacity-50 ${
          open ? "border-[#0a66c2]" : "border-slate-300"
        }`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f1fb] text-[#0a66c2]">
          <AppIcon name={selected.icon} size="sm" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-slate-900">{selected.label}</span>
          {selected.hint ? (
            <span className="mt-0.5 block text-xs text-slate-500 line-clamp-1">
              {selected.hint}
            </span>
          ) : null}
        </span>
        <AppIcon
          name="chevron-down"
          size="sm"
          className={`shrink-0 text-slate-400 transition ${open ? "rotate-180 text-[#0a66c2]" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Payment method"
          className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl"
        >
          {PAYMENT_METHODS.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange?.(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left outline-none transition ${
                  active ? "bg-[#e8f1fb]" : "hover:bg-slate-50"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    active ? "bg-[#0a66c2] text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <AppIcon name={opt.icon} size="sm" />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-sm font-semibold ${
                      active ? "text-[#0a66c2]" : "text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </span>
                  {opt.hint ? (
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                      {opt.hint}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default function CheckoutView({ navigateToView }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => getCartItems());
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("ibft");
  const bankAttachRef = useRef(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [failures, setFailures] = useState([]);

  const subtotal = cartSubtotal(items);
  const taxAmount = cartTaxAmount(items);
  const platformFee = cartPlatformFee(items);
  const payableTotal = cartPayableTotal(items);
  const taxPercentLabel = `${Math.round(PRODUCT_TAX_RATE * 100)}%`;

  const successToast = (createdCount) => {
    if (paymentMethod === "cod") {
      return createdCount === 1
        ? "Order placed. Pay cash on delivery."
        : `${createdCount} orders placed. Pay cash on delivery for each.`;
    }
    if (paymentMethod === "stripe") {
      return createdCount === 1
        ? "Order placed. Opening Stripe…"
        : `${createdCount} orders placed. Opening Stripe for the first payment…`;
    }
    return createdCount === 1
      ? "Order placed. Upload your bank transfer receipt to continue."
      : `${createdCount} orders placed. Upload a bank transfer receipt for each order.`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFailures([]);
    if (!shippingAddress.trim()) {
      setError("Shipping address is required.");
      return;
    }
    if (!PAYMENT_METHODS.some((m) => m.value === paymentMethod)) {
      setError("Select a payment method.");
      return;
    }
    if (paymentMethod === "ibft") {
      const ok = bankAttachRef.current?.validate?.() ?? false;
      if (!ok) {
        setError("Please attach your bank transfer receipt.");
        return;
      }
    }
    setSubmitting(true);
    try {
      const { created, errors } = await checkoutCart({
        shippingAddress,
        notes,
        paymentMethod,
      });
      setItems(getCartItems());

      if (created.length && !errors.length) {
        if (paymentMethod === "ibft") {
          const pending = bankAttachRef.current?.getPayload?.();
          if (pending?.file) {
            for (const order of created) {
              if (order?.id == null) continue;
              try {
                await uploadPaymentProof(order.id, pending.file, {
                  transactionReference: pending.transactionReference,
                });
              } catch (uploadErr) {
                showToast(
                  uploadErr?.message ||
                    "Order placed, but proof upload failed. Upload it from the order page.",
                  { tone: "warning" }
                );
              }
            }
            bankAttachRef.current?.clear?.();
          }
        }

        // Marketplace card pay: open Stripe Checkout immediately (hosted gateway).
        if (paymentMethod === "stripe") {
          const payableIds = created
            .map((o) => o?.id)
            .filter((id) => id != null && String(id).trim() !== "");
          if (!payableIds.length) {
            setError("Orders were created but no order id was returned for Stripe.");
            showToast("Unable to start Stripe checkout.", { tone: "error" });
            return;
          }

          showToast(successToast(created.length));
          queueStripeCheckoutOrders(payableIds.slice(1));
          try {
            await redirectToStripeCheckout(payableIds[0]);
            return;
          } catch (stripeErr) {
            queueStripeCheckoutOrders([]);
            setError(
              stripeErr?.message ||
                "Stripe checkout could not be started. Open the order to retry card payment."
            );
            showToast(
              stripeErr?.message ||
                "Stripe checkout is unavailable right now. Open the order to retry.",
              { tone: "error" }
            );
            navigateToView?.(VIEW_KEYS.ORDER_DETAILS, { orderId: payableIds[0] });
            return;
          }
        }

        showToast(successToast(created.length));

        if (created.length === 1 && created[0]?.id != null) {
          navigateToView?.(VIEW_KEYS.ORDER_DETAILS, { orderId: created[0].id });
        } else {
          navigateToView?.(VIEW_KEYS.ORDERS);
        }
        return;
      }

      if (created.length && errors.length) {
        setFailures(errors);
        showToast(
          `${created.length} order(s) placed, ${errors.length} failed. Failed items remain in your cart.`,
          { tone: "warning" }
        );

        // Still open Stripe for successfully created card orders.
        if (paymentMethod === "stripe") {
          const payableIds = created
            .map((o) => o?.id)
            .filter((id) => id != null && String(id).trim() !== "");
          if (payableIds.length) {
            queueStripeCheckoutOrders(payableIds.slice(1));
            try {
              await redirectToStripeCheckout(payableIds[0]);
              return;
            } catch (stripeErr) {
              queueStripeCheckoutOrders([]);
              showToast(
                stripeErr?.message || "Open each created order to complete card payment.",
                { tone: "warning" }
              );
            }
          }
        }
        return;
      }

      setFailures(errors);
      {
        const stockMsg =
          errors[0]?.message || "Unable to place order.";
        if (/stock|available|quantity/i.test(stockMsg)) {
          window.alert(stockMsg);
        }
        showToast(stockMsg, { tone: "error" });
      }
    } catch (err) {
      const msg = err?.message || "Unable to place order.";
      setError(msg);
      if (/stock|available|quantity/i.test(msg)) {
        window.alert(msg);
      }
      showToast(msg, { tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0 && failures.length === 0) {
    return (
      <>
        <PageHeader
          title="Checkout"
          icon="shopping-cart"
          subtitle=""
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigateToView?.(VIEW_KEYS.MARKETPLACE)}
            className="rounded-full bg-[#0a66c2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#004182]"
          >
            Browse marketplace
          </button>
          <button
            type="button"
            onClick={() => navigateToView?.(VIEW_KEYS.ORDERS)}
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
          >
            My orders
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Checkout"
        icon="shopping-cart"
        subtitle=""
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,340px)]">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="order-2 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:order-none"
        >
          <div>
            <label
              htmlFor="checkout-address"
              className="mb-1.5 block text-sm font-medium text-slate-900"
            >
              Shipping address <span className="text-red-500">*</span>
            </label>
            <textarea
              id="checkout-address"
              rows={3}
              value={shippingAddress}
              onChange={(e) => {
                setShippingAddress(e.target.value);
                setError("");
              }}
              placeholder="House / street, city, postal code"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
              aria-invalid={Boolean(error)}
            />
          </div>
          <div>
            <label
              htmlFor="checkout-notes"
              className="mb-1.5 block text-sm font-medium text-slate-900"
            >
              Order notes <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="checkout-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
            />
          </div>

          <PaymentMethodPicker
            value={paymentMethod}
            onChange={(next) => {
              setPaymentMethod(next);
              setError("");
            }}
            disabled={submitting}
          />

          {paymentMethod === "stripe" ? (
            <div className="rounded-xl border border-[#0a66c2]/25 bg-[#e8f1fb] px-4 py-3 text-sm text-slate-900">
              <p className="font-semibold">
                Stripe secure checkout · {money(payableTotal)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                Click <strong>Pay with Stripe</strong> to place your order and open Stripe’s hosted
                payment page (debit / credit). The charged amount includes {taxPercentLabel} tax.
                Card details are entered only on Stripe — never on Upstart.
              </p>
            </div>
          ) : null}

          {paymentMethod === "ibft" ? (
            <BankTransferCheckoutAttach ref={bankAttachRef} disabled={submitting} />
          ) : null}

          {paymentMethod === "cod" ? (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <p className="font-semibold">Cash on Delivery</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                No online payment needed. Pay the courier in cash when your order arrives.
              </p>
            </div>
          ) : null}

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          {failures.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p className="font-semibold">Some items could not be ordered:</p>
              <ul className="mt-1 list-disc pl-5 text-xs">
                {failures.map((f) => (
                  <li key={f.productId}>
                    {f.name}: {f.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="h-10 rounded-full bg-[#0a66c2] px-6 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
            >
              {submitting
                ? paymentMethod === "stripe"
                  ? "Opening Stripe…"
                  : "Placing order…"
                : paymentMethod === "stripe"
                  ? "Pay with Stripe"
                  : "Place order"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => navigateToView?.(VIEW_KEYS.CART)}
              className="h-10 rounded-full border border-slate-300 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Back to cart
            </button>
          </div>
        </form>

        <aside className="order-1 h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:order-none lg:sticky lg:top-4">
          <h3 className="text-sm font-semibold text-slate-900">Order summary</h3>

          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-slate-800">{item.name}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {money(item.price)} × {item.qty}
                  </p>
                </div>
                <span className="shrink-0 tabular-nums font-medium text-slate-900">
                  {money(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Product subtotal</span>
              <span className="tabular-nums text-slate-900">{money(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax ({taxPercentLabel})</span>
              <span className="tabular-nums text-slate-900">{money(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                Platform fee
                {items.length > 1 ? ` (${items.length} × ${PLATFORM_FEE_AMOUNT})` : ""}
              </span>
              <span className="tabular-nums text-slate-900">{money(platformFee)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-semibold text-slate-900">
              <span>Total payable</span>
              <span className="tabular-nums">{money(payableTotal)}</span>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Includes {taxPercentLabel} tax and PKR {PLATFORM_FEE_AMOUNT} platform fee per product
            order.
            {items.length > 1
              ? " One order is created per product so each vendor can fulfill separately."
              : ""}
          </p>
        </aside>
      </div>
    </>
  );
}
