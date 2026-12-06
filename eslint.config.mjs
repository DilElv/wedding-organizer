import { FlatCompat } from "@eslint/eslintrc";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const baseDirectory = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory });

const config = [
  { ignores: [".next/**", ".next-auto-flex-audit/**", ".next-auto-flex-build/**", "node_modules/**", "prisma/migrations/**"] },
  ...compat.extends("next/core-web-vitals"),
  { rules: { "@next/next/no-img-element": "off" } },
];

export default config;
