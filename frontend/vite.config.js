import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          editor: ["@tiptap/react", "@tiptap/starter-kit", "@tiptap/extension-link"],
          react: ["react", "react-dom", "react-router-dom"],
          vendor: ["axios"]
        }
      }
    }
  },
  server: {
    port: 5173
  }
});
