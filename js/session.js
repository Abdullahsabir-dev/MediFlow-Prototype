// session.js — the active demo role (and, later, the bound demo identity).
// This is deliberately separate from the data store (Phase 1): it holds only
// "who am I acting as right now", persisted so a reload keeps the same role.
import { ROLES, defaultRoute } from "./nav.js";

const KEY = "mf.session.v1";
const DEFAULT_ROLE = "patient";

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && ROLES.some((r) => r.id === s.role)) return s;
  } catch {
    /* ignore */
  }
  return { role: DEFAULT_ROLE };
}

let state = load();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode / quota — non-fatal for the demo */
  }
}

export const session = {
  get role() {
    return state.role;
  },
  isRole(id) {
    return state.role === id;
  },
  setRole(id, { silent = false } = {}) {
    if (!ROLES.some((r) => r.id === id) || id === state.role) return false;
    state = { ...state, role: id };
    persist();
    if (!silent) listeners.forEach((fn) => fn(state.role));
    return true;
  },
  reset() {
    state = { role: DEFAULT_ROLE };
    persist();
    return defaultRoute(DEFAULT_ROLE);
  },
  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
