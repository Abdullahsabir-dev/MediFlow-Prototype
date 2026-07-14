// placeholder.js — scaffold for routes whose screen isn't built yet.
// A page header + a skeleton card: no data, no dead buttons.
import { el, skeletonLines } from "../ui.js";

export function placeholderView(title) {
  return el(
    "section",
    { class: "max-w-5xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "mb-6" },
      el("h2", { class: "text-2xl font-semibold tracking-tight" }, title),
      el("p", { class: "text-sm text-muted mt-1" }, "Screen scaffold — content arrives in a later phase.")
    ),
    el(
      "div",
      { class: "card p-6" },
      el(
        "div",
        { class: "flex items-center gap-2 text-2xs font-medium uppercase tracking-wider text-muted mb-4" },
        el("span", { class: "w-1.5 h-1.5 rounded-full bg-muted/50" }),
        "Coming soon"
      ),
      skeletonLines(4)
    )
  );
}
