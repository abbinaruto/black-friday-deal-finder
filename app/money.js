// Money math for the deal finder: every discount is computed from the two
// prices, never typed in by hand, so the numbers on screen always add up.

export function usd(n) {
  return `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function usdWhole(n) {
  return `$${Math.round(Number(n)).toLocaleString("en-US")}`;
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }) +
    " UTC"
  );
}
