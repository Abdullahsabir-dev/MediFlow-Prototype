// Ward → Bed board. Colour-coded bed tiles per ward with animated occupancy
// rings. Click an occupied bed to discharge; the tile flips free and the ring
// redraws in front of the client. Fakes a short load with skeletons on first paint.
import { el, skeleton, toast, animateCount } from "../../ui.js";
import { bedBoard } from "../../components/bed-board.js";
import { openDischargeDialog } from "../../components/discharge-dialog.js";
import * as wards from "../../services/wards.js";

function boardSkeleton() {
  return el(
    "div",
    { class: "space-y-5" },
    Array.from({ length: 2 }, () =>
      el(
        "div",
        { class: "card p-5" },
        el("div", { class: "flex items-center justify-between mb-4" }, el("div", { class: "space-y-2" }, skeleton("h-4 w-40"), skeleton("h-3 w-24")), skeleton("h-[84px] w-[84px] rounded-full")),
        el("div", { class: "grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2" }, Array.from({ length: 12 }, () => skeleton("aspect-square rounded-lg")))
      )
    )
  );
}

export function bedBoardView() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const content = el("div", null, boardSkeleton());

  const occNum = el("span", { class: "text-2xl font-display font-bold tabular-nums" }, "0%");
  const occSub = el("div", { class: "text-2xs text-muted tabular-nums" }, "—");
  function paintOverall() {
    const o = wards.occupancy();
    animateCount(occNum, o.pct, { format: (n) => `${Math.round(n)}%` });
    occSub.textContent = `${o.occupied} of ${o.total} beds`;
  }

  function build() {
    const board = bedBoard(wards.all(), {
      onTileClick: (bed, adm) => {
        if (!adm) return;
        openDischargeDialog(adm, (summary, close) => {
          wards.discharge({ admissionId: adm.id, summary });
          close();
          board.applyDischarge(bed.id);
          paintOverall();
          toast(`${adm.patient ? adm.patient.fullName : "Patient"} discharged — bed ${bed.bedNumber} freed`, { type: "success" });
        });
      },
    });
    content.replaceChildren(board.el);
    paintOverall();
  }

  if (reduce) build();
  else setTimeout(build, 340);

  return el(
    "section",
    { class: "max-w-5xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-5" },
      el("div", null, el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Bed board"), el("p", { class: "text-sm text-muted mt-1" }, "Live occupancy across all wards. Click an occupied bed to discharge.")),
      el("div", { class: "text-right" }, occNum, occSub)
    ),
    content
  );
}
