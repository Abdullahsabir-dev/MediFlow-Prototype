// status-badge.js — one hue per appointment status, rendered identically
// everywhere (badge here, timeline dot, bed board). The only colour in the app.
import { el } from "../ui.js";
import { STATUS_META } from "../state-machine.js";

// status string (underscored) -> token key (hyphenated, matches tailwind.config)
const TOKEN = {
  scheduled: "scheduled",
  checked_in: "checked-in",
  in_consultation: "in-consultation",
  completed: "completed",
  admitted: "admitted",
  discharged: "discharged",
  cancelled: "cancelled",
  no_show: "no-show",
};

export function statusToken(status) {
  return TOKEN[status] || "no-show";
}

export function statusBadge(status) {
  const k = statusToken(status);
  const label = (STATUS_META[status] && STATUS_META[status].label) || status;
  return el(
    "span",
    { class: `badge border-transparent bg-status-${k}-soft text-status-${k}-text` },
    el("span", { class: `w-1.5 h-1.5 rounded-full shrink-0 bg-status-${k}` }),
    label
  );
}
