// Despliega a producción en Vercel con un número de versión nuevo.
// Uso: npm run deploy
//
// 1. Sube la versión "patch" de package.json (1.0.3 → 1.0.4)
// 2. Escribe "vX.Y.Z · fecha hora" en el pie de tiburon-precios.html
// 3. Ejecuta `vercel --prod --yes` (si falla, deshace el cambio de versión)
// 4. Hace commit de package.json y del HTML y los sube con git push

import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const PKG = "package.json";
const HTML = "tiburon-precios.html";

const pkgOriginal = readFileSync(PKG, "utf8");
const pkg = JSON.parse(pkgOriginal);
const versionAnterior = pkg.version;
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

try {
  execSync("vercel --prod --yes", { stdio: "inherit" });
} catch {
  // El despliegue falló: deja la versión como estaba
  writeFileSync(PKG, pkgOriginal);
  writeFileSync(HTML, html);
  console.error(`\nEl despliegue ha fallado. Se mantiene la versión v${versionAnterior}.`);
  process.exit(1);
}

// Guarda la nueva versión en git (solo estos dos ficheros) y la sube
execSync(`git add ${PKG} ${HTML}`, { stdio: "inherit" });
execSync(`git commit -m "chore: desplegar v${pkg.version}"`, { stdio: "inherit" });
execSync("git push", { stdio: "inherit" });

console.log(`\nDesplegada y subida a GitHub: ${etiqueta}`);
