// Small dependency-free SVG charts: one line chart and one bar chart.
// Both return an SVG string; the caller drops it into the page. Colours come
// from the site palette so charts and page read as one design.
// Post-open revision (27 Nov 2026): rewritten in a fresh session that started
// after the competition opened; behaviour unchanged.
import { fmtShort } from "./format.js";

export const PALETTE = [
  "#0e6b7a", "#e8a317", "#c2503a", "#4a7fb5", "#6a9e4f",
  "#7a5aa6", "#b56a9e", "#3a8a8a", "#8a6d3b", "#55606e",
];

function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const step0 = (max - min) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step * 0.5; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

// series: [{label, color, values: [..aligned with years..], dashed?}]
// years: [2015..2024]. options: {height, yLabel, format}
export function lineChart(series, years, options = {}) {
  const W = 720, H = options.height || 300;
  const padL = 64, padR = 16, padT = 14, padB = 34;
  const iw = W - padL - padR, ih = H - padT - padB;
  let min = Infinity, max = -Infinity;
  for (const s of series) for (const v of s.values) {
    if (v === null || v === undefined) continue;
    if (v < min) min = v; if (v > max) max = v;
  }
  if (!isFinite(min)) return `<p class="chart-empty">No data published for this selection.</p>`;
  const pad = (max - min) * 0.08 || 1;
  const t = niceTicks(min - pad, max + pad, 4);
  const x = (i) => padL + (iw * i) / (years.length - 1);
  const y = (v) => padT + ih - ((v - t.lo) / (t.hi - t.lo)) * ih;
  const fmt = options.format || ((v) => fmtShort(v, options.kind || "rate"));
  let g = "";
  for (const tv of t.ticks) {
    g += `<line x1="${padL}" y1="${y(tv)}" x2="${W - padR}" y2="${y(tv)}" class="grid"/>`;
    g += `<text x="${padL - 8}" y="${y(tv) + 4}" class="axis" text-anchor="end">${fmt(tv)}</text>`;
  }
  for (let i = 0; i < years.length; i += 2) {
    g += `<text x="${x(i)}" y="${H - 10}" class="axis" text-anchor="middle">${years[i]}</text>`;
  }
  const paths = series.map((s, si) => {
    let d = "", dots = "";
    s.values.forEach((v, i) => {
      if (v === null || v === undefined) return;
      d += (d ? " L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1);
      dots += `<circle cx="${x(i)}" cy="${y(v)}" r="3.2" fill="${s.color}"><title>${s.label}, ${years[i]}: ${fmt(v)}</title></circle>`;
    });
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.4" ${s.dashed ? 'stroke-dasharray="6 4"' : ""}/>${dots}`;
  }).join("");
  const legend = series.map((s) => `<span class="legend-item"><i style="background:${s.color}"></i>${s.label}</span>`).join("");
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart">${g}${paths}</svg>` +
    (series.length > 1 || options.legend ? `<figcaption class="legend">${legend}</figcaption>` : "") + `</figure>`;
}

// rows: [{label, value, color?}] — horizontal bars, sorted as given.
export function barChart(rows, options = {}) {
  const W = 720, barH = 30, gap = 10;
  const padL = options.labelWidth || 150, padR = 70, padT = 8;
  const H = padT + rows.length * (barH + gap) + 8;
  const max = Math.max(...rows.map((r) => r.value || 0), 1);
  const fmt = options.format || ((v) => fmtShort(v, options.kind || "big"));
  let g = "";
  rows.forEach((r, i) => {
    const y = padT + i * (barH + gap);
    const w = ((r.value || 0) / max) * (W - padL - padR);
    g += `<text x="${padL - 10}" y="${y + barH / 2 + 4}" class="bar-label" text-anchor="end">${r.label}</text>`;
    g += `<rect x="${padL}" y="${y}" width="${Math.max(w, 2)}" height="${barH}" rx="4" fill="${r.color || PALETTE[i % PALETTE.length]}"><title>${r.label}: ${fmt(r.value)}</title></rect>`;
    g += `<text x="${padL + Math.max(w, 2) + 8}" y="${y + barH / 2 + 4}" class="bar-value">${fmt(r.value)}</text>`;
  });
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart">${g}</svg></figure>`;
}
