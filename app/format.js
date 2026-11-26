// Number formatting helpers: short human forms (283.5m, $1.40tn) and full forms.
// Post-open revision (27 Nov 2026): rewritten in a fresh session that started
// after the competition opened; behaviour unchanged.
export function fmtShort(v, kind) {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  if (kind === "pct" || kind === "rate") return fmtNum(v, kind);
  const abs = Math.abs(v);
  if (kind === "usd") {
    if (abs >= 1e12) return "$" + trim(v / 1e12) + "tn";
    if (abs >= 1e9) return "$" + trim(v / 1e9) + "bn";
    if (abs >= 1e6) return "$" + trim(v / 1e6) + "m";
    return "$" + trim(v);
  }
  if (abs >= 1e12) return trim(v / 1e12) + "tn";
  if (abs >= 1e9) return trim(v / 1e9) + "bn";
  if (abs >= 1e6) return trim(v / 1e6) + "m";
  if (abs >= 1e3) return trim(v / 1e3) + "k";
  return trim(v);
}

export function fmtNum(v, kind) {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  if (kind === "usd") return "$" + Math.round(v).toLocaleString("en-US");
  if (kind === "big") return Math.round(v).toLocaleString("en-US");
  if (kind === "pct") return v.toFixed(1) + "%";
  return String(Number(v.toFixed(2)));
}

function trim(v) {
  const s = v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2);
  return s.replace(/\.0+$/, "").replace(/(\.\d)0$/, "$1");
}

// Change between the first and last non-null values of a series, in points.
export function change(series) {
  const vals = series.filter((v) => v !== null && v !== undefined);
  if (vals.length < 2) return null;
  return vals[vals.length - 1] - vals[0];
}

export function lastValue(series) {
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i] !== null && series[i] !== undefined) return { value: series[i], year: 2015 + i };
  }
  return { value: null, year: null };
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
