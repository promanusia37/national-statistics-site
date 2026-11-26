// Number formatting for StatNusa: compact magnitudes, full figures, and the
// "since 2015" change line under each headline number. All figures come from
// data/stats.js; nothing here fetches anything.

export function compact(value) {
  if (value === null || value === undefined) return "—";
  const abs = Math.abs(value);
  if (abs >= 1e12) return trim(value / 1e12) + "tn";
  if (abs >= 1e9) return trim(value / 1e9) + "bn";
  if (abs >= 1e6) return trim(value / 1e6) + "m";
  if (abs >= 1e3) return trim(value / 1e3) + "k";
  return trim(value);
}

function trim(n) {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function full(value) {
  if (value === null || value === undefined) return "—";
  return Math.round(value).toLocaleString("en-US");
}

export function money(value) {
  if (value === null || value === undefined) return "—";
  return "$" + Math.round(value).toLocaleString("en-US");
}

// Format one value of an indicator, by its kind:
// "big" = large absolute number, "pct" = percent, "rate" = small number,
// "usd" = dollars per person.
export function valueFor(kind, value) {
  if (value === null || value === undefined) return "—";
  if (kind === "big") return compact(value);
  if (kind === "usd") return money(value);
  if (kind === "pct") return (Math.round(value * 10) / 10).toFixed(1) + "%";
  return (Math.round(value * 100) / 100).toString();
}

// The change line: "▲ 21.7m since 2015" / "▼ 4.2% since 2015".
// Returns { text, direction } so the view can colour it; for percent kinds
// the size is in percentage points, which is how the source states it.
export function changeSince(kind, from, to) {
  if (from === null || from === undefined || to === null || to === undefined) {
    return { text: "no 2015 figure", direction: "flat" };
  }
  const diff = to - from;
  if (diff === 0) return { text: "unchanged since 2015", direction: "flat" };
  const arrow = diff > 0 ? "▲" : "▼";
  let size;
  if (kind === "big") size = compact(Math.abs(diff));
  else if (kind === "usd") size = money(Math.abs(diff));
  else if (kind === "pct")
    size = (Math.round(Math.abs(diff) * 10) / 10).toFixed(1) + "%";
  else size = (Math.round(Math.abs(diff) * 100) / 100).toString();
  return {
    text: `${arrow} ${size} since 2015`,
    direction: diff > 0 ? "up" : "down",
  };
}
