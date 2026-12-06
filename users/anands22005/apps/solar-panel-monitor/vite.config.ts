import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // makoData plugin temporarily disabled for debugging
  plugins: [react()],
  define: {
    __APP_BINDING_NAMES__: JSON.stringify([]),
  },
  base: "./",
  server: {
    host: true,
    allowedHosts: [".e2b-juliett.dev"],
  },
});
