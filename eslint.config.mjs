import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next, at any depth: every site
    // (sites/<id>) is its own Next project with its own build output.
    "**/.next/**",
    "**/out/**",
    "build/**",
    "**/next-env.d.ts",
    // Generated copies of public-shared/ and sites/<id>/files/.
    "sites/*/public/**",
  ]),
  // Where the Next projects are, for eslint-plugin-next (it looks for app/ there).
  { settings: { next: { rootDir: "sites/*/" } } },
  // The shared root layout is the App Router layout every sites/<id>/app/layout.tsx
  // re-exports. It lives outside an app/ folder, so the plugin would take its <head>
  // for a Pages Router one.
  { files: ["components/root-layout.tsx"], rules: { "@next/next/no-head-element": "off" } },
]);

export default eslintConfig;
