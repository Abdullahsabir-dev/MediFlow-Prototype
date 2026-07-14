// ui.js — tiny DOM + UX helpers shared across the app. No dependencies.
import { icon as makeIcon } from "./icons.js";

/* ============================================================
   el() — declarative element builder
   el("div", { class: "card", onClick, dataset: {id}, html }, ...children)
   Children may be nodes, strings, null/false (skipped), or arrays.
   ============================================================ */
export function el(tag, attrs = null, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class" || k === "className") node.className = v;
      else if (k === "html") node.innerHTML = v;
      else if (k === "text") node.textContent = v;
      else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
      else if (k === "dataset") for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = dv;
      else if (k.startsWith("on") && typeof v === "function")
        node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, v);
    }
  }
  append(node, children);
  return node;
}

function append(node, children) {
  for (const c of children) {
    if (c == null || c === false || c === true) continue;
    if (Array.isArray(c)) append(node, c);
    else node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
}

export function mount(target, ...nodes) {
  target.replaceChildren();
  append(target, nodes);
  return target;
}

export function clear(node) {
  node.replaceChildren();
  return node;
}

// Convenience wrapper: an inline icon element sized for text.
export function icon(name, opts) {
  return makeIcon(name, opts);
}

/* ============================================================
   toast(message, { type, duration })
   type: "default" | "success" | "error"
   ============================================================ */
const TOAST_DOT = {
  default: "bg-white/70",
  success: "bg-status-completed",
  error: "bg-status-cancelled",
};
export function toast(message, { type = "default", duration = 3200 } = {}) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const node = el(
    "div",
    { class: "toast toast-enter pointer-events-auto", role: "status" },
    el("span", { class: `dot ${TOAST_DOT[type] || TOAST_DOT.default}` }),
    el("span", { class: "leading-tight" }, message)
  );
  root.append(node);
  const remove = () => {
    node.classList.remove("toast-enter");
    node.classList.add("toast-leave");
    node.addEventListener("animationend", () => node.remove(), { once: true });
    setTimeout(() => node.remove(), 300);
  };
  const t = setTimeout(remove, duration);
  node.addEventListener("click", () => {
    clearTimeout(t);
    remove();
  });
  return { close: remove };
}

/* ============================================================
   modal({ title, body, actions, size })
   body / actions may be nodes or (close) => node. Returns { close }.
   ============================================================ */
export function modal({ title = "", body = null, actions = null, size = "max-w-lg" } = {}) {
  const root = document.getElementById("modal-root");
  const wrap = el("div", { class: "fixed inset-0 z-40 flex items-center justify-center p-4 animate-fade-in" });
  const backdrop = el("div", { class: "modal-backdrop" });
  const close = () => {
    document.removeEventListener("keydown", onKey);
    wrap.remove();
  };
  const onKey = (e) => e.key === "Escape" && close();
  backdrop.addEventListener("click", close);
  document.addEventListener("keydown", onKey);

  const bodyNode = typeof body === "function" ? body(close) : body;
  const actionNode = typeof actions === "function" ? actions(close) : actions;

  const panel = el(
    "div",
    { class: `modal-panel ${size}` },
    title &&
      el(
        "div",
        { class: "flex items-center justify-between px-5 h-14 border-b border-hairline" },
        el("h3", { class: "text-base font-semibold" }, title),
        el("button", { class: "btn-icon", "aria-label": "Close", onClick: close }, icon("x"))
      ),
    bodyNode && el("div", { class: "px-5 py-4" }, bodyNode),
    actionNode && el("div", { class: "flex justify-end gap-2 px-5 py-3 border-t border-hairline bg-canvas/50" }, actionNode)
  );
  wrap.append(backdrop, panel);
  root.append(wrap);
  return { close, panel };
}

/* ============================================================
   skeleton — placeholder blocks (never a spinner)
   ============================================================ */
export function skeleton(cls = "h-4 w-full") {
  return el("div", { class: `skeleton ${cls}` });
}
export function skeletonLines(n = 3) {
  return el(
    "div",
    { class: "space-y-2.5" },
    Array.from({ length: n }, (_, i) =>
      skeleton(`h-3.5 ${i === n - 1 ? "w-2/3" : "w-full"}`)
    )
  );
}

/* ============================================================
   Dates & numbers
   ============================================================ */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const asDate = (d) => (d instanceof Date ? d : new Date(d));

export function fmtDate(d) {
  const x = asDate(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
}
export function fmtTime(d) {
  const x = asDate(d);
  let h = x.getHours();
  const m = String(x.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
}
export function fmtDateTime(d) {
  return `${fmtDate(d)}, ${fmtTime(d)}`;
}
export function fmtWeekday(d) {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][asDate(d).getDay()];
}

export function age(dob) {
  const b = asDate(dob);
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return a;
}

export function initials(name) {
  return (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");
}

/* ============================================================
   animateCount(el, to, { duration, format }) — for KPI counters
   ============================================================ */
export function animateCount(node, to, { duration = 900, from = 0, format = (n) => Math.round(n) } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = format(to);
    return;
  }
  const start = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    node.textContent = format(from + (to - from) * ease(t));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
