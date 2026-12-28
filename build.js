import esbuild from "esbuild";
import path from "path";

const args = process.argv.slice(2);
let outDir = "dist"; // valor default

for (const arg of args) {
  if (arg.startsWith("--out=")) {
    outDir = arg.replace("--out=", "");
  }
}

const outFile = path.join(outDir, "versa.js");

esbuild.build({
  entryPoints: ["src/public-api.ts"],
  bundle: true,
  outfile: outFile,
  format: "esm",
  sourcemap: false,
  target: "es2020",
  minify: true
}).then(() => {
  console.log(`✔ Build finalizada: ${outFile}`);
}).catch((err) => {
  console.error(err);
  process.exit(1);
});