// Despliega a producción en Vercel con un número de versión nuevo.
// Uso: npm run deploy
//
// 1. Sube la versión "patch" de package.json (1.0.3 → 1.0.4)
// 2. Escribe "vX.Y.Z · fecha hora" en el pie de tiburon-precios.html
// 3. Ejecuta `vercel --prod --yes`

import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const PKG = "package.json";
const HTML = "tiburon-precios.html";

const pkg = JSON.parse(readFileSync(PKG, "utf8"));
const [major, minor, patch] = pkg.version.split(".").map(Number);
pkg.version = `${major}.${minor}.${patch + 1}`;

const fecha = new Date().toLocaleString("es-ES", {
  timeZone: "Europe/Madrid",
  day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit",
});
const etiqueta = `v${pkg.version} · ${fecha}`;

const html = readFileSync(HTML, "utf8");
const patron = /(<div class="footer" id="version">)[^<]*(<\/div>)/;
if (!patron.test(html)) {
  console.error(`No se encuentra <div class="footer" id="version"> en ${HTML}`);
  process.exit(1);
}

writeFileSync(PKG, JSON.stringify(pkg, null, 2) + "\n");
writeFileSync(HTML, html.replace(patron, `$1${etiqueta}$2`));
console.log(`Versión: ${etiqueta}\n`);

execSync("vercel --prod --yes", { stdio: "inherit" });

console.log(`\nDesplegada ${etiqueta}. Recuerda hacer commit de package.json y ${HTML}.`);
