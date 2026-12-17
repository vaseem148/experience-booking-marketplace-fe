const TZ = "Asia/Dubai";
const tag = (locale: string) => (locale === "ar" ? "ar-AE" : "en-AE");

/** Money is integer fils (AED x 100) everywhere. */
export function formatAed(fils: number, locale: string, opts: { compact?: boolean } = {}) {
  return new Intl.NumberFormat(tag(locale), {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: opts.compact || fils % 100 === 0 ? 0 : 2,
    notation: opts.compact ? "compact" : "standard",
  }).format(fils / 100);
}

export function formatDate(iso: string | Date, locale: string, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat(tag(locale), {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    ...opts,
  }).format(new Date(iso));
}

export function formatTime(iso: string | Date, locale: string) {
  return new Intl.DateTimeFormat(tag(locale), { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(
    new Date(iso),
  );
}

/** YYYY-MM-DD of an instant, in Dubai time. */
export function dubaiDate(iso: string | Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));
}

export function formatDuration(minutes: number, locale: string) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const unit = (value: number, u: "hour" | "minute") =>
    new Intl.NumberFormat(tag(locale), { style: "unit", unit: u, unitDisplay: "short" }).format(value);
  return [h ? unit(h, "hour") : "", m ? unit(m, "minute") : ""].filter(Boolean).join(" ");
}

/** Picks `titleAr` / `titleEn` style bilingual fields (falls back to the plain or English field). */
export function localized(item: object, field: string, locale: string): string {
  const record = item as Record<string, unknown>;
  const value = record[`${field}${locale === "ar" ? "Ar" : "En"}`] ?? record[`${field}En`] ?? record[field];
  return typeof value === "string" ? value : "";
}
