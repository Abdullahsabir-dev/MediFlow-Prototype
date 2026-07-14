// doctors service
import { store } from "../store.js";

export function get(id) {
  return store.find("doctors", id);
}
export function byDepartment(depId) {
  return store.where("doctors", (d) => d.departmentId === depId && d.isActive);
}
