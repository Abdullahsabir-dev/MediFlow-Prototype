// store.js — the single source of truth. A localStorage-backed document store
// with a tiny CRUD + subscribe API. No Supabase, no backend: this IS the database
// for the demo. Seeds itself on first boot; survives reloads.
import { buildSeed, SEED_VERSION } from "./seed.js";

const KEY = "mf.db.v1";

const ID_PREFIX = {
  patients: "pat",
  appointments: "apt",
  appointmentEvents: "evt",
  consultations: "con",
  admissions: "adm",
  doctors: "doc",
  departments: "dep",
  wards: "ward",
  beds: "bed",
};

let db = load();
const listeners = new Set(); // { collection, fn }

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.meta?.seedVersion === SEED_VERSION) return parsed;
    }
  } catch {
    /* corrupt or unavailable — fall through to a fresh seed */
  }
  const fresh = buildSeed();
  persist(fresh);
  return fresh;
}

function persist(next = db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode / quota — stay in-memory for this session */
  }
}

function notify(collection) {
  listeners.forEach((l) => {
    if (l.collection === "*" || l.collection === collection) l.fn(collection);
  });
}

// Next id like "apt_0061" — continues from the highest existing numeric suffix.
function nextId(collection) {
  const prefix = ID_PREFIX[collection] || collection;
  let max = 0;
  for (const row of db[collection] || []) {
    const m = String(row.id || "").match(/(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}_${String(max + 1).padStart(4, "0")}`;
}

export const store = {
  /** All rows in a collection (live reference — treat as read-only). */
  get(collection) {
    return db[collection] || [];
  },

  /** Find by id, or by predicate function. */
  find(collection, idOrFn) {
    const rows = db[collection] || [];
    if (typeof idOrFn === "function") return rows.find(idOrFn);
    return rows.find((r) => r.id === idOrFn);
  },

  /** All rows matching a predicate. */
  where(collection, fn) {
    return (db[collection] || []).filter(fn);
  },

  /** Insert a row (assigns an id if missing). Returns the inserted row. */
  insert(collection, record) {
    if (!db[collection]) db[collection] = [];
    const row = { id: record.id || nextId(collection), ...record };
    db[collection].push(row);
    persist();
    notify(collection);
    return row;
  },

  /** Shallow-merge a patch into a row by id. Returns the updated row. */
  update(collection, id, patch) {
    const row = this.find(collection, id);
    if (!row) throw new Error(`Cannot update missing ${collection}: ${id}`);
    Object.assign(row, patch);
    persist();
    notify(collection);
    return row;
  },

  /** Remove a row by id. Returns true if something was removed. */
  remove(collection, id) {
    const rows = db[collection] || [];
    const i = rows.findIndex((r) => r.id === id);
    if (i === -1) return false;
    rows.splice(i, 1);
    persist();
    notify(collection);
    return true;
  },

  /**
   * Subscribe to changes. subscribe(fn) hears everything; subscribe(collection, fn)
   * hears one collection. Returns an unsubscribe function.
   */
  subscribe(collection, fn) {
    const l = typeof collection === "function" ? { collection: "*", fn: collection } : { collection, fn };
    listeners.add(l);
    return () => listeners.delete(l);
  },

  /** Wipe and reseed. Powers "Reset demo". */
  reset() {
    db = buildSeed();
    persist();
    notify("*");
    return db;
  },

  /** Raw snapshot (debug / console). */
  snapshot() {
    return db;
  },
};
