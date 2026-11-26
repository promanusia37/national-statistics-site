// Views for StatNusa: one renderer per page, all reading the same local data
// (data/meta.js, data/stats.js, data/provinces.js). Pages are rendered into
// #view by main.js; the explorer and compare controls re-render only their
// own output block, so the page never reloads while you work with it.

import { COUNTRIES, INDICATORS, GROUPS, FEATURED } from "./data/meta.js";
import { YEARS, STATS } from "./data/stats.js";
import { PROVINCES, PROVINCE_SOURCE } from "./data/provinces.js";
import { compact, full, valueFor, changeSince } from "./format.js";
import { lineChart, barRows, PALETTE } from "./charts.js";

const LATEST = YEARS.length - 1; // 2024
const FIRST = 0; // 2015
const CODES = Object.keys(COUNTRIES);

function val(code, key, i) {
  const series = STATS[code] && STATS[code][key];
  return series ? series[i] : null;
}
function latest(code, key) {
  return val(code, key, LATEST);
}
function first(code, key) {
  return val(code, key, FIRST);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Axis labels for a chart of one indicator.
function axisFor(key) {
  const kind = INDICATORS[key].kind;
  return kind === "big" ? compact : (v) => valueFor(kind, v);
}

function statCard(key) {
  const meta = INDICATORS[key];
  const now = latest(FEATURED, key);
  const then = first(FEATURED, key);
  const ch = changeSince(meta.kind, then, now);
  return `<article class="card">
    <h3>${esc(meta.name)}</h3>
    <p class="big">${esc(valueFor(meta.kind, now))}</p>
    <p class="unit">${esc(meta.unit)} · ${YEARS[LATEST]}</p>
    <p class="change ${ch.direction}">${esc(ch.text)}</p>
  </article>`;
}

function legendFor(codes) {
  return `<p class="legend">${codes
    .map(
      (c, i) =>
        `<span><i style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(COUNTRIES[c].name)}</span>`,
    )
    .join("")}</p>`;
}

// --- Home ---------------------------------------------------------------

function home() {
  const keys = ["pop", "gdp", "gdppc", "growth", "infl", "unemp"];
  const glance = Object.keys(INDICATORS)
    .map((key) => {
      const m = INDICATORS[key];
      return `<tr><td>${esc(m.name)}</td><td class="num">${esc(valueFor(m.kind, latest(FEATURED, key)))}</td><td>${esc(m.unit)}</td><td>${esc(m.code)}</td></tr>`;
    })
    .join("");
  return `
  <section class="hero">
    <p class="kicker">National statistics · Indonesia</p>
    <h1>Indonesia in numbers</h1>
    <p class="lede">Population, economy, prices, work, health and education — ten years of official figures for the world&rsquo;s fourth-largest country, with the sources and years on every number.</p>
    <p class="cta"><a class="btn" href="#/indicators">Explore indicators</a> <a class="btn ghost" href="#/compare">Compare countries</a></p>
  </section>
  <section class="cards" aria-label="Headline figures">${keys.map(statCard).join("")}</section>
  <section>
    <h2>The decade in two charts</h2>
    <div class="two-col">
      <div class="chart-block"><h3>GDP, current US$</h3>${lineChart([{ label: "Indonesia", values: STATS[FEATURED].gdp }], YEARS, compact)}</div>
      <div class="chart-block"><h3>Population</h3>${lineChart([{ label: "Indonesia", values: STATS[FEATURED].pop }], YEARS, compact)}</div>
    </div>
  </section>
  <section>
    <h2>Indonesia at a glance, ${YEARS[LATEST]}</h2>
    <p class="note">All 19 indicators, latest year. World Bank World Development Indicators; see the <a href="#/data">Data</a> page for the full table and sources.</p>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>Indicator</th><th class="num">2024</th><th>Unit</th><th>WDI code</th></tr></thead>
      <tbody>${glance}</tbody>
    </table></div>
  </section>`;
}

// --- Group pages: Economy, People ---------------------------------------

