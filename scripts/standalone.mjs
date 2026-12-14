import { build } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import { resolve } from "node:path";
const folder = resolve("dist/standalone");
await build({
  configFile: false,
  plugins: [react()],
  base: "./",
  publicDir: false,
  build: {
    outDir: folder,
    emptyOutDir: true,
    assetsInlineLimit: 8_000_000,
    chunkSizeWarningLimit: 4000,
    modulePreload: false,
    cssCodeSplit: false,
  },
});
const read = (file) => fs.readFileSync(resolve(folder, file), "utf8");
const html = read("index.html")
  .replace(
    /<script [^>]*src="([^"]+)"[^>]*><\/script>/g,
    (_, script) =>
      '<script type="module">' +
      read(script).replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
    (_, file) => "<style>" + read(file) + "</style>",
  )
  .replace(
    /(?:\.\/assets\/)?icon-[\w-]+\.svg/g,
    () =>
      "data:image/svg+xml;base64," +
      fs.readFileSync("icon.svg").toString("base64"),
  )
  .replace(
    "</body>",
    () =>
      "<!--\n" +
      fs.readFileSync("public/THIRD_PARTY.txt", "utf8").replaceAll("--", "–") +
      "\n-->\n</body>",
  );
if (
  html.includes('src="./assets') ||
  html.includes('href="./assets') ||
  html.includes("url(./assets")
)
  throw new Error("External assets remain");
fs.writeFileSync(resolve(folder, "Mihwar107.html"), html);
