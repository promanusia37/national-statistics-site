// Page renderers. Each view returns an HTML string for #page; main.js wires
// up the controls afterwards. All figures come from data/stats.js (World Bank
// WDI) or data/provinces.js (BPS Census 2020); nothing is fetched at run time.
// Post-open revision (27 Nov 2026): rewritten in a fresh session that started
// after the competition opened. One small fix: the 2020 census total used for
// province shares is now a named constant (CENSUS_TOTAL) instead of a bare
// number repeated in the page; the figures are unchanged.
import { STATS, YEARS } from "./data/stats.js";
import { COUNTRIES, FEATURED, INDICATORS, GROUPS } from "./data/meta.js";
import { PROVINCES, PROVINCE_SOURCE } from "./data/provinces.js";
import { fmtShort, fmtNum, change, lastValue, esc } from "./format.js";
import { lineChart, barChart, PALETTE } from "./charts.js";

const IDN = STATS[FEATURED];
const LATEST = 2024;
// Total population counted by the 2020 Population Census (BPS): 270.20m.
const CENSUS_TOTAL = 270200000;

function kpi(key) {
  const meta = INDICATORS[key];
  const s = IDN[key];
  const { value, year } = lastValue(s);
  const ch = change(s);
  const dir = ch === null ? "" : ch > 0 ? "up" : ch < 0 ? "down" : "flat";
  const arrow = dir === "up" ? "▲" : dir === "down" ? "▼" : "•";
  const chText = ch === null ? "no earlier data" : `${arrow} ${(meta.kind === "big" || meta.kind === "usd") ? fmtShort(Math.abs(ch), meta.kind) : fmtNum(Math.abs(ch), meta.kind)} since 2015`;
  return `<article class="kpi"><p class="kpi-label">${meta.name}</p>
    <p class="kpi-value">${fmtShort(value, meta.kind)}</p>
    <p class="kpi-meta">${meta.unit} · ${year}</p>
    <p class="kpi-change ${dir}">${chText}</p></article>`;
}

function sourceLine(text) {
  return `<p class="source">Source: ${text}</p>`;
}

