import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "63b8e64f90bbe4f59a59706725d32033",
  worker: {
    name: "wiki",
    compatibilityDate: "2026-03-14",
    workersDev: true,
    previewUrls: false,
    observability: {
      enabled: true,
    },
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    domains: ["wiki.dzx.cz"],
  },
});
