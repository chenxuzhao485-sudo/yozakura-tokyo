const fs = require("node:fs/promises");
const esbuild = require("esbuild");
const sharp = require("sharp");
async function build() {
  const preview = process.argv.includes("--preview");
  const bundle = await esbuild.build({
    entryPoints: ["src/main.js"],
    bundle: true,
    write: false,
    minify: true,
    define: { PREVIEW: JSON.stringify(preview) },
    plugins: [
      {
        name: "inline-textures",
        setup(api) {
          api.onLoad({ filter: /\.png$/ }, async ({ path }) => {
            const data = await sharp(path)
              .webp({ quality: 91, effort: 3 })
              .toBuffer();
            return {
              contents: "data:image/webp;base64," + data.toString("base64"),
              loader: "text",
            };
          });
        },
      },
    ],
  });
  const icon = await sharp("src/eternal-bloom.png")
    .resize(180, 180)
    .png()
    .toBuffer();
  const html = (await fs.readFile("src/page.html", "utf8")).replaceAll(
    "BLOOM_ICON",
    "data:image/png;base64," + icon.toString("base64"),
  );
  await fs.writeFile(
    preview ? "work/preview.html" : "index.html",
    html.replace("/*GAME*/", () => bundle.outputFiles[0].text),
  );
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
