import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "traceveil-target-app",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-30",
    env: {
      // Local development only; values for the secrets come from .dev.vars.
      DB: bindings.d1({ name: "traceveil-local", id: "00000000-0000-0000-0000-000000000001" }),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.secret(),
    },
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
  }),
});
