// Inline SVG icons — no icon font, no CDN. 24×24, stroke = currentColor.
// icon(name) returns an <svg> element; iconMarkup(name) returns the string.

const P = {
  bars: '<line x1="6" y1="20" x2="6" y2="12"/><line x1="12" y1="20" x2="12" y2="5"/><line x1="18" y1="20" x2="18" y2="9"/>',
  calendar:
    '<rect x="3" y="4.5" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/>',
  "calendar-plus":
    '<rect x="3" y="4.5" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/><line x1="12" y1="12.5" x2="12" y2="17.5"/><line x1="9.5" y1="15" x2="14.5" y2="15"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M2.5 20c0-3.3 2.9-5.6 6.5-5.6s6.5 2.3 6.5 5.6"/><path d="M16 5.3a3 3 0 0 1 0 5.4"/><path d="M18 15c2.3.6 3.9 2.3 3.9 4.9"/>',
  "user-plus":
    '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c0-3.5 2.9-6 6.5-6 .8 0 1.6.1 2.3.4"/><line x1="18" y1="8.5" x2="18" y2="15.5"/><line x1="14.5" y1="12" x2="21.5" y2="12"/>',
  clipboard:
    '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.6" rx="1"/>',
  "clipboard-check":
    '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.6" rx="1"/><path d="M9 13.5l2 2 4-4"/>',
  list:
    '<line x1="8" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1.1"/><circle cx="4" cy="12" r="1.1"/><circle cx="4" cy="18" r="1.1"/>',
  grid:
    '<rect x="3" y="3" width="7.5" height="7.5" rx="1.4"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.4"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.4"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.4"/>',
  bed:
    '<path d="M3 20v-9h13a4 4 0 0 1 4 4v5"/><line x1="2.5" y1="16" x2="20.5" y2="16"/><line x1="3" y1="11" x2="3" y2="7"/><circle cx="7.5" cy="8.5" r="1.6"/>',
  building:
    '<rect x="4.5" y="3" width="15" height="18" rx="1.5"/><path d="M9 7h.01M12 7h.01M15 7h.01M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01"/><path d="M10 21v-3.5h4V21"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  activity: '<polyline points="3 12 7 12 10 5 14 19 17 12 21 12"/>',
  "rotate-ccw": '<path d="M3 2.5v6h6"/><path d="M21 12a9 9 0 1 0-2.6 6.4M21 12a9 9 0 0 0-15-6.7L3 8"/>',
  "chevron-down": '<polyline points="6 9 12 15 18 9"/>',
  check: '<polyline points="5 12 10 17 19 7"/>',
  x: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/>',
  pulse:
    '<path d="M3 12h4l2-6 3 12 2.5-8 1.5 2H21"/>',
  // department icons
  heart: '<path d="M12 20s-7-4.6-9.3-9A5 5 0 0 1 12 6.3 5 5 0 0 1 21.3 11c-2.3 4.4-9.3 9-9.3 9z"/>',
  bone:
    '<line x1="8" y1="16" x2="16" y2="8"/><circle cx="6" cy="18" r="1.7"/><circle cx="8.4" cy="15.6" r="1.7"/><circle cx="18" cy="6" r="1.7"/><circle cx="15.6" cy="8.4" r="1.7"/>',
  baby:
    '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M9 14.5c.8.7 1.9 1 3 1s2.2-.3 3-1"/>',
  "scan-face":
    '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 10h.01M15 10h.01"/><path d="M9.5 14.5a3.5 3.5 0 0 0 5 0"/>',
  venus: '<circle cx="12" cy="8.5" r="5"/><line x1="12" y1="13.5" x2="12" y2="21"/><line x1="9" y1="18" x2="15" y2="18"/>',
  stethoscope:
    '<path d="M5 4v5a4 4 0 0 0 8 0V4"/><path d="M4.5 4h1.5M12 4h1.5"/><path d="M9 17a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="13" r="2"/>',
};

export function iconMarkup(name, { size = 24, stroke = 1.75 } = {}) {
  const inner = P[name] || P.activity;
  return (
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" ` +
    `stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" ` +
    `stroke-linejoin="round" aria-hidden="true">${inner}</svg>`
  );
}

export function icon(name, opts) {
  const tpl = document.createElement("template");
  tpl.innerHTML = iconMarkup(name, opts).trim();
  return tpl.content.firstChild;
}

export function hasIcon(name) {
  return Object.prototype.hasOwnProperty.call(P, name);
}
