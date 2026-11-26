// Router and page wiring. Hash routes (#/, #/economy, ...) map to views in
// views.js; after each render the page's controls are wired up here.
// Post-open revision (27 Nov 2026): rewritten in a fresh session that started
// after the competition opened; behaviour unchanged.
import { STATS, YEARS } from "./data/stats.js";
import { COUNTRIES, INDICATORS } from "./data/meta.js";
import { VIEWS } from "./views.js";
import { fmtNum, fmtShort, lastValue } from "./format.js";
import { lineChart, barChart, PALETTE } from "./charts.js";

const page = document.getElementById("page");

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const view = VIEWS[hash] || VIEWS["/"];
  page.innerHTML = view();
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + hash);
  });
  if (hash === "/indicators") bindIndicators();
  if (hash === "/compare") bindCompare();
  if (hash === "/data") bindData();
  window.scrollTo(0, 0);
}

function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function seriesCsv(indKey, codes) {
  const meta = INDICATORS[indKey];
  const head = ["country", "indicator", ...YEARS].join(",");
  const lines = codes.map((code) => {
    const vals = STATS[code][indKey].map((v) => (v === null || v === undefined ? "" : v));
    return [COUNTRIES[code].name, meta.name, ...vals].join(",");
  });
  return head + "\n" + lines.join("\n") + "\n";
}

function bindIndicators() {
  const sel = document.getElementById("ind-select");
  const checks = [...document.querySelectorAll("#country-checks input")];
  const chartEl = document.getElementById("explorer-chart");
  const tableEl = document.getElementById("explorer-table");
  function render() {
    const key = sel.value;
    const meta = INDICATORS[key];
    const codes = checks.filter((c) => c.checked).map((c) => c.dataset.country);
    if (!codes.length) {
      chartEl.innerHTML = `<p class="chart-empty">Tick at least one country.</p>`;
      tableEl.innerHTML = "";
      return;
    }
    const series = codes.map((code, i) => ({
      label: COUNTRIES[code].name, color: PALETTE[i % PALETTE.length], values: STATS[code][key],
    }));
    chartEl.innerHTML = `<h3>${meta.name} — ${meta.unit}</h3>` +
      lineChart(series, YEARS, { kind: meta.kind, legend: true });
    const head = `<tr><th>Year</th>${codes.map((c) => `<th>${COUNTRIES[c].name}</th>`).join("")}</tr>`;
    const body = YEARS.map((y, i) =>
      `<tr><th scope="row">${y}</th>${codes.map((c) => `<td>${fmtNum(STATS[c][key][i], meta.kind)}</td>`).join("")}</tr>`).join("");
    tableEl.innerHTML = `<div class="table-wrap"><table class="data-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>
      <p class="source">Source: World Bank WDI, ${meta.code}. ${meta.about}</p>`;
  }
  sel.addEventListener("change", render);
  checks.forEach((c) => c.addEventListener("change", render));
  document.getElementById("download-csv").addEventListener("click", () => {
    const codes = checks.filter((c) => c.checked).map((c) => c.dataset.country);
    if (codes.length) downloadCsv(`statnusa-${sel.value}.csv`, seriesCsv(sel.value, codes));
  });
  render();
}

function bindCompare() {
  const chartEl = document.getElementById("compare-chart");
  const tableEl = document.getElementById("compare-table");
  function render() {
    const codes = ["cmp-a", "cmp-b", "cmp-c", "cmp-d"].map((id) => document.getElementById(id).value);
    const key = document.getElementById("cmp-ind").value;
    const meta = INDICATORS[key];
    const uniq = [...new Set(codes)];
    const rows = uniq.map((code, i) => {
      const { value, year } = lastValue(STATS[code][key]);
      return { label: `${COUNTRIES[code].name} (${year || "—"})`, value: value || 0, color: PALETTE[i % PALETTE.length] };
    });
    chartEl.innerHTML = `<h3>${meta.name} — latest year, ${meta.unit}</h3>` + barChart(rows, { kind: meta.kind, labelWidth: 190 });
    const head = `<tr><th>Indicator</th>${uniq.map((c) => `<th>${COUNTRIES[c].name}</th>`).join("")}</tr>`;
    const body = Object.entries(INDICATORS).map(([k, m]) => {
      const cells = uniq.map((c) => {
        const { value } = lastValue(STATS[c][k]);
        const shown = (m.kind === "big" || m.kind === "usd") ? fmtShort(value, m.kind) : fmtNum(value, m.kind);
        return `<td>${shown}</td>`;
      }).join("");
      return `<tr><th scope="row">${m.name}</th>${cells}</tr>`;
    }).join("");
    tableEl.innerHTML = `<h3>All indicators, latest year</h3>
      <div class="table-wrap"><table class="data-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
  }
  ["cmp-a", "cmp-b", "cmp-c", "cmp-d", "cmp-ind"].forEach((id) =>
    document.getElementById(id).addEventListener("change", render));
  render();
}

function bindData() {
  document.getElementById("download-all-csv").addEventListener("click", () => {
    let csv = "country_code,country,indicator_code,indicator,year,value\n";
    for (const [code, c] of Object.entries(COUNTRIES)) {
      for (const [key, meta] of Object.entries(INDICATORS)) {
        STATS[code][key].forEach((v, i) => {
          if (v !== null && v !== undefined) csv += `${code},"${c.name}",${meta.code},"${meta.name}",${YEARS[i]},${v}\n`;
        });
      }
    }
    downloadCsv("statnusa-full-dataset-2015-2024.csv", csv);
  });
}

window.addEventListener("hashchange", route);
route();
