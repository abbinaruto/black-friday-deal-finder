// Filtering, sorting and cross-store comparison. Pure functions over the
// deal list: no DOM here, so the same rules drive the list and the detail
// pages.

import { discountPct, saving } from "./money.js";
import { verdictRank } from "./verdict.js";

export function listCategories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function listStores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function applyFilters(deals, filters) {
  const q = (filters.q || "").trim().toLowerCase();
  const minDiscount = Number(filters.minDiscount || 0);
  return deals.filter((d) => {
    if (filters.category && d.category !== filters.category) return false;
    if (filters.store && d.store !== filters.store) return false;
    if (discountPct(d) < minDiscount) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function applySort(deals, sort) {
  const rows = [...deals];
  if (sort === "saving") return rows.sort((a, b) => saving(b) - saving(a));
  if (sort === "price-asc") return rows.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return rows.sort((a, b) => b.price - a.price);
  if (sort === "verdict")
    return rows.sort((a, b) => verdictRank(a.verdict) - verdictRank(b.verdict) || discountPct(b) - discountPct(a));
  return rows.sort((a, b) => discountPct(b) - discountPct(a)); // "discount" default
}

// The same product at other stores, cheapest first, for the compare strip.
export function crossStore(deals, deal) {
  return deals
    .filter((d) => d.group === deal.group && d.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}

export function bestPrice(deals, group) {
  const rows = deals.filter((d) => d.group === group);
  if (rows.length === 0) return null;
  return rows.reduce((best, d) => (d.price < best.price ? d : best), rows[0]);
}

export function summaryStats(deals) {
  const totalSaving = deals.reduce((sum, d) => sum + saving(d), 0);
  const biggest = deals.reduce((best, d) => (saving(d) > saving(best) ? d : best), deals[0]);
  const avgDiscount = deals.length
    ? Math.round(deals.reduce((sum, d) => sum + discountPct(d), 0) / deals.length)
    : 0;
  return { count: deals.length, stores: listStores(deals).length, totalSaving, biggest, avgDiscount };
}
