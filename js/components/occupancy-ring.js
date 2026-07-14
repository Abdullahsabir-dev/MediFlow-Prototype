// occupancy-ring.js — a hand-rolled SVG donut (no Chart.js). The occupied arc
// uses the admitted hue, tying the bed board to the admission lifecycle colour.
// Returns { el, set(occupied, total) } — set() animates the arc + centre count.
import { el } from "../ui.js";

const NS = "http://www.w3.org/2000/svg";
const R = 42;
const CIRC = 2 * Math.PI * R;

function svgEl(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

export function occupancyRing({ occupied = 0, total = 0, size = 96 } = {}) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const track = svgEl("circle", { cx: 50, cy: 50, r: R, fill: "none", "stroke-width": 9, class: "stroke-hairline" });
  const arc = svgEl("circle", {
    cx: 50, cy: 50, r: R, fill: "none", "stroke-width": 9, "stroke-linecap": "round",
    class: "stroke-status-admitted", transform: "rotate(-90 50 50)",
    "stroke-dasharray": CIRC, "stroke-dashoffset": CIRC,
  });
  if (!reduce) arc.style.transition = "stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)";

  const svg = svgEl("svg", { viewBox: "0 0 100 100", width: size, height: size });
  svg.append(track, arc);

  const pctNode = el("div", { class: "text-lg font-display font-bold tabular-nums leading-none" }, "0%");
  const center = el("div", { class: "absolute inset-0 flex flex-col items-center justify-center" }, pctNode, el("div", { class: "text-2xs text-muted -mt-0.5" }, "full"));

  const node = el("div", { class: "relative shrink-0", style: { width: `${size}px`, height: `${size}px` } }, svg, center);

  function set(occ, tot) {
    const pct = tot ? occ / tot : 0;
    const target = CIRC * (1 - pct);
    const apply = () => arc.setAttribute("stroke-dashoffset", String(target));
    if (reduce) apply();
    else requestAnimationFrame(() => requestAnimationFrame(apply));
    // centre count
    const to = Math.round(pct * 100);
    if (reduce) pctNode.textContent = `${to}%`;
    else {
      const start = performance.now();
      const from = parseInt(pctNode.textContent, 10) || 0;
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 900);
        pctNode.textContent = `${Math.round(from + (to - from) * ease(t))}%`;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  set(occupied, total);
  return { el: node, set };
}
