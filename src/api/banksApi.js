import API from "./api";
import { normalizeList } from "./apiUtils";

/** Fallback Pakistani banks if /api/banks is unavailable. */
export const FALLBACK_BANK_NAMES = [
  "Habib Bank Limited (HBL)",
  "United Bank Limited (UBL)",
  "MCB Bank",
  "Allied Bank Limited",
  "Bank Alfalah",
  "Bank Al Habib",
  "Meezan Bank",
  "National Bank of Pakistan (NBP)",
  "Faysal Bank",
  "Askari Bank",
  "Bank of Punjab",
  "JS Bank",
  "Soneri Bank",
  "Standard Chartered Pakistan",
  "Habib Metropolitan Bank",
  "Dubai Islamic Bank Pakistan",
  "BankIslami Pakistan",
  "Silkbank",
  "Summit Bank",
  "Samba Bank",
  "The Bank of Khyber",
  "First Women Bank",
  "Zarai Taraqiati Bank Limited (ZTBL)",
  "Al Baraka Bank Pakistan",
  "Industrial and Commercial Bank of China (ICBC)",
  "Citi Bank N.A. Pakistan",
  "SadaPay",
  "NayaPay",
  "Telenor Microfinance Bank (Easypaisa)",
  "Mobilink Microfinance Bank (JazzCash)",
];

function mapBankName(item) {
  if (typeof item === "string") return item.trim();
  if (!item || typeof item !== "object") return "";
  return String(
    item.name ??
      item.Name ??
      item.bankName ??
      item.BankName ??
      item.title ??
      item.Title ??
      item.label ??
      item.Label ??
      ""
  ).trim();
}

/**
 * GET /api/banks — authenticated bank name list for autocomplete.
 */
export async function fetchBankNames() {
  try {
    const response = await API.get("/banks");
    const list = normalizeList(
      response.data?.banks ??
        response.data?.Banks ??
        response.data?.items ??
        response.data
    );
    const names = [...new Set(list.map(mapBankName).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b)
    );
    if (names.length) return names;
  } catch {
    /* fall through */
  }
  return [...FALLBACK_BANK_NAMES];
}
