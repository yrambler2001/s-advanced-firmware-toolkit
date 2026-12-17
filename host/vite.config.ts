import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) => {
    const standalone = mode === "standalone";
    return {
        root: resolve(import.meta.dirname, "browser"),
        resolve: { alias: { "@": resolve(import.meta.dirname, "browser") } },
        base: "./",
        plugins: [react(), standalone && viteSingleFile({ outputFileName: "app.html" })],
        build: {
            outDir: resolve(import.meta.dirname, standalone ? "../dist" : "../dist/web"),
            emptyOutDir: !standalone,
        },
    };
});
