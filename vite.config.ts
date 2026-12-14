import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "math", test: /node_modules\/katex/ },
            {
              name: "vendor",
              test: /node_modules\/(react-dom|react|scheduler|lucide-react)/,
            },
          ],
        },
      },
    },
  },
});
