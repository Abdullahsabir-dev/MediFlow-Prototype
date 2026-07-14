// journey-timeline.js — the signature. A vertical rail rendered straight from
// appointmentEvents: one hue per status on each node's dot, with actor, timestamp
// and note. Nodes draw in on render (staggered), honouring reduced motion.
import { el, fmtDate, fmtTime } from "../ui.js";
import { STATUS_META } from "../state-machine.js";
import { statusToken } from "./status-badge.js";

const ROLE_LABEL = {
  patient: "Patient",
  receptionist: "Reception",
  reception: "Reception",
  doctor: "Doctor",
  ward_manager: "Ward",
  admin: "Admin",
  system: "System",
};

export function journeyTimeline(events) {
  if (!events || !events.length) {
    return el("p", { class: "text-sm text-muted" }, "No events yet.");
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  return el(
    "ol",
    { class: "relative" },
    events.map((e, i) => {
      const k = statusToken(e.to);
      const isLast = i === events.length - 1;

      const node = el(
        "li",
        { class: "relative flex gap-4 pb-6 last:pb-0" },
        // rail
        !isLast && el("span", { class: "absolute left-[7px] top-5 -bottom-1 w-px bg-hairline" }),
        // dot (status hue); current node gets a soft halo
        el(
          "span",
          { class: "relative z-10 mt-1 shrink-0" },
          isLast ? el("span", { class: `absolute -inset-[5px] rounded-full bg-status-${k} opacity-20` }) : null,
          el("span", { class: `relative block w-3.5 h-3.5 rounded-full ring-4 ring-surface bg-status-${k}` })
        ),
        // content
        el(
          "div",
          { class: "min-w-0 flex-1" },
          el(
            "div",
            { class: "flex items-baseline justify-between gap-3" },
            el("span", { class: "font-medium text-ink" }, (STATUS_META[e.to] && STATUS_META[e.to].label) || e.to),
            el("time", { class: "text-2xs text-muted tabular-nums shrink-0" }, `${fmtDate(e.at)} · ${fmtTime(e.at)}`)
          ),
          e.note ? el("p", { class: "text-sm text-muted mt-0.5" }, e.note) : null,
          el("p", { class: "text-2xs text-muted mt-1" }, `${ROLE_LABEL[e.actorRole] || e.actorRole} · ${e.actorName}`)
        )
      );

      if (!reduce) {
        node.style.animation = "mf-fade-in-up 380ms cubic-bezier(0.22,1,0.36,1) both";
        node.style.animationDelay = `${i * 75}ms`;
      }
      return node;
    })
  );
}
