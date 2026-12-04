// Build : ESM (bundlers), CJS (require), UMD/IIFE (balise <script> / CDN), tous minifiés.
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';

const entry = 'src/litha-coffee-loader.js';
const common = { entryPoints: [entry], bundle: true, minify: true, target: ['es2019'], legalComments: 'inline', logLevel: 'warning' };

await build({ ...common, format: 'esm', outfile: 'dist/litha-coffee-loader.js' });
await build({ ...common, format: 'cjs', outfile: 'dist/litha-coffee-loader.cjs' });
await build({ ...common, format: 'iife', globalName: 'LithaCoffeeLoader', outfile: 'dist/litha-coffee-loader.umd.js',
  footer: { js: 'if(typeof window!=="undefined"){window.createLithaLoader=LithaCoffeeLoader.createLithaLoader;}' } });

for (const f of ['dist/litha-coffee-loader.js', 'dist/litha-coffee-loader.umd.js']) {
  const buf = readFileSync(f);
  console.log(`${f}  ${(buf.length / 1024).toFixed(1)} Ko  (gzip ${(gzipSync(buf).length / 1024).toFixed(1)} Ko)`);
}

// La page de démo charge le bundle depuis son propre dossier (hébergement statique simple)
import { copyFileSync } from 'node:fs';
copyFileSync('dist/litha-coffee-loader.umd.js', 'demo/litha-coffee-loader.umd.js');
console.log('demo/litha-coffee-loader.umd.js copié');
