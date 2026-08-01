import { toJalaali } from "jalaali-js";

// تجزیه امن تاریخ به‌صورت محلی (بدون خطای منطقه زمانی UTC)
export function parseDateLocal(isoDate: string | Date): Date {
  if (isoDate instanceof Date) return isoDate;
  const [y, m, d] = isoDate.split("T")[0].split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

// تبدیل تاریخ میلادی (YYYY-MM-DD) به تاریخ شمسی برای نمایش
export function toJalaliDisplay(isoDate: string | Date | null | undefined): string {
  if (!isoDate) return "-";
  const d = parseDateLocal(isoDate);
  if (Number.isNaN(d.getTime())) return "-";
  const { jy, jm, jd } = toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const p2 = (n: number) => n.toString().padStart(2, "0");
  return `${jy}/${p2(jm)}/${p2(jd)}`;
}

export function toJalaliDateTimeDisplay(date: string | Date | null | undefined, time?: string | null): string {
  const datePart = toJalaliDisplay(date);
  if (!time) return datePart;
  return `${datePart} - ${time.slice(0, 5)}`;
}

export function weekdayFa(isoDate: string | Date | null | undefined): string {
  if (!isoDate) return "-";
  const d = parseDateLocal(isoDate);
  if (Number.isNaN(d.getTime())) return "-";
  const days = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
  return days[d.getDay()];
}

export function formatNumberFa(value: number | string | null | undefined, digits = 2): string {
  if (value === null || value === undefined || value === "") return "-";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "-";
  return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(num);
}
