import { defineConfig } from "vite";
import packageJson from "./package.json";
import solid from "vite-plugin-solid";
import cssInjectedByJsPlugin from "vite-plugin-css-injected-by-js";

export default defineConfig({
  define: {
    __EFI_VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [
    solid(),
    cssInjectedByJsPlugin({
      injectCodeFunction: function injectCodeCustomRunTimeFunction(
        cssCode: string,
        options: any
      ) {
        try {
          if (typeof document != "undefined") {
            var elementStyle = document.createElement("style");

            for (const attribute in options.attributes) {
              elementStyle.setAttribute(
                attribute,
                options.attributes[attribute]
              );
            }

            elementStyle.appendChild(document.createTextNode(cssCode));
            document.head.appendChild(elementStyle);
          }
        } catch (e) {
          console.error("vite-plugin-css-injected-by-js", e);
        }
      },
    }),
  ],
  build: {
    // The userscript is intentionally self-contained; warn only above 600 KiB.
    chunkSizeWarningLimit: 600,
    // Inline all assets as base64
    assetsInlineLimit: 1024 * 1024, // 1MB
    rollupOptions: {
      input: {
        index: "src/index.tsx",
      },
      output: {
        entryFileNames: "[name].js",
        inlineDynamicImports: true,
        // Wrap the whole bundle in one IIFE. Without this, the bundled top-level
        // names (L, Ve, Ke, …) leak into the page's global scope where GeoFS's
        // own mangled script globals clobber them — the live-only boot crash
        // "L is not a function or its return value is not iterable".
        format: "iife",
        name: "GeoFsEfiBundle",
      },
    },
  },
});
