// router.js — hash routing with path params and a smooth 180ms view transition.
// Routes are supplied by routes.js; each has { path, role, nav?, title, view }.
// The router matches the URL, extracts params, syncs the active role, tells the
// app how to paint the chrome, then cross-fades the view in.
import { session } from "./session.js";
import { defaultRoute, roleFromPath } from "./nav.js";

let routes = [];
let onNavigate = () => {};
let suppressNext = false; // swallow the hashchange from a canonicalising redirect

function compile(pattern) {
  const keys = [];
  const source = pattern
    .split("/")
    .map((seg) => {
      if (seg.startsWith(":")) {
        keys.push(seg.slice(1));
        return "([^/]+)";
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return { rx: new RegExp(`^${source}$`), keys };
}

function match(hash) {
  for (const r of routes) {
    const m = r._rx.exec(hash);
    if (m) {
      const params = {};
      r._keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      return { route: r, params };
    }
  }
  return null;
}

export function navigate(path) {
  if (location.hash === path) handle();
  else location.hash = path;
}

function handle() {
  if (suppressNext) {
    suppressNext = false;
    return;
  }
  const hash = location.hash;
  let found = match(hash);

  // Unknown / empty hash → default route for the intended role. Canonicalise the
  // URL with location.replace (the History API throws on file://; see Phase 0).
  if (!found) {
    const dest = defaultRoute(roleFromPath(hash) || session.role);
    found = match(dest);
    if (!found) return;
    if (location.hash !== dest) {
      suppressNext = true;
      location.replace(location.href.split("#")[0] + dest);
    }
  }

  const { route, params } = found;
  session.setRole(route.role, { silent: true });
  const navPath = route.nav || route.path;
  const title = typeof route.title === "function" ? route.title(params) : route.title;

  onNavigate({ role: route.role, navPath, title, params });
  transitionTo(route.view(params));
}

function transitionTo(node) {
  const view = document.getElementById("view");
  if (!view) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !view.firstChild) {
    view.replaceChildren(node);
    view.scrollTop = 0;
    return;
  }

  let done = false;
  const swap = () => {
    if (done) return;
    done = true;
    view.removeEventListener("transitionend", onEnd);
    view.replaceChildren(node);
    view.scrollTop = 0;
    requestAnimationFrame(() => view.classList.remove("view-leaving"));
  };
  const onEnd = (e) => {
    if (e.target === view && e.propertyName === "opacity") swap();
  };

  view.addEventListener("transitionend", onEnd);
  view.classList.add("view-leaving");
  setTimeout(swap, 220);
}

export function initRouter(opts = {}) {
  routes = (opts.routes || []).map((r) => {
    const c = compile(r.path);
    return { ...r, _rx: c.rx, _keys: c.keys };
  });
  if (opts.onNavigate) onNavigate = opts.onNavigate;
  window.addEventListener("hashchange", handle);
  handle();
}
