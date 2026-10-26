import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"], theme: { extend: { colors: { emerald: { 25: "#f7fdfa" } }, boxShadow: { soft: "0 10px 35px -12px rgb(16 185 129 / .20)" } } }, plugins: [] };
export default config;
