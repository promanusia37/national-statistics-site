// StatNusa router: hash routes (#/home, #/economy, #/people, #/indicators,
// #/compare, #/provinces, #/data) rendered into #view. The nav highlight
// follows the route, and the page scrolls to the top on every change.
// No network requests anywhere: every view reads the local data files.

import { renderRoute } from "./views.js";

const NAV = [
  "home",
  "economy",
  "people",
  "indicators",
  "compare",
  "provinces",
  "data",
];

function routeFromHash() {
  const hash = location.hash.replace(/^#\/?/, "").split("?")[0];
  return NAV.includes(hash) ? hash : "home";
}

function render() {
  const route = routeFromHash();
  document.querySelectorAll("[data-route]").forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  renderRoute(document.getElementById("view"), route);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
