import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  dts: {
    compilerOptions: {
      skipLibCheck: true,
      ignoreDeprecations: "6.0",
    },
  },
  target: "es2022",
  platform: "node",
  clean: true,
  outExtension({ format }) {
    return { js: format === "cjs" ? ".cjs" : ".mjs" };
  },
});