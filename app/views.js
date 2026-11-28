// HTML for every page of the deal finder, built from the deal data. Every
// value is escaped before it goes into the page.

import { usd, discountPct, saving, checkedLabel } from "./money.js";
import { verdictLabel } from "./verdict.js";
import { crossStore, bestPrice, summaryStats } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function dealCard(deal, allDeals) {
  const others = crossStore(allDeals, deal);
  const best = bestPrice(allDeals, deal.group);
  const isBest = best && best.id === deal.id && others.length > 0;
  const compareLine =
    others.length > 0
      ? `<p class="compare">Also at ${others
          .map((o) => `${escape(o.store)} ${usd(o.price)}`)
          .join(" · ")}${isBest ? ` — <strong>cheapest here</strong>` : ""}</p>`
      : "";
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(deal.store)}</span><span class="category">${escape(deal.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="prices"><span class="now">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off">${discountPct(deal)}% off</span></p>
  <p class="save">You save ${usd(saving(deal))}</p>
  <p><span class="verdict verdict-${escape(deal.verdict)}">${verdictLabel(deal.verdict)}</span></p>
  <p class="evidence">${escape(deal.evidence)}</p>
  ${compareLine}
  <p class="meta">Checked ${checkedLabel(deal.checked)} · Source: ${escape(deal.source)}</p>
  <p><a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)} &rarr;</a></p>
</article>`;
}

export function dealList(deals, allDeals) {
  if (deals.length === 0)
    return '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
  return `<div class="grid">${deals.map((d) => dealCard(d, allDeals)).join("")}</div>`;
}

export function statsBar(allDeals) {
  const s = summaryStats(allDeals);
  return `<p class="stats"><strong>${s.count} deals</strong> · ${s.stores} stores · average discount ${s.avgDiscount}% · biggest saving ${usd(s.biggest ? saving(s.biggest) : 0)} on the ${escape(s.biggest ? s.biggest.title : "")}</p>`;
}

export function dealDetail(deal, allDeals) {
  const others = crossStore(allDeals, deal);
  const rows = [deal, ...others].sort((a, b) => a.price - b.price);
  const compareTable =
    others.length > 0
      ? `<h2>Same product, other stores</h2>
<table class="compare-table">
<thead><tr><th>Store</th><th>Price</th><th>Usually</th><th>Discount</th><th></th></tr></thead>
<tbody>${rows
        .map(
          (r) => `<tr${r.id === deal.id ? ' class="current"' : ""}>
  <td>${escape(r.store)}</td><td>${usd(r.price)}</td><td><s>${usd(r.was)}</s></td><td>${discountPct(r)}% off</td>
  <td><a href="${escape(r.url)}" target="_blank" rel="noopener">See it &rarr;</a></td>
</tr>`,
        )
        .join("")}</tbody></table>`
      : `<p>This product was found at one store only.</p>`;
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(deal.title)}</h1>
<p class="detail-prices"><span class="now big">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off">${discountPct(deal)}% off</span></p>
<p class="save">You save ${usd(saving(deal))} at ${escape(deal.store)}.</p>
<p><span class="verdict verdict-${escape(deal.verdict)}">${verdictLabel(deal.verdict)}</span></p>
<p class="evidence">${escape(deal.evidence)}</p>
<dl class="facts">
  <dt>Store</dt><dd>${escape(deal.store)}</dd>
  <dt>Category</dt><dd>${escape(deal.category)}</dd>
  <dt>Price checked</dt><dd>${checkedLabel(deal.checked)}</dd>
  <dt>Read in</dt><dd>${escape(deal.source)}</dd>
</dl>
<p><a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)} &rarr;</a></p>
${compareTable}`;
}

export function notFound() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