function groupPage(groupKey) {
  const g = GROUPS[groupKey];
  const blocks = g.keys
    .map((key) => {
      const m = INDICATORS[key];
      const now = latest(FEATURED, key);
      const then = first(FEATURED, key);
      const ch = changeSince(m.kind, then, now);
      return `<article class="indicator-block">
      <header><h3>${esc(m.name)}</h3><p class="code">${esc(m.code)} · ${esc(m.unit)}</p></header>
      <p class="about">${esc(m.about)}</p>
      <p class="big">${esc(valueFor(m.kind, now))} <span class="unit">· ${YEARS[LATEST]}</span></p>
      <p class="change ${ch.direction}">${esc(ch.text)}</p>
      ${lineChart([{ label: "Indonesia", values: STATS[FEATURED][key] }], YEARS, axisFor(key))}
      <p class="note">2015: ${esc(valueFor(m.kind, then))} · Source: World Bank WDI</p>
    </article>`;
    })
    .join("");
  return `<section class="page-head"><p class="kicker">${esc(g.title)}</p><h1>${esc(g.title)}</h1><p class="lede">${esc(g.blurb)} Indonesia, 2015–2024.</p></section>
  <section class="indicator-list">${blocks}</section>`;
}

// --- Indicator explorer -------------------------------------------------

const explorer = { key: "gdp", codes: ["IDN", "VNM", "THA", "MYS"] };

