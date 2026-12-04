// Illustrations SVG de la page « Machine à café » (aucune image externe).
// MachineArt reprend le dessin du paquet @rovoxo/litha-coffee-loader pour un aperçu instantané.
import { DEFAULT_THEME, DRINKS } from '@rovoxo/litha-coffee-loader';
import { THEMES } from './machine.js';

/** Couleurs effectives d'une ambiance (défauts du paquet + surcharges de l'ambiance). */
export function themeColors(theme) {
  return { ...DEFAULT_THEME, ...(THEMES[theme] || {}) };
}


/* Afficheur 7 segments (même dessin que dans le paquet), pour l'aperçu */
const SEGS = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', ' ': '' };
function segPolys(x, y, w = 17, h = 32, t = 3.6) {
  const m = h / 2, k = t / 2;
  const hz = (y0) => `${x + k + 1},${y0} ${x + t + 1},${y0 - k} ${x + w - t - 1},${y0 - k} ${x + w - k - 1},${y0} ${x + w - t - 1},${y0 + k} ${x + t + 1},${y0 + k}`;
  const vt = (x0, y1, y2) => `${x0},${y1 + k + 1} ${x0 + k},${y1 + t + 1} ${x0 + k},${y2 - t - 1} ${x0},${y2 - k - 1} ${x0 - k},${y2 - t - 1} ${x0 - k},${y1 + t + 1}`;
  return { a: hz(y + k), g: hz(y + m), d: hz(y + h - k), f: vt(x + k, y, y + m), b: vt(x + w - k, y, y + m), e: vt(x + k, y + m, y + h), c: vt(x + w - k, y + m, y + h) };
}
function SevenSeg({ value, color = '#FF4B33' }) {
  const text = String(value).padStart(3, ' ');
  const gap = 5, pctW = 15, W = 17, H = 32;
  const total = 3 * W + 3 * gap + pctW;
  const x0 = 127 + (112 - total) / 2, y0 = 97 + (56 - H) / 2, px = x0 + 3 * (W + gap);
  return (
    <g transform={`skewX(-6) translate(${(y0 + H / 2) * 0.105} 0)`} style={{ filter: `drop-shadow(0 0 2.5px ${color})` }}>
      {[0, 1, 2].map((i) => {
        const polys = segPolys(x0 + i * (W + gap), y0);
        const on = SEGS[text[i]] || '';
        return Object.entries(polys).map(([n, pts]) => <polygon key={`${i}${n}`} points={pts} fill={color} opacity={on.includes(n) ? 1 : 0.08} />);
      })}
      <rect x={px} y={y0 + 3} width="5" height="5" rx="1" fill={color} />
      <rect x={px + pctW - 5} y={y0 + H - 8} width="5" height="5" rx="1" fill={color} />
      <polygon points={`${px + pctW - 3},${y0 + 1} ${px + pctW},${y0 + 3} ${px + 3},${y0 + H - 1} ${px},${y0 + H - 3}`} fill={color} />
    </g>
  );
}

const GLASS = 'M134 318 H233 L219 402 Q217 410 209 410 H158 Q150 410 148 402 Z';

