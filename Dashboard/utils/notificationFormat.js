/**
 * Short one-line preview for notification list cards.
 * Keeps just enough to show what the alert is about.
 */
export function summarizeNotificationBody(raw, title = "") {
  const text = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!text) return "";

  const orderMatch = text.match(/\b(ORD-[A-Z0-9-]+)\b/i);
  const itemMatch = text.match(/\b(?:was )?created for\s+(.+?)(?:\.|$)/i);
  const reasonMatch = text.match(/\bReason:\s*(.+)$/i);
  const bullet = text.includes("·")
    ? text.split("·").slice(1).join("·").trim().split(/\.\s*Stock note:/i)[0].trim()
    : "";

  if (orderMatch && (/created/i.test(title) || /created for/i.test(text))) {
    const item = itemMatch?.[1]?.replace(/\.\s*Subtotal:.*/i, "").trim() || bullet;
    return item ? `${orderMatch[1]} · ${item}` : orderMatch[1];
  }

  if (orderMatch && bullet) {
    return `${orderMatch[1]} · ${bullet}`;
  }

  if (orderMatch && /paid|payment received/i.test(`${title} ${text}`)) {
    return `${orderMatch[1]} · Payment received`;
  }

  if (orderMatch && /cancel/i.test(`${title} ${text}`)) {
    const reason = reasonMatch?.[1]?.trim();
    return reason ? `${orderMatch[1]} · Cancelled` : `${orderMatch[1]} · Cancelled`;
  }

  if (orderMatch) {
    return orderMatch[1];
  }

  // First sentence, capped.
  const sentence = text.split(/(?<=[.!?])\s+/)[0] || text;
  return sentence.length > 90 ? `${sentence.slice(0, 87).trim()}…` : sentence;
}

/**
 * Parse notification body into label/value rows for a tabular detail view.
 */
export function parseNotificationDetailRows(raw, title = "") {
  const text = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!text) return [];

  const rows = [];
  const orderMatch = text.match(/\b(ORD-[A-Z0-9-]+)\b/i);
  const idMatch = text.match(/\(ID\s+(\d+)\)/i);
  const bulletTailRaw = text.includes("·") ? text.split("·").slice(1).join("·").trim() : "";
  const bulletStatus = bulletTailRaw.split(/\.\s*Stock note:/i)[0].trim();
  // Prefer "created for X" — avoid matching "for" inside phrases like "Out for delivery".
  const itemMatch =
    text.match(/\bcreated for\s+(.+?)(?:\.\s*Subtotal:|\.\s*Total:|\.\s*Reason:|\.|$)/i) ||
    text.match(/\bwas created for\s+(.+?)(?:\.\s*Subtotal:|\.\s*Total:|\.\s*Reason:|\.|$)/i);
  const subtotalMatch = text.match(/Subtotal:\s*([\d,.]+)\s*PKR/i);
  const taxMatch = text.match(/tax\s+([\d,.]+)\s*PKR/i);
  const feeMatch = text.match(/platform fee\s+([\d,.]+)\s*PKR/i);
  const totalEqMatch = text.match(/=\s*([\d,.]+)\s*PKR/i);
  const totalMatch = text.match(/Total:\s*([\d,.]+)\s*PKR/i);
  const reasonMatch = text.match(/Reason:\s*(.+)$/i);
  const stockMatch = text.match(/Stock note:\s*(.+)$/i);
  const paidMatch = /was paid|payment received/i.test(`${title} ${text}`);
  const cancelledMatch = /cancel/i.test(`${title} ${text}`);
  const declinedMatch = /declined|failed|rejected/i.test(`${title} ${text}`);
  const statusLike =
    /^(payment received|paid|payment verified|payment rejected|payment proof uploaded|card payment declined|cancelled|canceled|declined|failed|rejected|out for delivery|received by buyer|refunded|payment verification overdue|escalated for payment verification)$/i.test(
      bulletStatus
    );

  if (orderMatch) rows.push({ label: "Order", value: orderMatch[1] });
  if (idMatch) rows.push({ label: "Order ID", value: idMatch[1] });
  const item =
    itemMatch?.[1]?.replace(/\.\s*Subtotal:.*/i, "").trim() ||
    (!statusLike ? bulletStatus : "");
  if (item && !/^ORD-/i.test(item) && !/^was /i.test(item)) {
    rows.push({ label: "Item", value: item });
  }
  if (subtotalMatch) rows.push({ label: "Subtotal", value: `${subtotalMatch[1]} PKR` });
  if (taxMatch) rows.push({ label: "Tax", value: `${taxMatch[1]} PKR` });
  if (feeMatch) rows.push({ label: "Platform fee", value: `${feeMatch[1]} PKR` });
  if (totalEqMatch) rows.push({ label: "Total", value: `${totalEqMatch[1]} PKR` });
  else if (totalMatch) rows.push({ label: "Total", value: `${totalMatch[1]} PKR` });
  if (reasonMatch) rows.push({ label: "Reason", value: reasonMatch[1].trim() });
  if (stockMatch) rows.push({ label: "Stock note", value: stockMatch[1].trim() });
  if (paidMatch) rows.push({ label: "Status", value: "Paid" });
  else if (cancelledMatch) rows.push({ label: "Status", value: "Cancelled" });
  else if (declinedMatch) rows.push({ label: "Status", value: "Declined" });
  else if (statusLike) rows.push({ label: "Status", value: bulletStatus });

  // If we extracted structured rows, use them.
  if (rows.length >= 2) return rows;

  // Fallback: keep a short summary as one row.
  const summary = summarizeNotificationBody(text, title);
  return summary ? [{ label: "Details", value: summary }] : [];
}
