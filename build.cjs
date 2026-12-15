const fs = require("fs"),
  esbuild = require("esbuild");
const js = esbuild.buildSync({
  entryPoints: ["src/main.js"],
  bundle: true,
  write: false,
  minify: true,
  loader: { ".png": "dataurl" },
  define: { PREVIEW: JSON.stringify(process.argv.includes("--preview")) },
}).outputFiles[0].text;
const html = fs
  .readFileSync("src/page.html", "utf8")
  .replace("/*GAME*/", () => js);
fs.writeFileSync("index.html", html);
