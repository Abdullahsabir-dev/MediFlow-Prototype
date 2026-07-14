// role-switcher.js — the hero interaction. Flip persona; the whole app re-renders
// as that user. One store, one system, no reload.
import { el, icon } from "../ui.js";
import { session } from "../session.js";
import { ROLES, defaultRoute } from "../nav.js";
import { navigate } from "../router.js";

export function buildRoleSwitcher() {
  const active = session.role;
  return el(
    "div",
    { class: "segmented", role: "tablist", "aria-label": "Switch role" },
    ROLES.map((r) =>
      el(
        "button",
        {
          class: "seg" + (r.id === active ? " is-active" : ""),
          role: "tab",
          type: "button",
          "aria-selected": r.id === active ? "true" : "false",
          title: `View as ${r.label}`,
          onClick: () => {
            if (r.id !== session.role) navigate(defaultRoute(r.id));
          },
        },
        icon(r.icon, { size: 15 }),
        el("span", null, r.label)
      )
    )
  );
}
