import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MUSEUM_HALLS,
  WHEEL_ORDER,
  pocketColor,
  hallOfNumber,
  hallLabel,
  betMatches,
  betLabel,
  settleRoulette,
  sumBets,
  fetchAICroupierInsight,
  playCasinoSound,
  startCasinoLoop,
} from '../casinoEngine.js';
import { Chip } from '../ui.jsx';
import { useCasinoT } from '../i18n.js';
import Icon from '../../../components/Icon.jsx';

const STEP = 360 / WHEEL_ORDER.length;
const SPIN_MS = 5200;
const ROWS = [
  [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
  [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
  [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],
];

const polar = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
};
const wedge = (r1, r2, a0, a1) => {
  const [x1, y1] = polar(r2, a0);
  const [x2, y2] = polar(r2, a1);
  const [x3, y3] = polar(r1, a1);
  const [x4, y4] = polar(r1, a0);
  return `M${x1} ${y1} A${r2} ${r2} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`;
};
/** Vrai si l'écran est étroit (téléphone) : le tapis passe à la verticale. */
function useNarrow(query = '(max-width: 700px)') {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setNarrow(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return narrow;
}

/**
 * Position de chaque case sur le tapis.
 * Horizontal (PC) : zéro à gauche, 12 colonnes de numéros, 2:1 à droite, douzaines / chances / salles dessous.
 * Vertical (téléphone) : zéro en haut, 12 lignes de 3 numéros, 2:1 en bas, douzaines et chances à gauche, salles à droite
 * (chaque salle couvre exactement 2 lignes de numéros).
 */
const POS = {
  h: {
    zero: () => ({ gridColumn: 1, gridRow: '1 / span 3' }),
    num: (n) => ({ gridColumn: Math.ceil(n / 3) + 1, gridRow: 3 - ((n - 1) % 3) }),
    col: (k) => ({ gridColumn: 14, gridRow: 4 - k }),
    dz: (k) => ({ gridColumn: `${2 + (k - 1) * 4} / span 4`, gridRow: 4 }),
    simple: (i) => ({ gridColumn: `${2 + i * 2} / span 2`, gridRow: 5 }),
    hall: (i) => ({ gridColumn: `${2 + i * 2} / span 2`, gridRow: 6 }),
  },
  v: {
    zero: () => ({ gridColumn: '3 / span 3', gridRow: 1 }),
    num: (n) => ({ gridColumn: ((n - 1) % 3) + 3, gridRow: Math.ceil(n / 3) + 1 }),
    col: (k) => ({ gridColumn: k + 2, gridRow: 14 }),
    dz: (k) => ({ gridColumn: 1, gridRow: `${2 + (k - 1) * 4} / span 4` }),
    simple: (i) => ({ gridColumn: 2, gridRow: `${2 + i * 2} / span 2` }),
    hall: (i) => ({ gridColumn: 6, gridRow: `${2 + i * 2} / span 2` }),
  },
};

const chipFor = (amount) => (amount >= 100 ? 100 : amount >= 50 ? 50 : amount >= 25 ? 25 : amount >= 10 ? 10 : 5);

/** Roue : fixe (cuvette), tournante (cases) et bille. */
function Wheel({ wheelAngle, ballAngle, landed, winning, label }) {
  return (
    <svg className="wheel" viewBox="0 0 400 400" role="img" aria-label={label} focusable="false">
      <circle cx="200" cy="200" r="196" className="wheel__rim" />
      <circle cx="200" cy="200" r="186" className="wheel__rim-in" />
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = polar(176, i * 30 + 15);
        return <rect key={i} x={x - 4} y={y - 4} width="8" height="8" className="wheel__stud" transform={`rotate(45 ${x} ${y})`} />;
      })}
      <circle cx="200" cy="200" r="166" className="wheel__bowl" />
      <circle cx="200" cy="200" r="150" className="wheel__track" />

      <g className="wheel__spin" style={{ transform: `rotate(${wheelAngle}deg)` }}>
        {WHEEL_ORDER.map((n, i) => {
          const c = i * STEP;
          const color = pocketColor(n);
          const hall = hallOfNumber(n);
          const [tx, ty] = polar(134, c);
          const [dx, dy] = polar(146, c);
          return (
            <g key={n} className={`pocket pocket--${color}${winning === n ? ' is-hit' : ''}`}>
              <path d={wedge(112, 152, c - STEP / 2, c + STEP / 2)} className="pocket__bg" />
              {hall && <circle cx={dx} cy={dy} r="2.6" className="pocket__hall" style={{ fill: `var(${hall.accent})` }} />}
              <text x={tx} y={ty} className="pocket__num" transform={`rotate(${c} ${tx} ${ty})`} textAnchor="middle" dominantBaseline="central">
                {n}
              </text>
            </g>
          );
        })}
        <circle cx="200" cy="200" r="112" className="wheel__cone" />
        <circle cx="200" cy="200" r="86" className="wheel__cone-in" />
        {[0, 90, 180, 270].map((a) => {
          const [x, y] = polar(70, a);
          return <line key={a} x1="200" y1="200" x2={x} y2={y} className="wheel__spoke" />;
        })}
        {[0, 90, 180, 270].map((a) => {
          const [x, y] = polar(70, a);
          return <circle key={a} cx={x} cy={y} r="6" className="wheel__knob" />;
        })}
        <circle cx="200" cy="200" r="16" className="wheel__hub" />
        <circle cx="200" cy="200" r="6" className="wheel__hub-dot" />
      </g>

      <g className="wheel__ball-orbit" style={{ transform: `rotate(${ballAngle}deg)` }}>
        <circle cx="200" cy="44" r="6.5" className={`wheel__ball${landed ? ' is-landed' : ''}`} />
      </g>
      <path d="M200 8l8 14h-16z" className="wheel__pointer" />
    </svg>
  );
}

