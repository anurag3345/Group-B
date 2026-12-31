import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { "/api": process.env.TREKSAFE_API || "http://localhost:8000" }, fs: { allow: [".."] } }, // treks.json lives in ../backend/data
});
