// Small SVG chart builders for StatNusa — line charts for indicator series
// and horizontal bars for provinces. Pure string building, no libraries, no
// network: the SVG is inlined into the page that renders it.

export const PALETTE = [
  "#0e6e6e",
  "#d9a441",
  "#b34a2e",
  "#3a6ea5",
  "#6a4c93",
  "#2e7d32",
  "#c2185b",
  "#795548",
  "#00838f",
  "#5d4037",
];

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// series: [{ label, values: [number|null, ...] }], years: [2015..2024].
// formatY turns an axis tick value into its label; pass `compact` for big
// magnitudes. A null value breaks the line (the year was not published),
// it never becomes a zero.
export function lineChart(series, years, formatY) {
  const width = 760;
  const height = 340;
  const padL = 64;
  const padR = 16;
  const padT = 14;
  const padB = 34;
  const all = series
    .flatMap((s) => s.values)
    .filter((v) => v !== null && v !== undefined);
  if (all.length === 0) {
    return '<p class="chart-empty">No data published for this selection.</p>';
  }
  let lo = Math.min(...all);
  let hi = Math.max(...all);
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const span = hi - lo;
  lo -= span * 0.08;
  hi += span * 0.08;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const x = (i) => padL + (i / (years.length - 1)) * innerW;
  const y = (v) => padT + (1 - (v - lo) / (hi - lo)) * innerH;

  let grid = "";
  const ticks = 4;
  for (let t = 0; t <= ticks; t++) {
    const v = lo + ((hi - lo) * t) / ticks;
    const yy = y(v);
    grid += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${width - padR}" y2="${yy.toFixed(1)}" class="grid"/>`;
    grid += `<text x="${padL - 8}" y="${(yy + 4).toFixed(1)}" class="axis" text-anchor="end">${esc(formatY(v))}</text>`;
  }

  let labels = "";
  years.forEach((year, i) => {
    if (i % 2 === 0) {
      labels += `<text x="${x(i).toFixed(1)}" y="${height - 10}" class="axis" text-anchor="middle">${year}</text>`;
    }
  });

  let paths = "";
  series.forEach((s, si) => {
    const color = PALETTE[si % PALETTE.length];
    let d = "";
    let pts = "";
    let started = false;
    s.values.forEach((v, i) => {
      if (v === null || v === undefined) {
        started = false;
        return;
      }
      d += (started ? " L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1);
      started = true;
      pts += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.2" fill="${color}"><title>${esc(s.label)} · ${years[i]}: ${esc(formatY(v))}</title></circle>`;
    });
    paths += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${pts}`;
  });

  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Line chart">${grid}${labels}${paths}</svg>`;
}

// Horizontal bars: rows [{ label, value, display }] — value sets the width,
// display is the text shown at the end of the row.
export function barRows(rows) {
  const max = Math.max(...rows.map((r) => r.value));
  return rows
    .map((r) => {
      const pct = max > 0 ? (r.value / max) * 100 : 0;
      return `<div class="bar-row"><span class="bar-label">${esc(r.label)}</span><span class="bar-track"><span class="bar-fill" style="width:${pct.toFixed(1)}%"></span></span><span class="bar-value">${esc(r.display)}</span></div>`;
    })
    .join("");
}