function Cell({ id, bets, hit, className = '', style, label, children, onPlace, disabled, withBet, chipSize = 'sm' }) {
  const amount = bets[id];
  return (
    <button
      type="button"
      className={`rb-cell ${className}${amount ? ' has-bet' : ''}${hit ? ' is-win' : ''}`}
      style={style}
      onClick={() => onPlace(id)}
      disabled={disabled}
      aria-label={`${label}${amount ? withBet(amount) : ''}`}
    >
      {children}
      {amount > 0 && (
        <span className="rb-cell__chip">
          <Chip value={chipFor(amount)} size={chipSize} text={amount} />
        </span>
      )}
    </button>
  );
}

export default function Roulette({ ctx }) {
  const { tokens, setTokens, bet, muted, say, bump, unlock, reduced, setOnTable, celebrate } = ctx;
  const { t, lang } = useCasinoT();
  const narrow = useNarrow();
  const P = narrow ? POS.v : POS.h;
  const [bets, setBets] = useState({});
  const [lastBets, setLastBets] = useState({});
  const [wheelAngle, setWheelAngle] = useState(0);
  const [ballAngle, setBallAngle] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | spinning | landed
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [outcome, setOutcome] = useState(null);
  const timers = useRef([]);
  const stopLoop = useRef(() => {});
  const betsRef = useRef({});
  betsRef.current = bets;

  const staked = sumBets(bets);
  const spinning = phase === 'spinning' || phase === 'landed';
  const lastTotal = sumBets(lastBets);

  // Le casino sait combien de jetons sont posés (pas de recharge gratuite pendant une mise).
  useEffect(() => { setOnTable(spinning ? Math.max(staked, 1) : staked); }, [staked, spinning, setOnTable]);

  // Quitter la table pendant une mise non jouée : les jetons reviennent au joueur.
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      stopLoop.current();
      const left = sumBets(betsRef.current);
      if (left > 0) setTokens((v) => v + left);
      setOnTable(0);
    },
    [setTokens, setOnTable]
  );

  const colorWord = (n) => (pocketColor(n) === 'red' ? t('rl.amber') : t('rl.night'));

  const place = (key) => {
    if (spinning) return;
    if (tokens < bet) {
      say(t('rl.noFunds'));
      return;
    }
    playCasinoSound('chip', muted);
    setTokens((v) => v - bet);
    setBets((b) => ({ ...b, [key]: (b[key] || 0) + bet }));
    setOutcome(null);
  };

  const clear = () => {
    if (spinning || !staked) return;
    playCasinoSound('chip', muted);
    setTokens((v) => v + staked);
    setBets({});
  };

  const repeatLast = () => {
    if (spinning || !lastTotal || tokens < lastTotal || staked) return;
    playCasinoSound('chip', muted);
    setTokens((v) => v - lastTotal);
    setBets(lastBets);
    setOutcome(null);
  };

  // Mode aléatoire : pose le jeton choisi sur une case tirée au hasard.
  const randomBet = () => {
    if (spinning) return;
    const keys = [
      ...Array.from({ length: 37 }, (_, n) => `n:${n}`),
      'col:1', 'col:2', 'col:3', 'dz:1', 'dz:2', 'dz:3',
      'rb:red', 'rb:black', 'eo:even', 'eo:odd', 'mp:low', 'mp:high',
      ...MUSEUM_HALLS.map((h) => `hall:${h.id}`),
    ];
    const key = keys[Math.floor(Math.random() * keys.length)];
    if (tokens < bet) { say(t('rl.noFunds')); return; }
    place(key);
    say(t('rl.randomSay', { l: betLabel(key, lang) }));
  };

  // Double chaque mise posée sur le tapis (si le solde le permet).
  const doubleBets = () => {
    if (spinning || !staked || tokens < staked) return;
    playCasinoSound('chip', muted);
    setTokens((v) => v - staked);
    setBets((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v * 2])));
  };

  const spin = () => {
    if (spinning) return;
    if (!staked) {
      say(t('rl.placeFirst'));
      return;
    }
    playCasinoSound('spin', muted);
    const n = Math.floor(Math.random() * 37);
    const idx = WHEEL_ORDER.indexOf(n);
    const curMod = ((wheelAngle % 360) + 360) % 360;
    const target = (((-idx * STEP) % 360) + 360) % 360;
    const delta = (target - curMod + 360) % 360;

    setResult(null);
    setOutcome(null);
    setPhase('spinning');
    setWheelAngle(wheelAngle + 360 * 5 + delta);
    setBallAngle(ballAngle - 360 * 8);

    const wait = reduced ? 150 : SPIN_MS;
    // bille qui roule dans la cuvette, puis qui rebondit dans les cases
    stopLoop.current = startCasinoLoop('wheel', muted, wait);
    const placed = bets;
    const tickEvery = reduced ? 0 : 380;
    if (tickEvery) for (let x = tickEvery; x < wait - 900; x += tickEvery + x / 12) timers.current.push(setTimeout(() => playCasinoSound('tick', muted), x));
    timers.current.push(setTimeout(() => {
      setPhase('landed');
      stopLoop.current();
      playCasinoSound('ballDrop', muted);
    }, Math.max(0, wait - 600)));
    timers.current.push(
      setTimeout(async () => {
        const { returned, staked: total, winning } = settleRoulette(placed, n);
        betsRef.current = {};
        setResult(n);
        setHistory((h) => [n, ...h].slice(0, 12));
        setLastBets(placed);
        setBets({});
        setPhase('idle');
        setOutcome({ n, returned, staked: total, winning });
        const hall = hallOfNumber(n);
        const jackpot = n === 0 && placed['n:0'];
        if (returned > 0) {
          playCasinoSound('win', muted);
          setTokens((v) => v + returned);
          bump(true);
          if (winning.some((k) => k.startsWith('n:'))) celebrate?.(); // plein gagnant = 35 pour 1
          unlock(hall ? hall.id : 'espace');
        } else {
          bump(false);
          playCasinoSound('lose', muted);
        }
        const net = returned - total;
        const netTxt = `${net >= 0 ? '+' : '−'}${Math.abs(net)}`;
        const head = t('rl.head', { n, color: n === 0 ? '' : colorWord(n), hall: hall ? hallLabel(hall, lang) : '' });
        say(`${head} ${returned > 0 ? t('rl.back', { r: returned, net: netTxt }) : t('rl.lost', { n: total })}`);
        const msg = await fetchAICroupierInsight({
          game: 'Roulette',
          outcome: jackpot ? 'jackpot' : returned > 0 ? 'win' : 'lose',
          hall: hall ? hall.id : 'espace',
          streak: 0,
          lang,
        });
        say(`${head} ${t('rl.net', { net: netTxt })} ${msg}`.replace(/\s+/g, ' ').trim());
      }, wait)
    );
  };

  const hit = (key) => result !== null && phase === 'idle' && outcome && betMatches(key, result);
  const hitNum = (n) => result === n && phase === 'idle';

  const numberCells = useMemo(
    () => ROWS.flat().sort((a, b) => a - b).map((n) => ({ n, color: pocketColor(n), hall: hallOfNumber(n) })),
    []
  );

  const common = { bets, onPlace: place, disabled: spinning, withBet: (n) => t('rl.withBet', { n }), chipSize: narrow ? 'xs' : 'sm' };
  const legend = t('rl.legend');

  return (
    <div className="roulette">
      <div className="roulette__wheel-col">
        <div className="wheel-wrap">
          <Wheel wheelAngle={wheelAngle} ballAngle={ballAngle} landed={phase !== 'spinning'} winning={result} label={t('rl.wheel')} />
          <div className={`wheel-result${result !== null && phase === 'idle' ? ' is-shown' : ''}`} aria-hidden={result === null}>
            {result !== null && (
              <>
                <span className={`wheel-result__n wheel-result__n--${pocketColor(result)}`}>{result}</span>
                <span className="wheel-result__t">{hallOfNumber(result) ? hallLabel(hallOfNumber(result), lang) : t('rl.singularity')}</span>
              </>
            )}
          </div>
        </div>

        <div className="history" aria-label={t('rl.history')}>
          <span className="history__title">{t('rl.history')}</span>
          <ol className="history__list" role="list">
            {history.length === 0 && <li className="history__empty">—</li>}
            {history.map((n, i) => (
              <li key={`${n}-${i}`} className={`history__n history__n--${pocketColor(n)}`}>{n}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="roulette__table">
        <div className="table-felt rb-scroll" tabIndex={0} role="group" aria-label={t('rl.felt')}>
          <div className={`rb${narrow ? ' rb--v' : ''}`}>
            <Cell id="n:0" {...common} label={t('rl.zero')} hit={hit('n:0')} className="rb-cell--zero" style={P.zero()}>
              <span className="rb-zero"><span>0</span><small>2046</small></span>
            </Cell>

            {numberCells.map(({ n, color, hall }) => (
              <Cell
                key={n}
                id={`n:${n}`}
                {...common}
                hit={hitNum(n) || hit(`n:${n}`)}
                className={`rb-cell--num rb-cell--${color}`}
                style={{ ...P.num(n), '--hall': `var(${hall.accent})` }}
                label={t('rl.num', { n, color: colorWord(n), hall: hallLabel(hall, lang) })}
              >
                <span className="rb-num">{n}</span>
              </Cell>
            ))}

            {[3, 2, 1].map((k) => (
              <Cell key={k} id={`col:${k}`} {...common} hit={hit(`col:${k}`)} className="rb-cell--out" style={P.col(k)} label={t('rl.col', { k })}>
                <span className="rb-out">2<small>:1</small></span>
              </Cell>
            ))}

            {[1, 2, 3].map((k) => (
              <Cell key={k} id={`dz:${k}`} {...common} hit={hit(`dz:${k}`)} className="rb-cell--out rb-cell--dz" style={P.dz(k)} label={t('rl.dz', { k, a: (k - 1) * 12 + 1, b: k * 12 })}>
                <span className="rb-out">{(k - 1) * 12 + 1}–{k * 12}</span>
              </Cell>
            ))}

            {[
              { id: 'mp:low', txt: '1–18', sub: t('rl.low') },
              { id: 'eo:even', txt: t('rl.even'), sub: '' },
              { id: 'rb:red', txt: '', sub: t('rl.Amber'), dia: 'red' },
              { id: 'rb:black', txt: '', sub: t('rl.Night'), dia: 'black' },
              { id: 'eo:odd', txt: t('rl.odd'), sub: '' },
              { id: 'mp:high', txt: '19–36', sub: t('rl.high') },
            ].map((o, i) => (
              <Cell key={o.id} id={o.id} {...common} hit={hit(o.id)} className="rb-cell--out" style={P.simple(i)} label={t('rl.simple', { l: betLabel(o.id, lang) })}>
                {o.dia ? <span className={`rb-diamond rb-diamond--${o.dia}`} /> : <span className="rb-out">{o.txt}</span>}
                {o.sub && <small className="rb-sub">{o.sub}</small>}
              </Cell>
            ))}

            {MUSEUM_HALLS.map((h, i) => (
              <Cell key={h.id} id={`hall:${h.id}`} {...common} hit={hit(`hall:${h.id}`)} className="rb-cell--hall" style={{ ...P.hall(i), '--hall': `var(${h.accent})` }} label={t('rl.hall', { hall: hallLabel(h, lang) })}>
                <Icon name={h.icon} size={20} />
                <span className="rb-hall-name">{hallLabel(h, lang)}</span>
                <small className="rb-sub">{i * 6 + 1}–{i * 6 + 6}</small>
              </Cell>
            ))}
          </div>
        </div>

        <p className="table-legend">
          {legend[0]} <b>35 : 1</b> · {legend[1]} <b>5 : 1</b> · {legend[2]} <b>2 : 1</b> · {legend[3]} <b>1 : 1</b>
        </p>

        <div className="table-actions">
          <div className="table-stake" aria-live="polite">
            {t('rl.onTable', { n: staked })}
          </div>
          <button type="button" className="btn btn--small btn--ghost-light" onClick={randomBet} disabled={spinning || tokens < bet}>{t('rl.random')}</button>
          <button type="button" className="btn btn--small btn--ghost-light" onClick={clear} disabled={spinning || !staked}>{t('rl.clear')}</button>
          <button type="button" className="btn btn--small btn--ghost-light" onClick={doubleBets} disabled={spinning || !staked || tokens < staked}>{t('rl.double')}</button>
          <button type="button" className="btn btn--small btn--ghost-light" onClick={repeatLast} disabled={spinning || !!staked || !lastTotal || tokens < lastTotal}>
            {t('rl.repeat', { n: lastTotal })}
          </button>
          <button type="button" className="btn btn--memory cz-cta" onClick={spin} disabled={spinning || !staked}>
            {spinning ? t('rl.spinning') : t('rl.spin')}
          </button>
        </div>
      </div>
    </div>
  );
}
