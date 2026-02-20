import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],

  preview: {
    port: 3000,
    host: true,
  },
  
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@/components": path.resolve(__dirname, "./src/components"),
      "@/pages": path.resolve(__dirname, "./src/pages"),
      "@/services": path.resolve(__dirname, "./src/services"),
      "@/store": path.resolve(__dirname, "./src/store"),
      "@/types": path.resolve(__dirname, "./src/types"),
      "@/utils": path.resolve(__dirname, "./src/utils"),
      "@/hooks": path.resolve(__dirname, "./src/hooks"),
      "@/layouts": path.resolve(__dirname, "./src/layouts"),
      "@/theme": path.resolve(__dirname, "./src/theme"),
      "@/config": path.resolve(__dirname, "./src/config"),
      "@/app": path.resolve(__dirname, "./src/app"),
      "@/app-providers": path.resolve(__dirname, "./src/app-providers"),
    },
  },
  server: {
    port: 3000,
    host: true,
    strictPort: true,
  },
});
