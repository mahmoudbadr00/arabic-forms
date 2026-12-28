import { copyFileSync } from "node:fs";
import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  splitting: false,
  target: "es2020",
};

/**
 * Two builds on purpose: the React entry is a client module, while `core` and
 * `yup` must stay importable from server components and API routes.
 */
export default defineConfig([
  { ...shared, entry: { core: "src/core.ts", yup: "src/yup.ts" } },
  {
    ...shared,
    entry: { index: "src/index.ts" },
    banner: { js: '"use client";' },
    onSuccess: async () => copyFileSync("src/styles/arabic-forms.css", "dist/styles.css"),
  },
]);
