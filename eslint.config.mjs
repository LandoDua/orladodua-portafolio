import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Build del Studio hosteado (npm run sanity:studio:deploy):
    "dist/**",
    // Herramientas de agentes (skills/MCP): no forman parte del sitio.
    ".opencode/**",
  ]),
]);

export default eslintConfig;
