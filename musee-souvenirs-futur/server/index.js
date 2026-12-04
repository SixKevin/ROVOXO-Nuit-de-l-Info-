// Serveur local. `npm run dev` → Vite en middleware (HMR) ; `npm start` → sert dist/.
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createApp } from './app.js';
import { validateData } from './core/validate.js';

// Chargement minimal du .env (sans dépendance)
const envFile = path.resolve('.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const dev = process.argv.includes('--dev');
const port = Number(process.env.PORT || 3000);
const app = createApp();

const errors = validateData();
if (errors.length) console.warn(`⚠ ${errors.length} problème(s) dans les données :\n- ${errors.join('\n- ')}`);

if (dev) {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  const dist = path.resolve('dist');
  app.use(express.static(dist, { maxAge: '1h' })); // sert aussi /litha/ (démo du loader)
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(port, () => {
  console.log(`\n  Musée des Souvenirs du Futur → http://localhost:${port}  (${dev ? 'dev' : 'prod'})`);
  console.log(`  IA Gemini : ${process.env.GEMINI_API_KEY ? 'activée' : 'désactivée (réponses de repli)'}\n`);
});
