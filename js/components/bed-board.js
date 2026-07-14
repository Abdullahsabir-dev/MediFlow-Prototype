// bed-board.js — the ward bed board. A grid of colour-coded bed tiles per ward
// with an animated occupancy ring. Occupied tiles are the only saturated colour
// (admitted hue = a patient is in that bed); free/cleaning/maintenance stay quiet
// so the board reads across a room. Occupied tiles are clickable (→ discharge).
import { el } from "../ui.js";
import { occupancyRing } from "./occupancy-ring.js";
import * as wards from "../services/wards.js";

// bed.status -> tile classes. Occupied carries the admitted hue; the rest are quiet.
const TILE = {
  occupied: "bg-status-admitted text-white border-status-admitted cursor-pointer hover:brightness-110",
  free: "bg-surface text-muted border-hairline",
  cleaning: "bg-status-in-consultation-soft text-status-in-consultation-text border-status-in-consultation/30",
  maintenance: "bg-status-no-show-soft text-status-no-show-text border-status-no-show/30",
};
const SWATCH = {
  occupied: "bg-status-admitted",
  free: "bg-surface border border-hairline",
  cleaning: "bg-status-in-consultation-soft border border-status-in-consultation/40",
  maintenance: "bg-status-no-show-soft border border-status-no-show/40",
};
const WARD_TYPE = { general: "General", private: "Private", icu: "ICU" };

function legendItem(status, label, n) {
  return el("span", { class: "inline-flex items-center gap-1.5 text-2xs text-muted" }, el("span", { class: `w-2.5 h-2.5 rounded-[3px] ${SWATCH[status]}` }), `${label} ${n}`);
}

export function bedBoard(list, { onTileClick } = {}) {
  const tileByBed = new Map();
  const ringByWard = new Map();
  const wrap = el("div", { class: "space-y-5" });

  for (const w of list) {
    const beds = wards.bedsFor(w.id);
    const occ = wards.occupancy(w.id);
    const ring = occupancyRing({ occupied: occ.occupied, total: occ.total, size: 84 });
    ringByWard.set(w.id, { ring, legendWrap: null });

    const legend = el(
      "div",
      { class: "flex flex-wrap items-center gap-x-4 gap-y-1 mt-1" },
      legendItem("occupied", "Occupied", occ.occupied),
      legendItem("free", "Free", occ.free),
      occ.cleaning ? legendItem("cleaning", "Cleaning", occ.cleaning) : null,
      occ.maintenance ? legendItem("maintenance", "Service", occ.maintenance) : null
    );
    ringByWard.get(w.id).legendWrap = legend;

    const grid = el(
      "div",
      { class: "grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2" },
      beds.map((b) => {
        const tile = el(
          "button",
          {
            type: "button",
            dataset: { bed: b.id, status: b.status },
            disabled: b.status !== "occupied",
            title: b.status === "occupied" ? "View patient" : b.bedNumber,
            class: `aspect-square rounded-lg border flex items-center justify-center text-xs font-medium tabular-nums transition-all duration-300 ${TILE[b.status]} ${b.status === "occupied" ? "" : "cursor-default"}`,
            onClick: b.status === "occupied" && onTileClick ? () => onTileClick(b, wards.admissionForBed(b.id), api) : null,
          },
          b.bedNumber.replace(/^ICU-/, "")
        );
        tileByBed.set(b.id, tile);
        return tile;
      })
    );

    wrap.append(
      el(
        "div",
        { class: "card p-5" },
        el(
          "div",
          { class: "flex items-start justify-between gap-4 mb-4" },
          el(
            "div",
            { class: "min-w-0" },
            el("h3", { class: "text-base font-semibold truncate" }, w.name),
            el("p", { class: "text-2xs text-muted" }, `${WARD_TYPE[w.wardType] || w.wardType} · Floor ${w.floor}`),
            legend
          ),
          ring.el
        ),
        grid
      )
    );
  }

  const api = {
    el: wrap,
    /** After a discharge in the store: flip the tile free + redraw its ward ring. */
    applyDischarge(bedId) {
      const tile = tileByBed.get(bedId);
      if (tile) {
        tile.dataset.status = "free";
        tile.disabled = true;
        tile.className = `aspect-square rounded-lg border flex items-center justify-center text-xs font-medium tabular-nums transition-all duration-300 ${TILE.free} cursor-default`;
        tile.onclick = null;
        tile.animate?.([{ transform: "scale(0.9)", opacity: 0.4 }, { transform: "scale(1)", opacity: 1 }], { duration: 320, easing: "cubic-bezier(0.22,1,0.36,1)" });
      }
      // find the ward this bed belongs to and redraw its ring + legend
      const wid = _wardOfBed(list, bedId);
      const entry = wid && ringByWard.get(wid);
      if (entry) {
        const occ = wards.occupancy(wid);
        entry.ring.set(occ.occupied, occ.total);
        entry.legendWrap.replaceChildren(
          legendItem("occupied", "Occupied", occ.occupied),
          legendItem("free", "Free", occ.free),
          ...(occ.cleaning ? [legendItem("cleaning", "Cleaning", occ.cleaning)] : []),
          ...(occ.maintenance ? [legendItem("maintenance", "Service", occ.maintenance)] : [])
        );
      }
    },
  };

  return api;
}

function _wardOfBed(list, bedId) {
  for (const w of list) {
    if (wards.bedsFor(w.id).some((b) => b.id === bedId)) return w.id;
  }
  return null;
}
