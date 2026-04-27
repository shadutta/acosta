import type { FactRow } from "../data/mockCpg";
import type { Filters } from "../state/filters";

export function applyFilters(rows: FactRow[], filters: Filters) {
  return rows.filter((r) => {
    if (r.grain !== filters.grain) return false;
    if (filters.category !== "All" && r.category !== filters.category) return false;
    if (filters.retailer !== "All" && r.retailer !== filters.retailer) return false;
    return true;
  });
}

export function sum(rows: FactRow[], key: "sales" | "units") {
  return rows.reduce((acc, r) => acc + r[key], 0);
}

export function groupBy<T extends string>(rows: FactRow[], keyFn: (r: FactRow) => T) {
  const map = new Map<T, FactRow[]>();
  for (const r of rows) {
    const k = keyFn(r);
    const prev = map.get(k);
    if (prev) prev.push(r);
    else map.set(k, [r]);
  }
  return map;
}

export function uniqueSorted(rows: FactRow[], keyFn: (r: FactRow) => string) {
  return Array.from(new Set(rows.map(keyFn))).sort();
}

export function trendSeries(rows: FactRow[]) {
  const byDate = groupBy(rows, (r) => r.dateKey);
  const keys = Array.from(byDate.keys()).sort();
  return keys.map((dateKey) => {
    const bucket = byDate.get(dateKey)!;
    const sales = sum(bucket, "sales");
    const units = sum(bucket, "units");
    return { dateKey, sales, units };
  });
}

export function percentChange(current: number, prev: number) {
  if (prev === 0) return 0;
  return (current - prev) / prev;
}

