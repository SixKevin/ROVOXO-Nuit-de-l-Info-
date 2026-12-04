// Tests automatisés (node:test + jsdom) — lancement : npm test
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body><button id="before">avant</button></body></html>', { pretendToBeVisual: true });
for (const k of ['window', 'document', 'HTMLElement', 'customElements', 'CustomEvent', 'getComputedStyle', 'Node']) globalThis[k] = dom.window[k];
let reduced = false;
dom.window.matchMedia = (q) => ({ matches: q.includes('reduce') ? reduced : false, media: q, addEventListener() {}, removeEventListener() {} });

const { createLithaLoader, LithaCoffeeLoader, DRINKS } = await import('../src/litha-coffee-loader.js');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shadow = (l) => l.shadowRoot;

beforeEach(() => {
  document.querySelectorAll('litha-coffee-loader').forEach((e) => e.remove());
  reduced = false;
});

test("l'élément personnalisé est défini et utilise un Shadow DOM", () => {
  const l = createLithaLoader();
  assert.ok(customElements.get('litha-coffee-loader'));
  assert.ok(l instanceof LithaCoffeeLoader);
  assert.ok(shadow(l).querySelector('[role=dialog]'));
  assert.equal(l.isOpen, false);
});

test('start() ouvre la modale en mode indéterminé', () => {
  const l = createLithaLoader();
  l.start();
  assert.equal(l.isOpen, true);
  assert.equal(l.mode, 'indeterminate');
  const bar = shadow(l).querySelector('[role=progressbar]');
  assert.equal(bar.hasAttribute('aria-valuenow'), false);
  assert.equal(bar.getAttribute('aria-busy'), 'true');
  assert.match(shadow(l).querySelector('.title').textContent, /État en cours/i);
});

test('setProgress() passe en mode déterminé, borne 0..100 et met à jour ARIA', () => {
  const l = createLithaLoader();
  l.start();
  l.setProgress(64);
  assert.equal(l.mode, 'determinate');
  const bar = shadow(l).querySelector('[role=progressbar]');
  assert.equal(bar.getAttribute('aria-valuenow'), '64');
  assert.equal(shadow(l).querySelector('.title').textContent, 'État en cours (64%)');
  assert.equal(shadow(l).querySelector('.pct').textContent, '64%');
  l.setProgress(250);
  assert.equal(l.progress, 100);
  l.setProgress(-5);
  assert.equal(l.progress, 0);
  l.setProgress('abc');
  assert.equal(l.progress, 0);
});

test('stop() affiche « café prêt » puis ferme automatiquement', async () => {
  const l = createLithaLoader({ autoCloseDelay: 30, minVisible: 0 });
  let done = null;
  let closed = false;
  l.addEventListener('litha-done', (e) => { done = e.detail; });
  l.addEventListener('litha-close', () => { closed = true; });
  l.start({ progress: 10 });
  l.stop();
  assert.deepEqual(done, { success: true });
  assert.equal(l.progress, 100);
  assert.match(shadow(l).querySelector('.title').textContent, /Café prêt/);
  assert.match(shadow(l).querySelector('.message').textContent, /prêt/);
  await wait(400);
  assert.equal(closed, true);
  assert.equal(l.isOpen, false);
});

test('autoClose: false garde la modale ouverte ; le bouton la ferme', () => {
  const l = createLithaLoader({ autoClose: false, reducedMotion: 'reduce' });
  l.start();
  l.stop();
  assert.equal(l.isOpen, true);
  shadow(l).querySelector('.btn').click();
  assert.equal(l.isOpen, false);
});

test('anti-clignotement : un chargement plus court que delay ne montre rien', async () => {
  const l = createLithaLoader({ delay: 80 });
  let started = false;
  l.addEventListener('litha-start', () => { started = true; });
  l.start();
  assert.equal(l.isOpen, false);
  await wait(20);
  l.stop();
  await wait(120);
  assert.equal(started, false);
  assert.equal(l.isOpen, false);
});

test('track() suit une promesse avec progression réelle', async () => {
  const l = createLithaLoader({ autoCloseDelay: 10, minVisible: 0, reducedMotion: 'reduce' });
  const seen = [];
  l.addEventListener('litha-progress', (e) => seen.push(e.detail.progress));
  const result = await l.track(async (onProgress) => { onProgress(30); onProgress(80); return 'ok'; });
  assert.equal(result, 'ok');
  assert.deepEqual(seen, [30, 80]);
  assert.equal(l.state, 'done');
});