/** Aperçu de la machine, fidèle au loader. level : 0..100. */
export function MachineArt({ theme = 'litha', drink = 'espresso', level = 64, steam = true, beans = false, uid = 'prev' }) {
  const c = themeColors(theme);
  const d = DRINKS[drink] || DRINKS.espresso;
  const fill = (level / 100) * d.max;
  const ty = 88 * (1 - fill);
  const foamH = Math.round(88 * fill * d.foam);
  return (
    <svg viewBox="12 62 342 372" className="cafe-machine" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${uid}-glass`}><path d={GLASS} /></clipPath>
        <linearGradient id={`${uid}-body`} x1="0" x2="1">
          <stop offset="0" stopColor="#4C4D4A" stopOpacity=".55" /><stop offset=".12" stopColor={c.machine} />
          <stop offset=".88" stopColor={c.machine} /><stop offset="1" stopColor="#51524F" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`${uid}-chrome`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#F4F5F5" /><stop offset=".5" stopColor="#BFC3C3" /><stop offset="1" stopColor="#8E9392" />
        </linearGradient>
        <linearGradient id={`${uid}-tray`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#E9EBEB" /><stop offset="1" stopColor={c.metal} />
        </linearGradient>
        <linearGradient id={`${uid}-coffee`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={d.light} /><stop offset="1" stopColor={d.coffee} />
        </linearGradient>
      </defs>
      {beans && (
        <g className="cafe-beans">
          <ellipse cx="150" cy="70" rx="5" ry="3.4" fill="#5b3620" /><ellipse cx="215" cy="66" rx="5" ry="3.4" fill="#6b4026" /><ellipse cx="183" cy="62" rx="5" ry="3.4" fill="#4a2a17" />
        </g>
      )}
      <path d="M62 116 H304 Q334 116 337 148 L344 402 H22 L29 148 Q32 116 62 116 Z" fill={c.machine} stroke={c.outline} strokeWidth="3.5" />
      <path d="M62 116 H304 Q334 116 337 148 L344 402 H22 L29 148 Q32 116 62 116 Z" fill={`url(#${uid}-body)`} />
      <path d="M96 176 V100 Q96 80 116 80 H250 Q270 80 270 100 V176 Z" fill={c.machineShade} stroke={c.outline} strokeWidth="3.5" />
      <rect x="103" y="90" width="9" height="34" rx="3" fill="#232422" /><rect x="254" y="90" width="9" height="34" rx="3" fill="#232422" />
      <rect x="120" y="90" width="126" height="70" rx="7" fill="#141514" />
      <rect x="127" y="97" width="112" height="56" rx="4" fill="#1C1E1D" />
      <SevenSeg value={level} />
      <circle cx="301" cy="150" r="14" fill="#2B2C2A" stroke={c.outline} strokeWidth="3" />
      <line x1="301" y1="150" x2="301" y2="141" stroke="#9A9F9D" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M146 176 H221 V248 Q221 256 213 256 H154 Q146 256 146 248 Z" fill="#323331" />
      <path d="M76 402 V266 Q76 250 92 250 H274 Q290 250 290 266 V402 Z" fill="#292A28" />
      <rect x="151" y="168" width="65" height="72" rx="15" fill="#2C2D2B" stroke={c.outline} strokeWidth="3" />
      <circle cx="183.5" cy="202" r="27" fill="#fff" />
      <circle cx="183.5" cy="202" r="24" fill="none" stroke={c.accent} strokeWidth="2.2" />
      <text x="182" y="203" textAnchor="middle" fill={c.accent} style={{ font: "italic 700 16px 'Segoe Script', 'Brush Script MT', Georgia, cursive" }}>Litha</text>
      <rect x="160" y="211" width="47" height="10" rx="2" fill={c.accent} />
      <text x="183.5" y="218.6" textAnchor="middle" fill="#fff" style={{ font: '700 6.4px system-ui, sans-serif', letterSpacing: '.14em' }}>ESPRESSO</text>
      <rect x="172" y="240" width="23" height="18" rx="3" fill="#262725" />
      <rect x="158" y="256" width="51" height="10" rx="4" fill={`url(#${uid}-chrome)`} stroke={c.outline} strokeWidth="2" />
      <path d="M164 264 V284 Q164 288 168 288 H170 Q174 288 174 284 V264" fill={`url(#${uid}-chrome)`} stroke={c.outline} strokeWidth="2" />
      <path d="M193 264 V284 Q193 288 197 288 H199 Q203 288 203 284 V264" fill={`url(#${uid}-chrome)`} stroke={c.outline} strokeWidth="2" />
      <path d="M30 400 H336 Q350 400 350 412 V416 H16 V412 Q16 400 30 400 Z" fill={`url(#${uid}-tray)`} stroke={c.outline} strokeWidth="3" />
      <rect x="44" y="402" width="278" height="9" rx="2" fill="#2A2B29" />
      <path d="M16 416 H350 V422 Q350 430 342 430 H24 Q16 430 16 422 Z" fill="#9A9E9E" stroke={c.outline} strokeWidth="3" />
      {level > 0 && level < 100 && (
        <g stroke={d.coffee} strokeWidth="2.6" strokeLinecap="round"><line x1="169" y1="290" x2="169" y2="398" /><line x1="198" y1="290" x2="198" y2="398" /></g>
      )}
      {steam && (
        <g className="cafe-steam" fill="none" stroke="#E2DED7" strokeWidth="5" strokeLinecap="round">
          <path d="M140 316 c-10 -10 10 -18 0 -30 c-8 -10 6 -15 0 -26" /><path d="M228 316 c10 -10 -10 -18 0 -30 c8 -10 -6 -15 0 -26" />
        </g>
      )}
      <g clipPath={`url(#${uid}-glass)`}>
        <rect x="128" y="312" width="112" height="104" fill="rgba(255,255,255,.12)" />
        <g className="cafe-liquid" style={{ transform: `translateY(${ty.toFixed(1)}px)` }}>
          <rect x="128" y="320" width="112" height="96" fill={`url(#${uid}-coffee)`} />
          {foamH > 0 && <rect x="128" y="320" width="112" height={foamH} fill="#F1E6D2" />}
          <rect x="128" y="320" width="112" height="7" fill={d.crema} />
        </g>
      </g>
      <path d={GLASS} fill="none" stroke="#F2F3F2" strokeWidth="3.2" />
      <path d="M142 326 L151 396" stroke="rgba(255,255,255,.6)" strokeWidth="3.5" strokeLinecap="round" />
      <text x="183.5" y="374" textAnchor="middle" fill="#fff" stroke="rgba(0,0,0,.35)" strokeWidth="2" paintOrder="stroke" style={{ font: '600 17px system-ui, sans-serif' }}>{level}%</text>
    </svg>
  );
}

/** Illustration d'une boisson pour les cartes de choix. */
export function CupArt({ drink }) {
  const d = DRINKS[drink] || DRINKS.espresso;
  if (drink === 'cappuccino') {
    return (
      <svg viewBox="0 0 120 100" className="cafe-cup" aria-hidden="true" focusable="false">
        <ellipse cx="60" cy="86" rx="46" ry="8" fill="#D9D3C8" />
        <path d="M24 34 H96 L90 74 Q88 84 76 84 H44 Q32 84 30 74 Z" fill="#FFFFFF" stroke="#2B2925" strokeWidth="3" />
        <path d="M96 42 Q112 44 110 56 Q108 68 92 66" fill="none" stroke="#2B2925" strokeWidth="3" />
        <ellipse cx="60" cy="35" rx="35" ry="7" fill="#EFE2CC" stroke="#2B2925" strokeWidth="2.5" />
        <path d="M60 41 c-6 -4 -10 -8 -6 -11 c3 -2 6 0 6 2 c0 -2 3 -4 6 -2 c4 3 0 7 -6 11 z" fill="#A8693A" />
        <path d="M44 24 c-4 -5 4 -8 0 -14 M76 24 c4 -5 -4 -8 0 -14" fill="none" stroke="#CFC8BC" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  const tall = drink === 'long';
  const top = tall ? 14 : 38;
  const level = tall ? 0.9 : 0.75;
  const h = 84 - top;
  const ly = 84 - h * level;
  return (
    <svg viewBox="0 0 120 100" className="cafe-cup" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`cup-${drink}`}><path d={`M${tall ? 34 : 30} ${top} H${tall ? 86 : 90} L${tall ? 80 : 82} 80 Q79 86 73 86 H47 Q41 86 40 80 Z`} /></clipPath>
        <linearGradient id={`cupg-${drink}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={d.light} /><stop offset="1" stopColor={d.coffee} /></linearGradient>
      </defs>
      <ellipse cx="60" cy="90" rx="38" ry="6" fill="#D9D3C8" />
      <g clipPath={`url(#cup-${drink})`}>
        <rect x="20" y={ly} width="80" height="100" fill={`url(#cupg-${drink})`} />
        <rect x="20" y={ly} width="80" height="5" fill={d.crema} />
      </g>
      <path d={`M${tall ? 34 : 30} ${top} H${tall ? 86 : 90} L${tall ? 80 : 82} 80 Q79 86 73 86 H47 Q41 86 40 80 Z`} fill="none" stroke="#2B2925" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${tall ? 40 : 37} ${top + 6} L${tall ? 45 : 43} 78`} stroke="rgba(255,255,255,.75)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Miniature de la carte modale dans une ambiance donnée. */
export function CardArt({ theme }) {
  const c = themeColors(theme);
  return (
    <svg viewBox="0 0 120 150" className="cafe-cardart" aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="112" height="142" rx="12" fill={c.card} stroke="rgba(0,0,0,.18)" strokeWidth="1.5" />
      <rect x="34" y="14" width="52" height="5" rx="2.5" fill={c.muted} opacity=".7" />
      <path d="M30 40 H90 Q98 40 98 48 L100 104 H20 L22 48 Q22 40 30 40 Z" fill={c.machine} />
      <rect x="44" y="30" width="32" height="22" rx="4" fill={c.machineShade} />
      <rect x="49" y="34" width="22" height="12" rx="2" fill="#141514" />
      <circle cx="60" cy="62" r="7" fill="#fff" stroke={c.accent} strokeWidth="2" />
      <path d="M50 78 H70 L67 98 H53 Z" fill="#B87A3E" stroke="#fff" strokeWidth="1.5" />
      <rect x="16" y="100" width="88" height="6" rx="2" fill={c.metal} />
      <rect x="34" y="114" width="52" height="5" rx="2.5" fill={c.text} opacity=".8" />
      <rect x="16" y="126" width="88" height="13" rx="5" fill={c.button} />
    </svg>
  );
}

/** Pictogrammes des options. */
export function OptionIcon({ name }) {
  const common = { width: 44, height: 44, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };
  switch (name) {
    case 'autoClose':
      return <svg {...common}><circle cx="24" cy="26" r="15" /><path d="M24 17 V26 L30 30" /><path d="M19 6 H29" /><path d="M38 12 L41 9" /></svg>;
    case 'humor':
      return <svg {...common}><path d="M8 10 H40 V32 H22 L13 39 V32 H8 Z" /><circle cx="18" cy="20" r="1.6" fill="currentColor" /><circle cx="30" cy="20" r="1.6" fill="currentColor" /><path d="M17 25 Q24 30 31 25" /></svg>;
    case 'steam':
      return <svg {...common}><path d="M16 40 c-6 -6 6 -10 0 -18 c-4 -6 4 -9 0 -15" /><path d="M32 40 c6 -6 -6 -10 0 -18 c4 -6 -4 -9 0 -15" /></svg>;
    case 'beans':
      return <svg {...common}><ellipse cx="16" cy="18" rx="8" ry="5.5" transform="rotate(-30 16 18)" /><path d="M11 22 Q16 17 21 14" /><ellipse cx="32" cy="32" rx="8" ry="5.5" transform="rotate(25 32 32)" /><path d="M26 30 Q32 32 38 34" /></svg>;
    case 'sound':
      return <svg {...common}><path d="M8 19 H15 L24 11 V37 L15 29 H8 Z" /><path d="M30 18 Q34 24 30 30" /><path d="M35 13 Q43 24 35 35" /></svg>;
    case 'always':
      return <svg {...common}><rect x="10" y="6" width="28" height="30" rx="5" /><path d="M18 36 V40 H30 V36" /><path d="M20 22 H28 L27 30 H21 Z" fill="currentColor" stroke="none" /><path d="M6 44 H42" /></svg>;
    case 'memories':
      return <svg {...common}><path d="M10 8 H32 L38 14 V40 H10 Z" /><path d="M32 8 V14 H38" /><path d="M16 22 H32 M16 28 H32 M16 34 H26" /></svg>;
    case 'never':
      return <svg {...common}><path d="M6 24 H42" strokeWidth="5" opacity=".35" /><path d="M6 24 H22" strokeWidth="5" /></svg>;
    default:
      return null;
  }
}
