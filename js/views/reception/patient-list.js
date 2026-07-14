// Patient list with live search by name / MRN / phone.
import { el, icon, skeleton, fmtDate, age, initials } from "../../ui.js";
import * as patients from "../../services/patients.js";

function skeletonRows(n = 6) {
  return el(
    "tbody",
    null,
    Array.from({ length: n }, () =>
      el(
        "tr",
        null,
        Array.from({ length: 5 }, (_, i) =>
          el("td", { class: "px-3 py-3 border-t border-hairline" }, skeleton(`h-3.5 ${i === 0 ? "w-40" : "w-24"}`))
        )
      )
    )
  );
}

function row(p) {
  return el(
    "tr",
    { class: "cursor-pointer", onClick: () => (location.hash = `#/reception/patients/${p.id}`) },
    el(
      "td",
      null,
      el(
        "div",
        { class: "flex items-center gap-3" },
        el("div", { class: "w-8 h-8 rounded-full bg-canvas border border-hairline flex items-center justify-center text-2xs font-semibold text-muted shrink-0" }, initials(p.fullName)),
        el("div", { class: "font-medium text-ink" }, p.fullName)
      )
    ),
    el("td", { class: "text-muted tabular-nums" }, p.mrn),
    el("td", { class: "text-muted tabular-nums" }, p.phone),
    el("td", { class: "text-muted" }, `${age(p.dateOfBirth)}y · ${p.gender}`),
    el("td", { class: "text-muted" }, p.city || "—")
  );
}

function emptyState(q) {
  return el(
    "div",
    { class: "px-3 py-14 text-center" },
    el("p", { class: "text-sm text-muted" }, q ? `No patients match “${q}”.` : "No patients yet."),
    q &&
      el(
        "button",
        {
          class: "btn btn-secondary btn-sm mt-3",
          onClick: () => {
            const input = document.getElementById("patient-search");
            if (input) {
              input.value = "";
              input.dispatchEvent(new Event("input"));
              input.focus();
            }
          },
        },
        "Clear search"
      )
  );
}

export function patientListView() {
  const results = el("div", { class: "card overflow-hidden" });
  const count = el("span", { class: "text-sm text-muted tabular-nums" });

  const searchInput = el("input", {
    id: "patient-search",
    class: "input pl-9",
    type: "search",
    placeholder: "Search name, MRN or phone…",
    autocomplete: "off",
  });

  function render(q) {
    const rows = patients.search(q);
    count.textContent = `${rows.length} patient${rows.length === 1 ? "" : "s"}`;
    if (!rows.length) {
      results.replaceChildren(emptyState(q));
      return;
    }
    results.replaceChildren(
      el(
        "table",
        { class: "table" },
        el(
          "thead",
          null,
          el("tr", null, ["Name", "MRN", "Phone", "Age · gender", "City"].map((h) => el("th", null, h)))
        ),
        el("tbody", null, rows.map(row))
      )
    );
  }

  searchInput.addEventListener("input", () => render(searchInput.value));

  // brief skeleton so the list has a real loading state
  results.replaceChildren(el("table", { class: "table" }, skeletonRows()));
  setTimeout(() => render(""), 130);

  return el(
    "section",
    { class: "max-w-5xl mx-auto animate-fade-in" },
    el(
      "div",
      { class: "flex items-end justify-between gap-4 mb-6" },
      el(
        "div",
        null,
        el("h2", { class: "text-2xl font-semibold tracking-tight" }, "Patients"),
        el("p", { class: "text-sm text-muted mt-1" }, "Everyone registered at this facility.")
      ),
      el("a", { href: "#/reception/register", class: "btn btn-primary" }, icon("user-plus", { size: 18 }), "Register patient")
    ),
    el(
      "div",
      { class: "flex items-center justify-between gap-4 mb-3" },
      el("div", { class: "relative w-full max-w-sm" }, el("span", { class: "absolute left-3 top-1/2 -translate-y-1/2 text-muted" }, icon("search", { size: 16 })), searchInput),
      count
    ),
    results
  );
}
