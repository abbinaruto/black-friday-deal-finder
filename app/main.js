// Wiring for the deal finder: reads the search and filter controls, applies
// them, renders the list or one deal, and keeps the address bar in sync so a
// filtered view can be shared or screenshotted. URL query params
// (?q=&category=&store=&minDiscount=&sort=) are applied on load.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its cross-store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { DEALS, CHECKED_LABEL } from "./deals.js";
import { listCategories, listStores, applyFilters, applySort } from "./filters.js";
import { dealList, dealDetail, notFound, statsBar } from "./views.js";

const app = document.getElementById("app");
const countLine = document.getElementById("count-line");

function readParams() {
  const p = new URLSearchParams(location.search);
  return {
    q: p.get("q") || "",
    category: p.get("category") || "",
    store: p.get("store") || "",
    minDiscount: p.get("minDiscount") || "",
    sort: p.get("sort") || "discount",
  };
}

function fillOptions(select, values, label) {
  select.innerHTML =
    `<option value="">${label}</option>` +
    values.map((v) => `<option value="${v}">${v}</option>`).join("");
}

function render() {
  window.__shotReady = false;
  const params = readParams();
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const minDiscount = document.getElementById("min-discount");
  const sort = document.getElementById("sort");

  if (category.options.length <= 1) fillOptions(category, listCategories(DEALS), "All categories");
  if (store.options.length <= 1) fillOptions(store, listStores(DEALS), "All stores");
  search.value = params.q;
  category.value = params.category;
  store.value = params.store;
  minDiscount.value = params.minDiscount;
  sort.value = params.sort;

  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Bargain Beacon`;
    app.innerHTML = found ? dealDetail(found, DEALS) : notFound();
    countLine.textContent = found
      ? `${found.store} · ${found.category} · checked ${CHECKED_LABEL}`
      : "";
  } else {
    document.title = "Bargain Beacon — Real Black Friday deals, checked";
    const shown = applySort(applyFilters(DEALS, params), params.sort);
    app.innerHTML = statsBar(DEALS) + dealList(shown, DEALS);
    countLine.textContent = `Showing ${shown.length} of ${DEALS.length} deals · prices checked ${CHECKED_LABEL}`;
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function syncUrl() {
  const params = new URLSearchParams();
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const minDiscount = document.getElementById("min-discount");
  const sort = document.getElementById("sort");
  if (search.value) params.set("q", search.value);
  if (category.value) params.set("category", category.value);
  if (store.value) params.set("store", store.value);
  if (minDiscount.value) params.set("minDiscount", minDiscount.value);
  if (sort.value && sort.value !== "discount") params.set("sort", sort.value);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}${location.hash}` : location.hash || "./");
  render();
}

["search", "category", "store", "min-discount", "sort"].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener(id === "search" ? "input" : "change", syncUrl);
});

document.getElementById("clear-filters").addEventListener("click", () => {
  history.replaceState(null, "", location.hash || "./");
  render();
});

window.addEventListener("hashchange", render);
window.addEventListener("popstate", render);
render();