test('track() signale un échec sans avaler l\'erreur', async () => {
  const l = createLithaLoader({ autoClose: false });
  await assert.rejects(l.track(Promise.reject(new Error('boum'))), /boum/);
  assert.match(shadow(l).querySelector('.message').textContent, /toussé/);
});

test('Échap ferme la modale et le focus revient à l\'élément précédent', async () => {
  const before = document.getElementById('before');
  before.focus();
  const l = createLithaLoader({ reducedMotion: 'reduce' });
  l.start();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(l.isOpen, false);
  assert.equal(document.activeElement, before);
});

test('prefers-reduced-motion : classe « rm » appliquée (animations coupées)', () => {
  reduced = true;
  const l = createLithaLoader();
  l.start();
  assert.ok(shadow(l).querySelector('svg').getAttribute('class').includes('rm'));
});

test('boissons, thème, messages et langue personnalisables', () => {
  const l = createLithaLoader({ drink: 'cappuccino', locale: 'en', theme: { card: '#000000', button: '#123456' }, messages: { loading: ['Hello'] } });
  l.start();
  assert.ok(Number(shadow(l).querySelector('.foam').getAttribute('height')) > 0);
  assert.equal(l.style.getPropertyValue('--litha-card'), '#000000');
  assert.equal(l.style.getPropertyValue('--litha-button'), '#123456');
  assert.equal(shadow(l).querySelector('.btn').textContent, 'Enjoy (Close)');
  assert.equal(shadow(l).querySelector('.message').textContent, 'Hello');
  assert.ok(DRINKS.espresso && DRINKS.long && DRINKS.cappuccino);
});

test('compte à rebours affiché sur le bouton puis fermeture', async () => {
  const l = createLithaLoader({ autoClose: true, autoCloseDelay: 2000, countdown: true, minVisible: 0, reducedMotion: 'reduce' });
  l.start();
  l.stop();
  assert.equal(shadow(l).querySelector('.btn').textContent, 'Déguster (Fermer - 2s)');
  await wait(1100);
  assert.equal(shadow(l).querySelector('.btn').textContent, 'Déguster (Fermer - 1s)');
  await wait(1000);
  assert.equal(l.isOpen, false);
  l.start();
  assert.equal(shadow(l).querySelector('.btn').textContent, 'Déguster (Fermer)');
});

test("l'écran de la machine affiche le pourcentage en chiffres 7 segments", () => {
  const l = createLithaLoader({ autoClose: false });
  // lit l'afficheur : segments allumés de chaque chiffre → caractère
  const MAP = { abcdef: '0', bc: '1', abdeg: '2', abcdg: '3', bcfg: '4', acdfg: '5', acdefg: '6', abc: '7', abcdefg: '8', abcdfg: '9', g: '-', '': ' ' };
  const read = () => [...shadow(l).querySelectorAll('.lcd .digit')]
    .map((d) => MAP[[...d.querySelectorAll('.seg.on')].map((s) => s.dataset.s).sort().join('')]).join('');
  l.start();
  assert.equal(read(), '---');
  l.setProgress(42);
  assert.equal(read(), ' 42');
  l.stop();
  assert.equal(read(), '100');
});

test('onglet caché : animations en pause, reprise au retour', () => {
  const l = createLithaLoader({ autoClose: false });
  let state = 'visible';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  l.start();
  const bd = shadow(l).querySelector('.backdrop');
  assert.equal(bd.classList.contains('paused'), false);
  state = 'hidden'; document.dispatchEvent(new window.Event('visibilitychange'));
  assert.equal(bd.classList.contains('paused'), true);
  state = 'visible'; document.dispatchEvent(new window.Event('visibilitychange'));
  assert.equal(bd.classList.contains('paused'), false);
});

test('show()/hide() sont des alias de start()/stop()', () => {
  const l = createLithaLoader({ autoClose: false });
  l.show();
  assert.equal(l.state, 'loading');
  l.hide();
  assert.equal(l.state, 'done');
});

test('le défilement de la page est bloqué puis restauré', async () => {
  document.documentElement.style.overflow = 'auto';
  const l = createLithaLoader({ reducedMotion: 'reduce' });
  l.start();
  assert.equal(document.documentElement.style.overflow, 'hidden');
  l.close();
  assert.equal(document.documentElement.style.overflow, 'auto');
});

after(() => { document.querySelectorAll('litha-coffee-loader').forEach((e) => e.remove()); dom.window.close(); });
