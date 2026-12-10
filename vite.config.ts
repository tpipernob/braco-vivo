import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function inlineIconLinks(): Plugin {
  const mimeByExt: Record<string, string> = {
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
  };

  return {
    name: "inline-icon-links",
    enforce: "post",
    generateBundle(_options, bundle) {
      const assetsToDelete = new Set<string>();
      const encoder = new TextEncoder();

      for (const item of Object.values(bundle)) {
        if (item.type !== "asset" || !item.fileName.endsWith(".html")) continue;
        if (typeof item.source !== "string") continue;

        item.source = item.source.replace(
          /<link\b[^>]*>/gi,
          (tag) => {
            if (!/\brel\s*=\s*["'](?:shortcut\s+icon|icon|apple-touch-icon)["']/i.test(tag)) {
              return tag;
            }
            const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);
            if (!hrefMatch || hrefMatch[1].startsWith("data:")) {
              return tag;
            }
            const normalizedKey = hrefMatch[1].replace(/^\.\//, "").replace(/^\//, "");
            const asset = bundle[normalizedKey];
            if (!asset || asset.type !== "asset") {
              return tag;
            }
            const extMatch = normalizedKey.match(/\.[a-z0-9]+$/i);
            const mime = extMatch ? mimeByExt[extMatch[0].toLowerCase()] : undefined;
            if (!mime) {
              return tag;
            }
            const bytes =
              typeof asset.source === "string"
                ? encoder.encode(asset.source)
                : asset.source;
            const dataUri = `data:${mime};base64,${bytesToBase64(bytes)}`;
            assetsToDelete.add(normalizedKey);
            return tag.replace(hrefMatch[0], `href="${dataUri}"`);
          }
        );
      }

      for (const key of assetsToDelete) {
        delete bundle[key];
      }
    },
  };
}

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
    inlineIconLinks(),
    renameOutputHtml("braco-vivo.html"),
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
