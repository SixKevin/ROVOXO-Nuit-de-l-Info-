// Mode 2046 : séquence de saut temporel (champ d'étoiles en hyperespace, compteur d'années,
// console de bord), puis interface « HUD » tant que le site reste en 2046.
// Déclenché par le Konami code (↑↑↓↓←→←→BA) ou 5 tapotements rapides sur le logo (mobile).
import { useEffect, useRef, useState } from 'react';
import { isFuture, requestFuture, useFuture } from '../lib/future.js';
import { toast } from '../lib/secret.js';
import { useI18n } from '../i18n/index.jsx';
import { useReducedMotion } from '../hooks/usePrefs.jsx';

const WARP_IN_MS = 2600;
const WARP_OUT_MS = 1500;

const LINES = {
  fr: {
    in: ['> Initialisation du saut temporel…', '> Calibrage du flux chronologique : OK', '> Compensation des paradoxes : 98,7 %', '> Destination verrouillée : 2046'],
    out: ['> Rembobinage temporel…', '> Désactivation du flux : OK', '> Retour au présent : 2026'],
    hud: 'Chrono-sync', back: 'Revenir en 2026', welcome: 'Bienvenue en 2046. Pour rentrer : refaites le code ou « Revenir en 2026 ».', bye: 'Retour en 2026. Le futur vous attend.'
  },
  en: {
    in: ['> Initialising time jump…', '> Calibrating chronological flow: OK', '> Paradox compensation: 98.7%', '> Destination locked: 2046'],
    out: ['> Rewinding time…', '> Flow disengaged: OK', '> Back to the present: 2026'],
    hud: 'Chrono-sync', back: 'Back to 2026', welcome: 'Welcome to 2046. To return: enter the code again or press « Back to 2026 ».', bye: 'Back to 2026. The future is waiting for you.'
  }
};

/* ── Son : un balayage de synthé, joué seulement après une action de l'utilisateur ── */
function whoosh(up) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const dur = up ? 1.9 : 1.1;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.07, now + 0.15);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(ctx.destination);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(up ? 400 : 3000, now);
    filter.frequency.exponentialRampToValueAtTime(up ? 4000 : 300, now + dur);
    filter.connect(master);
    [0, 7].forEach((detune) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.detune.value = detune * 10;
      osc.frequency.setValueAtTime(up ? 70 : 900, now);
      osc.frequency.exponentialRampToValueAtTime(up ? 1100 : 60, now + dur);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur);
    });
    setTimeout(() => ctx.close(), (dur + 0.3) * 1000);
  } catch { /* audio indisponible */ }
}

/* ── Champ d'étoiles en hyperespace ── */
function Starfield({ mode }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;
    const resize = () => { w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr; };
    resize();
    const stars = Array.from({ length: 520 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() }));
    const start = performance.now();
    const total = mode === 'in' ? WARP_IN_MS : WARP_OUT_MS;
    let raf;
    const frame = (t) => {
      const p = Math.min(1, (t - start) / total);
      // vitesse : accélère jusqu'au saut puis freine (aller) ; recul rapide (retour)
      const speed = mode === 'in' ? 0.002 + Math.pow(Math.sin(Math.PI * Math.min(p * 1.1, 1)), 2) * 0.06 : -0.045 * Math.sin(Math.PI * p);
      ctx.fillStyle = 'rgba(2, 3, 10, 0.35)';
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, scale = Math.max(w, h) * 0.6;
      for (const s of stars) {
        const z0 = s.z;
        s.z -= speed;
        if (s.z <= 0.02) { s.z = 1; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; continue; }
        if (s.z > 1) { s.z = 0.03; continue; }
        const x1 = cx + (s.x / z0) * scale * 0.25, y1 = cy + (s.y / z0) * scale * 0.25;
        const x2 = cx + (s.x / s.z) * scale * 0.25, y2 = cy + (s.y / s.z) * scale * 0.25;
        const hue = mode === 'in' ? 185 + (1 - s.z) * 120 : 300 - (1 - s.z) * 110;
        ctx.strokeStyle = `hsla(${hue}, 100%, ${70 + (1 - s.z) * 25}%, ${0.35 + (1 - s.z) * 0.65})`;
        ctx.lineWidth = (1 - s.z) * 2.6 * dpr + 0.4;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [mode]);
  return <canvas ref={ref} className="warp__stars" />;
}

