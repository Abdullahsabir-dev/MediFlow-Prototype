// main.js — boot: build the shell once, wire chrome + router, start routing.
import { el, mount, toast } from "./ui.js";
import { session } from "./session.js";
import { initRouter, navigate } from "./router.js";
import { buildRoutes } from "./routes.js";
import { renderSidebar } from "./layout/sidebar.js";
import { renderTopbar } from "./layout/topbar.js";
import { store } from "./store.js";
import * as machine from "./state-machine.js";

// Expose the store on window for the console-driven checkpoints / debugging.
window.MF = { store, machine, session };

function buildShell() {
  const sidebar = el("aside", {
    id: "sidebar",
    class: "w-60 shrink-0 h-full bg-surface border-r border-hairline flex flex-col",
  });
  const topbar = el("header", {
    id: "topbar",
    class: "h-14 shrink-0 bg-surface border-b border-hairline flex items-center",
  });
  const view = el("main", {
    id: "view",
    class: "flex-1 overflow-y-auto px-8 py-7",
    role: "main",
  });

  mount(
    document.getElementById("app"),
    el(
      "div",
      { class: "flex h-full" },
      sidebar,
      el("div", { class: "flex-1 flex flex-col min-w-0 h-full" }, topbar, view)
    )
  );
  return { sidebar, topbar };
}

const refs = buildShell();

function doReset() {
  store.reset(); // wipe + reseed the database
  const dest = session.reset(); // back to the default persona
  navigate(dest);
  toast("Demo reset — fresh data", { type: "success" });
}

function paintChrome(info) {
  renderSidebar(refs.sidebar, info.navPath);
  renderTopbar(refs.topbar, { title: info.title, onReset: doReset });
}

initRouter({ routes: buildRoutes(), onNavigate: paintChrome });
