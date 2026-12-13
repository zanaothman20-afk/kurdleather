/** Shared formatting & normalisation helpers (safe for client and server). */

export const formatIQD = (n: number) => `${Math.round(n).toLocaleString("en-US")} د.ع`;

/** Convert Eastern Arabic (٠-٩) and Persian (۰-۹) digits to Latin. */
export function toLatinDigits(s: string) {
  return s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Normalise an Iraqi mobile number to E.164 (+9647XXXXXXXXX).
 * Accepts 07701234567, 7701234567, 9647701234567, +964 770 123 4567, ٠٧٧٠١٢٣٤٥٦٧ …
 * Returns null when invalid.
 */
export function normalizeIraqiPhone(input: string): string | null {
  let d = toLatinDigits(input).replace(/\D/g, "");
  if (d.startsWith("00964")) d = d.slice(5);
  else if (d.startsWith("964")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  if (!/^7[0-9]{9}$/.test(d)) return null;
  return `+964${d}`;
}

export const displayPhone = (e164: string) => {
  const local = "0" + e164.replace(/^\+964/, "");
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
};

export const maskPhone = (e164: string) => {
  const p = displayPhone(e164);
  return p.slice(0, 4) + " *** " + p.slice(-4);
};

export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "product"
  );
}

export const MATERIALS: Record<string, string> = {
  natural: "چەرمی ١٠٠٪ سروشتی (Full-Grain)",
  nubuck: "نوبوک و شاموا (Nubuck)",
  vegan: "چەرمی دەستکرد (Vegan PU)",
};

export const SOURCES = ["Instagram", "TikTok", "Facebook", "WhatsApp", "Google", "Friend", "Other"] as const;

export const STATUS_LABEL: Record<string, string> = {
  PACKING: "لە قۆناغی پێچانەوەدا",
  SHIPPED: "لای کۆمپانیای گەیاندن",
  DELIVERED: "گەیەندراوە",
  CANCELLED: "هەڵوەشاوەتەوە",
  RETURNED: "گەڕاوەتەوە",
};

export const discountPct = (price: number, compareAt?: number | null) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
