// form.js — small field builder: label + control + inline error, with a
// per-field validator run on blur and cleared on input. Returns a handle the
// view uses to read the value and set/clear errors.
import { el } from "../ui.js";

export function field(opts) {
  const id = `f_${opts.name}`;
  let control;

  if (opts.type === "select") {
    control = el(
      "select",
      { id, name: opts.name, class: "select" },
      el("option", { value: "" }, opts.placeholder || "Select…"),
      opts.options.map((o) => el("option", { value: o.value }, o.label))
    );
  } else if (opts.type === "textarea") {
    control = el("textarea", { id, name: opts.name, class: "textarea", rows: opts.rows || 2, placeholder: opts.placeholder || "" });
  } else {
    control = el("input", { id, name: opts.name, class: "input", type: opts.type || "text", placeholder: opts.placeholder || "", value: opts.value || "" });
  }

  const errorEl = el("p", { class: "text-2xs text-status-cancelled-text mt-1 hidden" });

  const wrap = el(
    "div",
    { class: opts.span === 2 ? "sm:col-span-2 min-w-0" : "min-w-0" },
    el(
      "label",
      { class: "label", for: id },
      opts.label,
      opts.required ? el("span", { class: "text-status-cancelled-text" }, " *") : null
    ),
    control,
    opts.hint ? el("p", { class: "text-2xs text-muted mt-1" }, opts.hint) : null,
    errorEl
  );

  const handle = {
    el: wrap,
    control,
    get value() {
      return control.value.trim();
    },
    focus() {
      control.focus();
    },
    setError(msg) {
      if (msg) {
        errorEl.textContent = msg;
        errorEl.classList.remove("hidden");
        control.classList.add("field-error");
      } else {
        errorEl.classList.add("hidden");
        control.classList.remove("field-error");
      }
    },
    validate() {
      const msg = opts.validate ? opts.validate(handle.value) : "";
      handle.setError(msg || "");
      return !msg;
    },
  };

  control.addEventListener("input", () => handle.setError(""));
  if (opts.validate) control.addEventListener("blur", () => handle.validate());
  return handle;
}

// common validators
export const required = (msg = "Required") => (v) => (v ? "" : msg);
export const notFutureDate = (v) =>
  !v ? "Required" : new Date(v) > new Date() ? "Date can’t be in the future" : "";
export const phone = (v) =>
  !v ? "Required" : v.replace(/\D/g, "").length < 7 ? "Enter a valid phone number" : "";
