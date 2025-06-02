import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: "https://mobilis-d2m6.onrender.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        // For debugging
        onProxyReq: (proxyReq, req, _res) => {
          console.log("[PROXY] Outgoing request to:", req.url);
        },
        onProxyRes: (proxyRes, req, _res) => {
          console.log(
            "[PROXY] Received:",
            proxyRes.statusCode,
            "from",
            req.url
          );
        },
      },
    },
  },
});
