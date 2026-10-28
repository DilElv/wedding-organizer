import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        emerald: { 25: "#f7fdfa" },
        gold: { DEFAULT: "rgb(var(--j-gold-rgb) / <alpha-value>)", soft: "rgb(var(--j-gold-soft-rgb) / <alpha-value>)", deep: "rgb(var(--j-gold-deep-rgb) / <alpha-value>)" },
        ink: { DEFAULT: "rgb(var(--j-ink-rgb) / <alpha-value>)", 2: "rgb(var(--j-ink-2-rgb) / <alpha-value>)", 3: "rgb(var(--j-ink-3-rgb) / <alpha-value>)" },
        pearl: { DEFAULT: "rgb(var(--j-pearl-rgb) / <alpha-value>)", 2: "rgb(var(--j-pearl-2-rgb) / <alpha-value>)" },
        blush: "rgb(var(--j-blush-rgb) / <alpha-value>)",
        petal: "rgb(var(--j-petal-rgb) / <alpha-value>)",
      },
      boxShadow: { gold: "0 24px 60px -24px rgb(138 100 32 / .45)", soft: "0 10px 35px -12px rgb(16 185 129 / .20)" },
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        script: ["var(--font-script)", "cursive"],
        sdisplay: ["var(--font-site-display)", "Georgia", "serif"],
        sbody: ["var(--font-site-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        sscript: ["var(--font-site-script)", "cursive"],
      },
    },
  },
  plugins: [],
};

export default config;
