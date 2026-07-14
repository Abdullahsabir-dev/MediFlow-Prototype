// sidebar.js — brand, role-scoped nav, and the standing "demo data" footer.
// `activePath` is the nav path to highlight (detail views pass their parent).
import { el, icon } from "../ui.js";
import { session } from "../session.js";
import { NAV, roleMeta } from "../nav.js";

export function renderSidebar(container, activePath) {
  const role = session.role;
  const meta = roleMeta(role);

  container.replaceChildren(
    el(
      "div",
      { class: "h-14 shrink-0 flex items-center gap-2.5 px-4 border-b border-hairline" },
      el("div", { class: "w-8 h-8 rounded-lg bg-primary text-primary-fg flex items-center justify-center" }, icon("pulse", { size: 18, stroke: 2 })),
      el(
        "div",
        { class: "leading-tight" },
        el("div", { class: "font-display font-semibold text-[15px] tracking-tight" }, "MediFlow"),
        el("div", { class: "text-2xs text-muted" }, "Patient Portal")
      )
    ),

    el("div", { class: "px-4 pt-4 pb-1.5 text-2xs font-medium uppercase tracking-wider text-muted" }, `${meta.label} workspace`),

    el(
      "nav",
      { class: "px-2.5 flex flex-col gap-0.5", "aria-label": `${meta.label} navigation` },
      NAV[role].map((item) =>
        el(
          "a",
          {
            href: item.path,
            class: "navlink" + (item.path === activePath ? " is-active" : ""),
            "aria-current": item.path === activePath ? "page" : null,
          },
          icon(item.icon),
          el("span", null, item.label)
        )
      )
    ),

    el("div", { class: "flex-1" }),

    el(
      "div",
      { class: "p-3 border-t border-hairline" },
      el(
        "div",
        { class: "flex items-center gap-2 h-8 px-2.5 rounded-lg bg-canvas text-2xs text-muted" },
        el("span", { class: "w-1.5 h-1.5 rounded-full bg-muted/50" }),
        "Demo data — no real patients"
      )
    )
  );
}
