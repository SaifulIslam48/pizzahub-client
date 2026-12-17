import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const money = (n: number | string, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(Number(n) || 0);

export const fmtDate = (d?: string | Date | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const dashboardPath = (role?: string | null) =>
  role === "vendor" ? "/vendor" : role === "admin" ? "/admin" : "/customer";
export const safeNext = (next?: string | null) => (next && next.startsWith("/") && !next.startsWith("//") ? next : null);