function glanceTable(keys) {
  const rows = keys.map((key) => {
    const meta = INDICATORS[key];
    const s = IDN[key];
    const { value, year } = lastValue(s);
    const v2015 = s[0];
    return `<tr><th scope="row">${meta.name}</th><td>${fmtNum(value, meta.kind)}</td><td>${meta.unit}</td><td>${fmtNum(v2015, meta.kind)}</td><td>${year}</td></tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>Indicator</th><th>Latest</th><th>Unit</th><th>2015</th><th>Year</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function insightCards() {
  const net = lastValue(IDN.internet).value - IDN.internet[0];
  const pov = lastValue(IDN.poverty).value - IDN.poverty[0];
  const life = lastValue(IDN.life).value - IDN.life[0];
  const gdpGrowth = ((lastValue(IDN.gdp).value / IDN.gdp[0]) - 1) * 100;
  return `<div class="cards">
    <article class="card"><h3>Getting connected</h3><p>Internet users rose ${net.toFixed(0)} points in a decade — from ${fmtNum(IDN.internet[0], "pct")} of Indonesians in 2015 to ${fmtNum(lastValue(IDN.internet).value, "pct")} in 2024.</p></article>
    <article class="card"><h3>Extreme poverty halved</h3><p>The share living on under $2.15 a day fell from ${fmtNum(IDN.poverty[0], "pct")} in 2015 to ${fmtNum(lastValue(IDN.poverty).value, "pct")} in ${lastValue(IDN.poverty).year} — a drop of ${Math.abs(pov).toFixed(1)} points.</p></article>
    <article class="card"><h3>A bigger economy</h3><p>GDP grew ${gdpGrowth.toFixed(0)}% in current dollars since 2015, to $${(lastValue(IDN.gdp).value / 1e12).toFixed(2)} trillion, while life expectancy gained ${life.toFixed(1)} years.</p></article>
  </div>`;
}

export function viewHome() {
  const gdpSeries = [{ label: "Indonesia", color: PALETTE[0], values: IDN.gdp }];
  const popSeries = [{ label: "Indonesia", color: PALETTE[1], values: IDN.pop }];
  return `
  <section class="hero">
    <p class="eyebrow">National statistics · Indonesia</p>
    <h1>Indonesia in numbers</h1>
    <p class="lede">Population, economy, prices, work, health and education — ten years of official figures for the world's fourth-largest country, with the sources and years on every number.</p>
    <p class="hero-links"><a class="btn" href="#/indicators">Explore indicators</a> <a class="btn ghost" href="#/compare">Compare countries</a></p>
  </section>
  <section aria-label="Key figures"><div class="kpi-grid">
    ${kpi("pop")}${kpi("gdp")}${kpi("gdppc")}${kpi("growth")}${kpi("infl")}${kpi("unemp")}
  </div></section>
  <section><h2>The decade in two charts</h2>
    <div class="two-col">
      <div><h3>GDP, current US$</h3>${lineChart(gdpSeries, YEARS, { kind: "big", legend: true })}${sourceLine("World Bank WDI, NY.GDP.MKTP.CD, 2015–2024.")}</div>
      <div><h3>Population</h3>${lineChart(popSeries, YEARS, { kind: "big", legend: true })}${sourceLine("World Bank WDI, SP.POP.TOTL, 2015–2024.")}</div>
    </div>
  </section>
  <section><h2>At a glance — latest figures</h2>
    ${glanceTable(["pop", "gdp", "gdppc", "growth", "infl", "unemp", "life", "infmort", "fert", "urban", "internet", "poverty"])}
    ${sourceLine("World Bank World Development Indicators, accessed 26 Nov 2026. “Latest” is the most recent year published for each indicator, usually 2024.")}
  </section>
  <section><h2>What changed since 2015</h2>${insightCards()}</section>
  <section><h2>Browse the statistics</h2>
    <div class="cards">
      <article class="card"><h3><a href="#/economy">Economy</a></h3><p>GDP, growth, inflation, trade and savings — seven indicators, 2015–2024.</p></article>
      <article class="card"><h3><a href="#/people">People &amp; society</a></h3><p>Population, health, schooling and work for Indonesia and nine neighbours.</p></article>
      <article class="card"><h3><a href="#/provinces">Provinces</a></h3><p>Where Indonesians live: the 15 largest provinces from the 2020 Census.</p></article>
      <article class="card"><h3><a href="#/data">Data &amp; sources</a></h3><p>Every indicator, its code, its unit and its coverage — plus the full dataset as CSV.</p></article>
    </div>
  </section>`;
}

function groupPage(groupKey) {
  const g = GROUPS[groupKey];
  const keys = g.keys;
  const charts = keys.slice(0, 4).map((key) => {
    const meta = INDICATORS[key];
    return `<div><h3>${meta.name}</h3>${lineChart([{ label: "Indonesia", color: PALETTE[0], values: IDN[key] }], YEARS, { kind: meta.kind, legend: true })}${sourceLine("World Bank WDI, " + meta.code + ", 2015–2024.")}</div>`;
  }).join("");
  return `<section><p class="eyebrow">Indonesia · ${g.title}</p><h1>${g.title}</h1><p class="lede">${g.blurb}</p></section>
  <section><div class="two-col">${charts}</div></section>
  <section><h2>All ${g.title.toLowerCase()} indicators</h2>${glanceTable(keys)}
  ${sourceLine("World Bank World Development Indicators, accessed 26 Nov 2026.")}</section>`;
}

export function viewEconomy() { return groupPage("economy"); }
export function viewPeople() { return groupPage("people"); }

export function viewIndicators() {
  const opts = Object.entries(INDICATORS).map(([k, m]) =>
    `<option value="${k}"${k === "gdp" ? " selected" : ""}>${m.name} (${m.unit})</option>`).join("");
  const checks = Object.entries(COUNTRIES).map(([code, c], i) =>
    `<label class="check"><input type="checkbox" data-country="${code}"${["IDN", "VNM", "THA", "MYS"].includes(code) ? " checked" : ""}> ${c.name}</label>`).join("");
  return `<section><p class="eyebrow">Explorer</p><h1>Indicator explorer</h1>
    <p class="lede">Pick an indicator and up to ten countries. The chart and table update at once; download the selection as a CSV.</p></section>
  <section class="panel"><div class="controls">
    <label>Indicator <select id="ind-select">${opts}</select></label>
    <div class="check-group" id="country-checks">${checks}</div>
  </div>
  <div id="explorer-chart"></div>
  <div id="explorer-table"></div>
  <p><button class="btn" id="download-csv" type="button">Download selection as CSV</button></p>
  ${sourceLine("World Bank World Development Indicators, accessed 26 Nov 2026. Blank cells mean the figure was not published for that year.")}</section>`;
}

export function viewCompare() {
  const sel = (id, def) => `<select id="${id}">${Object.entries(COUNTRIES).map(([code, c]) =>
    `<option value="${code}"${code === def ? " selected" : ""}>${c.name}</option>`).join("")}</select>`;
  const indOpts = Object.entries(INDICATORS).map(([k, m]) =>
    `<option value="${k}"${k === "gdppc" ? " selected" : ""}>${m.name}</option>`).join("");
  return `<section><p class="eyebrow">Compare</p><h1>Compare countries</h1>
    <p class="lede">Four countries side by side on any indicator, with the latest published year for each. Change the countries or the indicator — the chart and table follow.</p></section>
  <section class="panel"><div class="controls">
    <label>Country A ${sel("cmp-a", "IDN")}</label>
    <label>Country B ${sel("cmp-b", "VNM")}</label>
    <label>Country C ${sel("cmp-c", "THA")}</label>
    <label>Country D ${sel("cmp-d", "MYS")}</label>
    <label>Indicator <select id="cmp-ind">${indOpts}</select></label>
  </div>
  <div id="compare-chart"></div>
  <div id="compare-table"></div>
  ${sourceLine("World Bank World Development Indicators, accessed 26 Nov 2026. Latest published year varies by indicator and country.")}</section>`;
}

export function viewProvinces() {
  const rows = PROVINCES.map((p, i) => ({ label: p.name, value: p.pop, color: PALETTE[i % 2 === 0 ? 0 : 1] }));
  const total = PROVINCES.reduce((a, p) => a + p.pop, 0);
  const table = PROVINCES.map((p, i) =>
    `<tr><td>${i + 1}</td><th scope="row">${p.name}</th><td>${p.pop.toLocaleString("en-US")}</td><td>${(p.pop / CENSUS_TOTAL * 100).toFixed(1)}%</td></tr>`).join("");
  return `<section><p class="eyebrow">Indonesia · Regions</p><h1>Where Indonesians live</h1>
    <p class="lede">The 15 largest provinces hold ${fmtShort(total, "big")} people — about ${(total / CENSUS_TOTAL * 100).toFixed(0)}% of the country. Java alone holds more than half the population.</p></section>
  <section><h2>Population by province</h2>
    ${barChart(rows, { kind: "big", labelWidth: 170 })}
    ${sourceLine(PROVINCE_SOURCE.title + ", " + PROVINCE_SOURCE.publisher + ". " + PROVINCE_SOURCE.note)}
  </section>
  <section><h2>Ranked table</h2>
    <div class="table-wrap"><table class="data-table">
    <thead><tr><th>#</th><th>Province</th><th>Population</th><th>Share of Indonesia</th></tr></thead>
    <tbody>${table}</tbody></table></div>
    ${sourceLine("Figures rounded to the nearest 10,000 from the 2020 census counts.")}
  </section>`;
}

export function viewData() {
  const rows = Object.entries(INDICATORS).map(([key, m]) => {
    const years = YEARS.filter((y, i) => IDN[key][i] !== null && IDN[key][i] !== undefined);
    const coverage = years.length ? `${years[0]}–${years[years.length - 1]} (${years.length} yrs)` : "—";
    return `<tr><th scope="row">${m.name}</th><td><code>${m.code}</code></td><td>${m.unit}</td><td>${coverage}</td><td>${esc(m.about)}</td></tr>`;
  }).join("");
  return `<section><p class="eyebrow">Documentation</p><h1>Data &amp; sources</h1>
    <p class="lede">Every number on this site comes from the World Bank's World Development Indicators, except the provincial populations, which come from Indonesia's 2020 Population Census (BPS). No figure is estimated by this site.</p></section>
  <section><h2>Download the dataset</h2>
    <p>All 19 indicators × 10 countries × 10 years (2015–2024) as one CSV file, generated in your browser from the same data this site displays.</p>
    <p><button class="btn" id="download-all-csv" type="button">Download full dataset (CSV)</button></p></section>
  <section><h2>Indicator dictionary</h2>
    <div class="table-wrap"><table class="data-table">
    <thead><tr><th>Indicator</th><th>Code</th><th>Unit</th><th>Coverage (Indonesia)</th><th>What it measures</th></tr></thead>
    <tbody>${rows}</tbody></table></div></section>
  <section><h2>Methods &amp; limits</h2>
    <ul class="notes">
      <li>Figures are shown as published. Where the World Bank publishes nothing for a year, the cell is blank — the site never fills gaps.</li>
      <li>“Latest” means the most recent published year for that indicator, usually 2024; literacy and government debt are published irregularly.</li>
      <li>Population and GDP are mid-year / annual totals; unemployment is the modelled ILO estimate, not a survey count.</li>
      <li>Provincial populations are 2020 census counts from BPS — Statistics Indonesia, rounded to the nearest 10,000.</li>
      <li>Currency figures are current US dollars, so they move with exchange rates as well as with real growth.</li>
    </ul></section>`;
}

export function viewAbout() {
  return `<section><p class="eyebrow">About</p><h1>About StatNusa</h1>
    <p class="lede">StatNusa is an independent national statistics site for Indonesia. It gathers the country's headline figures in one place, in plain language, with the source and year on every number — so a student, a journalist or a curious reader can check a figure in seconds.</p></section>
  <section><h2>What it covers</h2>
    <ul class="notes">
      <li><strong>Indonesia, in depth</strong> — 19 indicators across economy, people, environment and energy, 2015–2024.</li>
      <li><strong>Nine comparators</strong> — Viet Nam, Thailand, Malaysia, Philippines, India, China, Japan, Singapore and the United States, on the same indicators.</li>
      <li><strong>Provinces</strong> — where Indonesians live, from the 2020 Population Census.</li>
      <li><strong>Open data</strong> — the whole dataset downloads as CSV from the <a href="#/data">Data &amp; sources</a> page.</li>
    </ul></section>
  <section><h2>Sources</h2>
    <p>Country figures: World Bank World Development Indicators, accessed 26 Nov 2026 via the World Bank API. Provincial figures: BPS — Statistics Indonesia, Population Census 2020.</p>
    <p>This site is an original work built for the make.fun “best national statistics site” bounty. It is not affiliated with the World Bank or BPS, and it runs entirely from its own files — no network requests, no tracking, no cookies.</p></section>`;
}

export const VIEWS = {
  "/": viewHome,
  "/economy": viewEconomy,
  "/people": viewPeople,
  "/indicators": viewIndicators,
  "/compare": viewCompare,
  "/provinces": viewProvinces,
  "/data": viewData,
  "/about": viewAbout,
};
