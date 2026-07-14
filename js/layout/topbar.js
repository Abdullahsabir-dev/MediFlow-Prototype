// topbar.js — page title on the left; role switcher + Reset demo on the right.
import { el, icon } from "../ui.js";
import { buildRoleSwitcher } from "./role-switcher.js";

export function renderTopbar(container, { title = "", onReset } = {}) {
  container.replaceChildren(
    el(
      "div",
      { class: "flex items-center justify-between w-full h-full pl-6 pr-4" },
      el(
        "div",
        { class: "min-w-0" },
        el("h1", { class: "text-[15px] font-semibold text-ink truncate" }, title)
      ),
      el(
        "div",
        { class: "flex items-center gap-3 shrink-0" },
        buildRoleSwitcher(),
        el("div", { class: "w-px h-6 bg-hairline" }),
        el(
          "button",
          { class: "btn btn-ghost btn-sm", type: "button", title: "Clear demo state and start over", onClick: onReset },
          icon("rotate-ccw", { size: 16 }),
          el("span", null, "Reset demo")
        )
      )
    )
  );
}