/* ── Écran de saut ── */
function Warp({ mode, lang }) {
  const [year, setYear] = useState(mode === 'in' ? 2026 : 2046);
  const [shown, setShown] = useState(0);
  const lines = LINES[lang][mode];
  useEffect(() => {
    const total = mode === 'in' ? WARP_IN_MS : WARP_OUT_MS;
    const start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / (total * 0.75));
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setYear(Math.round(mode === 'in' ? 2026 + 20 * eased : 2046 - 20 * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const timers = lines.map((_, i) => setTimeout(() => setShown(i + 1), (i * total * 0.7) / lines.length));
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`warp warp--${mode}`} aria-hidden="true">
      <Starfield mode={mode} />
      <div className="warp__console">
        <p className="warp__label">{mode === 'in' ? 'T + 20' : 'T − 20'}</p>
        <p className="warp__year" data-text={year}>{year}</p>
        <div className="warp__bar"><span /></div>
        <ul className="warp__lines">
          {lines.slice(0, shown).map((l) => <li key={l}>{l}</li>)}
        </ul>
      </div>
      <div className="warp__flash" />
    </div>
  );
}

/* ── Interface de bord affichée en 2046 ── */
function Hud({ lang }) {
  const [now, setNow] = useState(() => new Date());
  const [sync, setSync] = useState(98.7);
  useEffect(() => {
    const id = setInterval(() => { setNow(new Date()); setSync(97 + Math.random() * 2.9); }, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear() + 20} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const L = LINES[lang];
  return (
    <div className="hud" role="region" aria-label="2046">
      <span className="hud__dot" aria-hidden="true" />
      <span className="hud__item" aria-hidden="true">{L.hud}</span>
      <span className="hud__item hud__clock" aria-hidden="true">{stamp}</span>
      <span className="hud__item" aria-hidden="true">Ψ {sync.toFixed(1).replace('.', lang === 'fr' ? ',' : '.')} %</span>
      <button type="button" className="hud__back" onClick={() => requestFuture(false)}>⏏ {L.back}</button>
    </div>
  );
}

/* ── Halo qui suit la souris ── */
function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia?.('(pointer: fine)').matches) return;
    const move = (e) => { if (ref.current) ref.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
}

export default function Future2046() {
  const { lang } = useI18n();
  const L = LINES[lang] || LINES.fr;
  const future = useFuture();
  const reduce = useReducedMotion();
  const [warp, setWarp] = useState(null); // 'in' | 'out' | null
  const busy = useRef(false);
  const ref = useRef({ reduce, L });
  ref.current = { reduce, L };

  // Saut demandé (Konami, logo, bouton du HUD)
  useEffect(() => {
    const timers = [];
    const onRequest = (e) => {
      const on = e.detail?.on ?? !isFuture();
      if (busy.current || on === isFuture()) return;
      const { reduce: r, L: l } = ref.current;
      const apply = () => {
        if (on) document.documentElement.setAttribute('data-theme', '2046');
        else document.documentElement.removeAttribute('data-theme');
      };
      if (r) { apply(); toast(on ? l.welcome : l.bye); return; }
      busy.current = true;
      whoosh(on);
      setWarp(on ? 'in' : 'out');
      const total = on ? WARP_IN_MS : WARP_OUT_MS;
      timers.push(setTimeout(apply, total * 0.72));
      timers.push(setTimeout(() => { setWarp(null); busy.current = false; toast(on ? l.welcome : l.bye); }, total));
    };
    window.addEventListener('msf:future', onRequest);
    return () => { window.removeEventListener('msf:future', onRequest); timers.forEach(clearTimeout); };
  }, []);

  // Mobile : 5 tapotements rapides sur le logo
  useEffect(() => {
    let taps = [];
    const onClick = (e) => {
      if (!e.target.closest?.('.brand')) return;
      const t = Date.now();
      taps = [...taps.filter((x) => t - x < 2000), t];
      if (taps.length >= 5) { taps = []; requestFuture(); }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      {warp && <Warp mode={warp} lang={lang === 'en' ? 'en' : 'fr'} />}
      {future && <Hud lang={lang === 'en' ? 'en' : 'fr'} />}
      {future && !reduce && <CursorGlow />}
    </>
  );
}
