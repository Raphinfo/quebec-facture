export type Lang = "fr" | "en";

export const LANG_COOKIE = "qf_lang";

export function normalizeLang(value: unknown): Lang {
  const s = String(value ?? "")
    .trim()
    .toLowerCase();
  if (s === "en" || s.startsWith("en-") || s.startsWith("en_")) return "en";
  return "fr";
}

export function intlLocale(lang: Lang): "fr-CA" | "en-CA" {
  return lang === "en" ? "en-CA" : "fr-CA";
}

export function formatMoney(
  value: unknown,
  lang: Lang = "fr",
  withCurrency = false,
): string {
  const num = Number(value ?? 0);
  if (withCurrency) {
    return num.toLocaleString(intlLocale(lang), {
      style: "currency",
      currency: "CAD",
    });
  }
  const formatted = num.toLocaleString(intlLocale(lang), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return lang === "en" ? `$${formatted}` : `${formatted} $`;
}

export function formatDate(
  value: string | Date,
  lang: Lang = "fr",
  utc = false,
): string {
  return new Date(value).toLocaleDateString(
    intlLocale(lang),
    utc ? { timeZone: "UTC" } : undefined,
  );
}

export function pick<T>(lang: Lang, fr: T, en: T): T {
  return lang === "en" ? en : fr;
}
