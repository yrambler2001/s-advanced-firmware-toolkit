import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

const alias = { "@": resolve(import.meta.dirname, "browser") };

export default defineConfig({
    resolve: { alias },
    test: {
        projects: [
            {
                extends: true,
                test: { name: "host", environment: "node", include: ["host/tests/**/*.test.js"] },
            },
            {
                extends: true,
                test: {
                    name: "browser",
                    environment: "jsdom",
                    include: ["host/browser/**/*.test.{ts,tsx}"],
                    setupFiles: ["host/browser/test-setup.ts"],
                },
            },
        ],
    },
});
