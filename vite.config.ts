import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { spawnSync } from "node:child_process";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

// Plugin Vite SEO :
// - buildStart : régénère public/sitemap.xml (toutes les routes + blog)
// - closeBundle : crée un index.html pré-rendu par route dans dist/ pour
//   que Googlebot indexe le contenu sans exécuter le JS (SPA fallback).
function seoPlugin() {
  return {
    name: "supremenergies-seo",
    apply: "build" as const,
    buildStart() {
      const result = spawnSync(
        "node",
        [path.resolve(__dirname, "scripts/generate-sitemap.mjs")],
        { stdio: "inherit" },
      );
      if (result.status !== 0) {
        console.warn("[sitemap] generation failed (non-blocking)");
      }
    },
    closeBundle() {
      const result = spawnSync(
        "node",
        [path.resolve(__dirname, "scripts/prerender.mjs")],
        { stdio: "inherit" },
      );
      if (result.status !== 0) {
        console.warn("[prerender] generation failed (non-blocking)");
      }
      // Hébergement hors Lovable : mise en forme pour un serveur de fichiers statiques.
      if (process.env.STATIC_HOST === "1") {
        const hosted = spawnSync(
          "node",
          [path.resolve(__dirname, "scripts/static-host.mjs")],
          { stdio: "inherit" },
        );
        if (hosted.status !== 0) throw new Error("[static-host] failed");
        // Remplit chaque page avec son vrai contenu, lu dans un navigateur. Jamais bloquant.
        const filled = spawnSync(
          "node",
          [path.resolve(__dirname, "scripts/prerender-content.mjs")],
          { stdio: "inherit", timeout: 15 * 60 * 1000 },
        );
        if (filled.status !== 0) console.warn("[prerender-content] failed (non-blocking)");
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mcpPlugin(),
    seoPlugin(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
