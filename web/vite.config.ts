import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { resolveAppVersion } from "./src/lib/app-version.ts";

// Vercel exposes these system variables at build time; locally they are unset, so the label is `Dev`.
const appVersion = resolveAppVersion({
  vercelEnv: process.env.VERCEL_ENV,
  commitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE,
  commitSha: process.env.VERCEL_GIT_COMMIT_SHA,
  buildDate: new Date(),
});

export default defineConfig({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter(),
      // Bytes. Large enough to inline all CSS, so the prerendered page paints without waiting for a second request.
      inlineStyleThreshold: 50_000,
      // Prerendered pages receive this policy as a <meta> tag with hashes for SvelteKit's inline bootstrap script.
      // frame-ancestors is ignored in <meta>, so vercel.json sends it as a header.
      csp: {
        mode: "hash",
        directives: {
          "default-src": ["self"],
          "script-src": ["self"],
          "style-src": ["self", "unsafe-inline"],
          "img-src": ["self", "data:", "https:"],
          "font-src": ["self"],
          "connect-src": ["self"],
          "frame-src": ["https://jobs.toolsmith.online"],
          "object-src": ["none"],
          "base-uri": ["self"],
          "form-action": ["self"],
        },
      },
    }),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  // Component tests mount Svelte in jsdom, which needs the browser build of Svelte.
  resolve: process.env.VITEST ? { conditions: ["browser"] } : undefined,
});
