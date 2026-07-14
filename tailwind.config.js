/**
 * MediFlow design tokens.
 * Concept: "Monochrome chart — colour only where it means something."
 * The entire chrome is greyscale on cool paper. The ONLY saturated colour in
 * the app is appointment status: one hue per status, used identically in the
 * badge, the timeline dot, and the bed board. Nothing arbitrary in the markup.
 */
module.exports = {
  content: ["./index.html", "./js/**/*.js"],
  // Status classes are built at runtime (bg-status-<s>-soft, text-status-<s>-text …)
  // so keep them out of the purge.
  safelist: [
    {
      pattern:
        /(bg|text|border|ring|fill|stroke)-status-(scheduled|checked-in|in-consultation|completed|admitted|discharged|cancelled|no-show)(-soft|-text)?/,
    },
  ],
  theme: {
    // ---- neutrals: the whole chrome lives here ----
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      black: "#000000",
      canvas: "#F4F6F8", // app background — cool paper
      surface: "#FFFFFF", // cards, panels, bars
      ink: "#14181F", // primary text
      muted: "#616B78", // secondary text
      hairline: "#E6EAEF", // borders, rules
      primary: {
        DEFAULT: "#1C2A34", // deep slate — buttons. NOT a brand hue.
        hover: "#283A47",
        fg: "#FFFFFF",
      },
      // ---- the only colour in the app: appointment status ----
      // Each: DEFAULT = solid (dot / bed tile / timeline node),
      //       soft    = tint background for badges,
      //       text    = accessible label colour on soft.
      status: {
        scheduled: { DEFAULT: "#3B6FB0", soft: "#EAF1F9", text: "#2C5686" },
        "checked-in": { DEFAULT: "#2E9BB0", soft: "#E6F4F6", text: "#1F7688" },
        "in-consultation": { DEFAULT: "#C8892B", soft: "#FBF1E2", text: "#95610F" },
        completed: { DEFAULT: "#3F9E6B", soft: "#E9F5EE", text: "#2C7850" },
        admitted: { DEFAULT: "#6C5BC4", soft: "#EEEBF9", text: "#51439B" },
        discharged: { DEFAULT: "#4A8C8A", soft: "#E8F2F1", text: "#356A69" },
        cancelled: { DEFAULT: "#C0524B", soft: "#FAEBEA", text: "#93372F" },
        "no-show": { DEFAULT: "#8A8F98", soft: "#F0F1F3", text: "#5B616B" },
      },
    },
    fontFamily: {
      sans: ['"IBM Plex Sans"', "system-ui", "-apple-system", "sans-serif"],
      display: ['"Space Grotesk"', "system-ui", "sans-serif"],
      mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
    },
    // ---- deliberate type scale (px in comments) ----
    fontSize: {
      "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.02em" }], // 11
      xs: ["0.75rem", { lineHeight: "1.1rem" }], // 12
      sm: ["0.8125rem", { lineHeight: "1.25rem" }], // 13
      base: ["0.9375rem", { lineHeight: "1.5rem" }], // 15
      lg: ["1.0625rem", { lineHeight: "1.6rem" }], // 17
      xl: ["1.25rem", { lineHeight: "1.75rem" }], // 20
      "2xl": ["1.5rem", { lineHeight: "1.9rem" }], // 24
      "3xl": ["1.875rem", { lineHeight: "2.2rem" }], // 30
      "4xl": ["2.5rem", { lineHeight: "2.6rem", letterSpacing: "-0.02em" }], // 40 — KPI numerals
    },
    extend: {
      borderRadius: { xl: "0.75rem", "2xl": "1rem" },
      boxShadow: {
        card: "0 1px 2px 0 rgb(20 24 31 / 0.04)",
        raised: "0 6px 20px -6px rgb(20 24 31 / 0.12)",
        pop: "0 12px 34px -8px rgb(20 24 31 / 0.22)",
      },
      transitionDuration: { view: "180ms" },
      keyframes: {
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 180ms ease-out both",
        "fade-in-up": "fade-in-up 200ms cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
  plugins: [],
};
