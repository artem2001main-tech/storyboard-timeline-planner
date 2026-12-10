import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        scenes: resolve(__dirname, "scenes.html"),
        feedback: resolve(__dirname, "feedback.html"),
      },
    },
  },
});