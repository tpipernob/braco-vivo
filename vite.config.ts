import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

function renameOutputHtml(targetName: string): Plugin {
  return {
    name: "rename-output-html",
    enforce: "post",
    generateBundle(_options, bundle) {
      const entry = bundle["index.html"];
      if (entry) {
        entry.fileName = targetName;
        bundle[targetName] = entry;
        delete bundle["index.html"];
      }
    },
  };
}

export default defineConfig({
  plugins: [
    viteSingleFile({ removeViteModuleLoader: true }),
    renameOutputHtml("pentatonica.html"),
  ],
  build: {
    target: "es2020",
    outDir: "dist",
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
  },
});
