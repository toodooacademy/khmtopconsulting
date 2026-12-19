import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = process.env.VITE_BASE || env.VITE_BASE || "/";
  return {
    plugins: [react(), tailwindcss()],
    base,
    build: {
      rollupOptions: {
        input: {
          main: "index.html",
          admin: "admin/index.html",
        },
      },
    },
    server: { host: true, port: 5173 },
    preview: { host: true, port: 4173, allowedHosts: true },
  };
});
