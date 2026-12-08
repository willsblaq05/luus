import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const placeholderDomain = "https://luusinteriors.example";

export default defineConfig(({ mode }) => {
  const siteUrl = (loadEnv(mode, ".", "VITE_").VITE_SITE_URL || placeholderDomain).replace(/\/+$/, "");
  return {
    plugins: [
      react(),
      {
        name: "replace-site-domain-in-html",
        transformIndexHtml(html: string) {
          return html.replaceAll(placeholderDomain, siteUrl);
        },
      },
    ],
    server: {
      host: true,
      port: 5173,
    },
  };
});
