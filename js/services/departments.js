// departments service
import { store } from "../store.js";

export function list() {
  return store.get("departments");
}
export function get(id) {
  return store.find("departments", id);
}
export function doctorCount(id) {
  return store.where("doctors", (d) => d.departmentId === id && d.isActive).length;
}
