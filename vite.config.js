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
        // Add these to handle redirects
        followRedirects: true,
        autoRewrite: true,
        protocolRewrite: "https",
        // Debugging
        configure: (proxy, _options) => {
          proxy.on("proxyReq", (proxyReq, req, _res) => {
            console.log("[PROXY] Outgoing request to:", req.url);
          });
          proxy.on("proxyRes", (proxyRes, req, _res) => {
            console.log(
              "[PROXY] Received:",
              proxyRes.statusCode,
              "from",
              req.url
            );
          });
        },
      },
    },
  },
});