function explorerOutput() {
  const m = INDICATORS[explorer.key];
  const codes = explorer.codes.length ? explorer.codes : [FEATURED];
  const chart = lineChart(
    codes.map((c) => ({ label: COUNTRIES[c].name, values: STATS[c][explorer.key] })),
    YEARS,
    axisFor(explorer.key),
  );
  const head = `<tr><th>Year</th>${codes.map((c) => `<th class="num">${esc(COUNTRIES[c].name)}</th>`).join("")}</tr>`;
  const rows = YEARS.map(
    (y, i) =>
      `<tr><td>${y}</td>${codes.map((c) => `<td class="num">${esc(valueFor(m.kind, val(c, explorer.key, i)))}</td>`).join("")}</tr>`,
  ).join("");
  return `<h3>${esc(m.name)} — ${esc(m.unit)}</h3><p class="note">${esc(m.about)} WDI code ${esc(m.code)}.</p>${chart}${legendFor(codes)}
  <div class="table-wrap"><table class="data"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}

function indicators() {
  const options = Object.keys(INDICATORS)
    .map(
      (k) =>
        `<option value="${k}"${k === explorer.key ? " selected" : ""}>${esc(INDICATORS[k].name)} (${esc(INDICATORS[k].unit)})</option>`,
    )
    .join("");
  const boxes = CODES.map(
    (c) =>
      `<label class="check"><input type="checkbox" data-country="${c}"${explorer.codes.includes(c) ? " checked" : ""}> ${esc(COUNTRIES[c].name)}</label>`,
  ).join("");
  return `<section class="page-head"><p class="kicker">Explorer</p><h1>Indicator explorer</h1>
  <p class="lede">Pick an indicator and up to ten countries. The chart and table update at once; download the selection as a CSV.</p></section>
  <section class="panel">
    <div class="controls">
      <label>Indicator <select id="explorer-indicator">${options}</select></label>
    </div>
    <div class="checks">${boxes}</div>
    <div id="explorer-output">${explorerOutput()}</div>
    <p><button class="btn" id="explorer-csv" type="button">Download selection as CSV</button></p>
  </section>`;
}

function wireIndicators(root) {
  const sel = root.querySelector("#explorer-indicator");
  sel.addEventListener("change", () => {
    explorer.key = sel.value;
    refreshExplorer(root);
  });
  root.querySelectorAll("[data-country]").forEach((box) => {
    box.addEventListener("change", () => {
      explorer.codes = [...root.querySelectorAll("[data-country]:checked")].map(
        (b) => b.dataset.country,
      );
      refreshExplorer(root);
    });
  });
  root
    .querySelector("#explorer-csv")
    .addEventListener("click", () =>
      downloadCsv("statnusa-selection.csv", explorerCsv()),
    );
}

function refreshExplorer(root) {
  const out = root.querySelector("#explorer-output");
  if (out) out.innerHTML = explorerOutput();
}

// --- Compare ------------------------------------------------------------

const compare = { a: "IDN", b: "VNM", key: "gdp" };

function countrySelect(id, current) {
  return `<select id="${id}">${CODES.map((c) => `<option value="${c}"${c === current ? " selected" : ""}>${esc(COUNTRIES[c].name)}</option>`).join("")}</select>`;
}

function compareOutput() {
  const m = INDICATORS[compare.key];
  const a = compare.a;
  const b = compare.b;
  const chart = lineChart(
    [
      { label: COUNTRIES[a].name, values: STATS[a][compare.key] },
      { label: COUNTRIES[b].name, values: STATS[b][compare.key] },
    ],
    YEARS,
    axisFor(compare.key),
  );
  const rows = YEARS.map(
    (y, i) =>
      `<tr><td>${y}</td><td class="num">${esc(valueFor(m.kind, val(a, compare.key, i)))}</td><td class="num">${esc(valueFor(m.kind, val(b, compare.key, i)))}</td></tr>`,
  ).join("");
  const av = latest(a, compare.key);
  const bv = latest(b, compare.key);
  const gap =
    av !== null && bv !== null
      ? `<p class="note">In ${YEARS[LATEST]}, ${esc(COUNTRIES[a].name)}: <strong>${esc(valueFor(m.kind, av))}</strong> · ${esc(COUNTRIES[b].name)}: <strong>${esc(valueFor(m.kind, bv))}</strong>.</p>`
      : "";
  return `<h3>${esc(m.name)} — ${esc(m.unit)}</h3>${chart}${legendFor([a, b])}
  ${gap}<div class="table-wrap"><table class="data"><thead><tr><th>Year</th><th class="num">${esc(COUNTRIES[a].name)}</th><th class="num">${esc(COUNTRIES[b].name)}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function compareView() {
  const indSel = `<select id="compare-indicator">${Object.keys(INDICATORS)
    .map(
      (k) =>
        `<option value="${k}"${k === compare.key ? " selected" : ""}>${esc(INDICATORS[k].name)} (${esc(INDICATORS[k].unit)})</option>`,
    )
    .join("")}</select>`;
  return `<section class="page-head"><p class="kicker">Compare</p><h1>Compare two countries</h1>
  <p class="lede">Two countries, one indicator, ten years — side by side.</p></section>
  <section class="panel"><div class="controls">
    <label>Country A ${countrySelect("compare-a", compare.a)}</label>
    <label>Country B ${countrySelect("compare-b", compare.b)}</label>
    <label>Indicator ${indSel}</label>
  </div><div id="compare-output">${compareOutput()}</div></section>`;
}

function wireCompare(root) {
  const update = () => {
    compare.a = root.querySelector("#compare-a").value;
    compare.b = root.querySelector("#compare-b").value;
    compare.key = root.querySelector("#compare-indicator").value;
    const out = root.querySelector("#compare-output");
    if (out) out.innerHTML = compareOutput();
  };
  ["#compare-a", "#compare-b", "#compare-indicator"].forEach((id) =>
    root.querySelector(id).addEventListener("change", update),
  );
}

// --- Provinces ----------------------------------------------------------

function provinces() {
  const rows = PROVINCES.map((p) => ({
    label: p.name,
    value: p.pop,
    display: full(p.pop),
  }));
  const table = PROVINCES.map(
    (p, i) =>
      `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="num">${full(p.pop)}</td></tr>`,
  ).join("");
  return `<section class="page-head"><p class="kicker">Provinces</p><h1>Where Indonesia lives</h1>
  <p class="lede">The 15 largest provinces hold about 83% of the population. ${esc(PROVINCE_SOURCE.note)}</p></section>
  <section class="panel"><h3>${esc(PROVINCE_SOURCE.title)} — ${esc(PROVINCE_SOURCE.publisher)}</h3>
  ${barRows(rows)}
  <div class="table-wrap"><table class="data"><thead><tr><th>#</th><th>Province</th><th class="num">Population</th></tr></thead><tbody>${table}</tbody></table></div>
  <p class="note">Figures are census counts rounded to the nearest 10,000. Source: ${esc(PROVINCE_SOURCE.publisher)}, ${esc(PROVINCE_SOURCE.title)}.</p></section>`;
}

// --- Data ---------------------------------------------------------------

function dataPage() {
  const head = `<tr><th>Indicator</th>${YEARS.map((y) => `<th class="num">${y}</th>`).join("")}</tr>`;
  const rows = Object.keys(INDICATORS)
    .map((k) => {
      const m = INDICATORS[k];
      return `<tr><td>${esc(m.name)} <span class="muted">(${esc(m.unit)})</span></td>${YEARS.map((y, i) => `<td class="num">${esc(valueFor(m.kind, val(FEATURED, k, i)))}</td>`).join("")}</tr>`;
    })
    .join("");
  return `<section class="page-head"><p class="kicker">Data</p><h1>The full dataset</h1>
  <p class="lede">Every figure on this site, in one table — and as a CSV you can download. Indonesia, 2015–2024, 19 World Bank indicators.</p></section>
  <section class="panel"><p><button class="btn" id="data-csv" type="button">Download full dataset (CSV)</button></p>
  <div class="table-wrap"><table class="data"><thead>${head}</thead><tbody>${rows}</tbody></table></div></section>
  <section class="panel"><h2>Sources &amp; methods</h2>
  <ul>
    <li><strong>World Bank World Development Indicators</strong> — accessed 26 Nov 2026 via api.worldbank.org (v2). Annual series, 2015–2024, for Indonesia and nine comparator countries.</li>
    <li><strong>BPS — Statistics Indonesia, Population Census 2020</strong> — provincial populations; census total 270.20 million.</li>
    <li>Values are rounded as published; “—” means the figure was not published for that year. Percentages are shares or annual rates as the indicator defines them.</li>
    <li>StatNusa runs entirely from its own files: no network requests, no tracking, no cookies.</li>
  </ul></section>`;
}

function wireData(root) {
  root
    .querySelector("#data-csv")
    .addEventListener("click", () =>
      downloadCsv("statnusa-full-dataset.csv", fullCsv()),
    );
}

// --- CSV ----------------------------------------------------------------

function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function explorerCsv() {
  const m = INDICATORS[explorer.key];
  const codes = explorer.codes.length ? explorer.codes : [FEATURED];
  let out = `indicator,${m.name} (${m.code})\n`;
  out += `unit,"${m.unit}"\n`;
  out += `year,${codes.map((c) => COUNTRIES[c].name).join(",")}\n`;
  YEARS.forEach((y, i) => {
    out += `${y},${codes
      .map((c) => {
        const v = val(c, explorer.key, i);
        return v === null ? "" : v;
      })
      .join(",")}\n`;
  });
  return out;
}

function fullCsv() {
  let out =
    "country,indicator_code,indicator,unit,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024\n";
  CODES.forEach((c) => {
    Object.keys(INDICATORS).forEach((k) => {
      const m = INDICATORS[k];
      out += `${COUNTRIES[c].name},${m.code},"${m.name}","${m.unit}",${YEARS.map((y, i) => {
        const v = val(c, k, i);
        return v === null ? "" : v;
      }).join(",")}\n`;
    });
  });
  return out;
}

// --- Entry point used by main.js ----------------------------------------

export function renderRoute(root, route) {
  if (route === "economy") root.innerHTML = groupPage("economy");
  else if (route === "people") root.innerHTML = groupPage("people");
  else if (route === "indicators") {
    root.innerHTML = indicators();
    wireIndicators(root);
  } else if (route === "compare") {
    root.innerHTML = compareView();
    wireCompare(root);
  } else if (route === "provinces") root.innerHTML = provinces();
  else if (route === "data") {
    root.innerHTML = dataPage();
    wireData(root);
  } else root.innerHTML = home();
}
