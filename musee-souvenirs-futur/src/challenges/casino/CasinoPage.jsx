import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { usePageTitle } from '../../components/Layout.jsx';
import { useReducedMotion } from '../../hooks/usePrefs.jsx';
import { MUSEUM_HALLS, hallLabel, cardsOfHall, playCasinoSound } from './casinoEngine.js';
import { CHIP_VALUES, Chip, Croupier, SoundIcon, CasinoToast } from './ui.jsx';
import { GameTile, VipRing, PromoCard, PromoArt, HallDots } from './Lobby.jsx';
import { AvatarPicker, ChipRain } from './Extras.jsx';
import { useCasinoT } from './i18n.js';
import { useCasinoUnlocked } from './access.js';
import { LockedCasino, TokenGlyph } from './Gate.jsx';
import { RESTORED_EVENT, scheduleCasinoSave } from './persist.js';
import { QUIZ, QUIZ_REWARD } from './quizData.js';
import Roulette from './games/Roulette.jsx';
import Slots from './games/Slots.jsx';
import Blackjack from './games/Blackjack.jsx';
import Quiz from './games/Quiz.jsx';
import './casino.css';

const TOKENS_KEY = 'musee_chrono_jetons_v1';
const HALLS_KEY = 'musee_chrono_salles_v1';
const HELP_KEY = 'musee_casino_aide_vue';
const QUIZ_KEY = 'musee_casino_quiz_v1';
export const MISSION_KEY = 'musee_casino_mission_v1';
export const AVATAR_KEY = 'musee_casino_avatar_v1';
export const EGG777_KEY = 'musee_casino_777_v1';
const RANK_STEPS = [0, 200, 500, 1000];
export const HALL_BONUS = 25; // jetons offerts pour chaque salle restaurée
export const ALL_HALLS_BONUS = 100; // bonus quand les six salles sont restaurées
const MISSION_GOAL = 3; // victoires à obtenir dans la journée
const MISSION_REWARD = 50;

const PLAYABLE = ['roulette', 'slots', 'blackjack', 'quiz'];

const today = () => new Date().toLocaleDateString('sv'); // AAAA-MM-JJ, heure locale
const readNumber = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    const v = Number(raw);
    return raw !== null && Number.isFinite(v) ? v : fallback;
  } catch { return fallback; }
};
const readJSON = (key, fallback) => {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* stockage indisponible */ }
  scheduleCasinoSave();
};
const readMission = () => {
  const m = readJSON(MISSION_KEY, null);
  return m && m.date === today() ? m : { date: today(), wins: 0, claimed: false };
};

/** Route /casino : la porte reste fermée tant qu'elle n'a pas été déverrouillée. */
export default function CasinoPage() {
  const unlocked = useCasinoUnlocked();
  return unlocked ? <CasinoFloor /> : <LockedCasino />;
}

function CasinoFloor() {
  const { t, lang } = useCasinoT();
  usePageTitle(t('page.doc'));
  const reduced = useReducedMotion();
  const [tokens, setTokens] = useState(() => readNumber(TOKENS_KEY, 250));
  const [bet, setBet] = useState(25);
  const [view, setView] = useState('lobby');
  const [muted, setMuted] = useState(false);
  const [unlocked, setUnlocked] = useState(() => readJSON(HALLS_KEY, []));
  const [message, setMessage] = useState(null); // null = message d'accueil (traduit)
  const [secretClicks, setSecretClicks] = useState(0);
  const [overdrive, setOverdrive] = useState(false);
  const [onTable, setOnTable] = useState(0); // jetons engagés sur une table, pas encore réglés
  const [showHelp, setShowHelp] = useState(false); // l'aide s'ouvre seulement avec le bouton « Règles »
  const [notice, setNotice] = useState(null); // popup cliquable
  const [mission, setMission] = useState(readMission);
  const [quizSolved, setQuizSolved] = useState(() => readJSON(QUIZ_KEY, []).length);
  const [search, setSearch] = useState('');
  const [avatar, setAvatar] = useState(() => { try { return localStorage.getItem(AVATAR_KEY) || 'chip'; } catch { return 'chip'; } });
  const [rain, setRain] = useState(0); // pluie de jetons (grosses victoires et bonus)
  const celebrate = useCallback(() => setRain(Date.now()), []);
  const pokes = useRef(0);
  const closeNotice = useCallback(() => setNotice(null), []);
  const streakRef = useRef(0);
  const stageRef = useRef(null);
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;
  const tRef = useRef(t);
  tRef.current = t;
  const langRef = useRef(lang);
  langRef.current = lang;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => { write(TOKENS_KEY, String(tokens)); }, [tokens]);
  useEffect(() => { write(HALLS_KEY, JSON.stringify(unlocked)); }, [unlocked]);
  useEffect(() => { write(MISSION_KEY, JSON.stringify(mission)); }, [mission]);

  // Progression récupérée depuis le serveur (le navigateur l'avait perdue) : on la recharge.
  useEffect(() => {
    const reload = () => {
      setTokens(readNumber(TOKENS_KEY, 250));
      const halls = readJSON(HALLS_KEY, []);
      unlockedRef.current = halls;
      setUnlocked(halls);
      try { setAvatar(localStorage.getItem(AVATAR_KEY) || 'chip'); } catch { /* rien */ }
      setMission(readMission());
      setQuizSolved(readJSON(QUIZ_KEY, []).length);
    };
    window.addEventListener(RESTORED_EVENT, reload);
    return () => window.removeEventListener(RESTORED_EVENT, reload);
  }, []);

  // Compteur du quiz dans la colonne : relu en revenant au lobby.
  useEffect(() => { setQuizSolved(readJSON(QUIZ_KEY, []).length); }, [view]);

  const say = useCallback((m) => setMessage(m), []);

  // Si le solde ne couvre plus le jeton choisi, on descend au plus gros jeton possible.
  useEffect(() => {
    if (tokens >= bet || tokens < CHIP_VALUES[0]) return;
    const fit = [...CHIP_VALUES].reverse().find((v) => v <= tokens);
    if (fit) {
      setBet(fit);
      say(tRef.current('page.autoChip', { v: fit }));
    }
  }, [tokens, bet, say]);

  // Easter egg : ↑ ↑ ↓ ↓ ← → : +200 Chrono-Jetons et mode Singularité
  useEffect(() => {
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    let idx = 0;
    let sevens = '';
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      // Easter egg : taper 7 7 7 au clavier = pluie de jetons (et 77 jetons la première fois)
      sevens = (sevens + e.key).slice(-3);
      if (sevens === '777') {
        sevens = '';
        let done = false;
        try { done = localStorage.getItem(EGG777_KEY) !== null; } catch { /* rien */ }
        setRain(Date.now()); // la pluie de jetons à chaque fois
        playCasinoSound('coins', mutedRef.current);
        if (done) {
          setMessage(tRef.current('egg.777done'));
        } else {
          write(EGG777_KEY, '1'); // les 77 jetons, seulement la première fois
          setTokens((v) => v + 77);
          setMessage(tRef.current('egg.777'));
        }
      }
      if (e.key === seq[idx]) {
        idx += 1;
        if (idx === seq.length) {
          setOverdrive(true);
          setTokens((v) => v + 200);
          setMessage(tRef.current('page.egg'));
          setRain(Date.now());
          playCasinoSound('win', mutedRef.current);
          idx = 0;
        }
      } else {
        idx = e.key === seq[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const rank = useMemo(() => {
    if (overdrive) return { label: t('rank.3'), next: null, pct: 100 };
    let i = 0;
    RANK_STEPS.forEach((min, k) => { if (tokens >= min) i = k; });
    const cur = RANK_STEPS[i];
    const next = RANK_STEPS[i + 1];
    const pct = next ? Math.min(100, ((tokens - cur) / (next - cur)) * 100) : 100;
    return { label: t(`rank.${i}`), next, pct };
  }, [tokens, overdrive, t]);

  // Restaure une salle : +25 jetons et popup cliquable vers la salle ; les six = bonus + mode Singularité.
  const unlock = useCallback((id) => {
    if (!id || unlockedRef.current.includes(id)) return;
    const next = [...unlockedRef.current, id];
    unlockedRef.current = next;
    setUnlocked(next);
    const hall = MUSEUM_HALLS.find((h) => h.id === id);
    const all = next.length === MUSEUM_HALLS.length;
    setTokens((v) => v + HALL_BONUS + (all ? ALL_HALLS_BONUS : 0));
    setTimeout(() => playCasinoSound('coins', mutedRef.current), 700);
    if (all) {
      setOverdrive(true);
      setRain(Date.now());
      setNotice({ id: Date.now(), title: tRef.current('toast.all'), text: tRef.current('toast.allBonus', { n: HALL_BONUS + ALL_HALLS_BONUS }), to: '/salles', cta: tRef.current('toast.allVisit'), icon: 'spark', accent: '--c-future' });
      setTimeout(() => setMessage(tRef.current('page.allDone')), 2500);
    } else {
      setNotice({ id: Date.now(), title: tRef.current('toast.hall', { hall: hallLabel(hall, langRef.current) }), text: tRef.current('toast.bonus', { n: HALL_BONUS }), to: `/salles/${id}`, cta: tRef.current('toast.visit'), icon: hall.icon, accent: hall.accent });
    }
  }, []);

  // Série de victoires (IA croupière) + mission du jour.
  const bump = useCallback((won) => {
    streakRef.current = won ? streakRef.current + 1 : 0;
    if (won) setMission((m) => (m.date === today() ? { ...m, wins: m.wins + 1 } : { date: today(), wins: 1, claimed: false }));
  }, []);

  const ctx = { tokens, setTokens, bet, muted, say, bump, streakRef, unlock, reduced, setOnTable, lang, celebrate };

  const refill = () => {
    playCasinoSound('chip', muted);
    setTokens((v) => v + 150);
    say(t('page.refillMsg'));
  };

  const claimMission = () => {
    if (mission.claimed || mission.wins < MISSION_GOAL) return;
    setMission((m) => ({ ...m, claimed: true }));
    setTokens((v) => v + MISSION_REWARD);
    playCasinoSound('coins', muted);
    celebrate();
    setNotice({ id: Date.now(), title: t('mission.toast', { n: MISSION_REWARD }), text: '', to: '/casino', cta: t('lobby.tab.lobby'), icon: 'spark' });
  };

  const toggleHelp = () => {
    setShowHelp((v) => !v);
    write(HELP_KEY, '1');
  };

  const pickAvatar = (id) => {
    setAvatar(id);
    write(AVATAR_KEY, id);
    playCasinoSound('chip', muted);
  };

  // Mode aléatoire : le hasard choisit la table.
  const openRandom = () => {
    const id = PLAYABLE[Math.floor(Math.random() * PLAYABLE.length)];
    playCasinoSound('shuffle', muted);
    open(id);
    say(t('rand.say', { game: t(`game.${id}`) }));
  };

  // Clic sur la croupière : petites phrases, et un secret au 7e clic (une fois par visite).
  const pokeCroupier = () => {
    pokes.current += 1;
    playCasinoSound('chip', muted);
    if (pokes.current === 7) {
      setTokens((v) => v + 7);
      setMessage(t('quip.secret'));
      celebrate();
      return;
    }
    setMessage(t(`quip.${Math.min(pokes.current - 1, 5)}`));
  };

  const openRules = (id) => {
    open(id);
    setShowHelp(true);
    write(HELP_KEY, '1');
  };

  const open = (id) => {
    if (onTable > 0 && id !== view) return; // une partie est en cours : on la termine d'abord
    setView(id);
    playCasinoSound('chip', muted);
    requestAnimationFrame(() => stageRef.current?.focus({ preventScroll: true }));
  };

  const restoredCount = unlocked.filter((id) => MUSEUM_HALLS.some((h) => h.id === id)).length;
  const broke = tokens < CHIP_VALUES[0] && onTable === 0;
  const busy = onTable > 0;

  const tiles = [
    { id: 'roulette', title: t('lobby.tile.roulette'), sub: t('lobby.tile.rouletteSub'), badge: 'top' },
    { id: 'slots', title: t('lobby.tile.slots'), sub: t('lobby.tile.slotsSub'), badge: 'top' },
    { id: 'blackjack', title: t('lobby.tile.blackjack'), sub: t('lobby.tile.blackjackSub'), badge: 'top' },
  ];
  const earnTiles = [
    { id: 'quiz', title: t('lobby.tile.quiz'), sub: t('lobby.tile.quizSub', { n: QUIZ_REWARD }), badge: 'new' },
    { id: 'halls', title: t('lobby.tile.halls'), sub: t('lobby.tile.hallsSub', { n: restoredCount, total: MUSEUM_HALLS.length }), badge: 'bonus' },
  ];
  const q = search.trim().toLowerCase();
  const match = (tile) => !q || `${tile.title} ${tile.sub} ${t(`lobby.tab.${tile.id}`)}`.toLowerCase().includes(q);
  const shownTiles = tiles.filter(match);
  const shownEarn = earnTiles.filter(match);

  return (
    <section className={`casino cz-lobby${overdrive ? ' casino--overdrive' : ''}`} aria-labelledby="casino-title">
      <div className="casino__lights" aria-hidden="true" />
      <div className="cz-shell">
        {/* ───────────── Barre du haut ───────────── */}
        <header className="cz-topbar">
          <button type="button" className="cz-brand" onClick={() => open('lobby')} disabled={busy && view !== 'lobby'}>
            <span className="cz-brand__mark"><TokenGlyph size={30} /></span>
            <span className="cz-brand__text">
              <span className="cz-brand__name" id="casino-title">{t('page.title')}</span>
              <span className="cz-brand__sub">{t('lobby.brandSub')}</span>
            </span>
          </button>

          <div className="cz-topbar__tools">
            <button type="button" className="cz-tool" aria-expanded={showHelp} aria-controls="cz-help" onClick={toggleHelp}>
              <Icon name="eye" size={20} /> <span className="cz-tool__label">{t('lobby.rules')}</span>
            </button>
            <button type="button" className="cz-tool" aria-pressed={muted} aria-label={muted ? t('page.soundOn') : t('page.soundOff')} onClick={() => setMuted((m) => !m)}>
              <SoundIcon muted={muted} />
            </button>

            <AvatarPicker value={avatar} onChange={pickAvatar} />

            <button
              type="button"
              className="cz-wallet"
              aria-label={`${t('page.purseTitle')} : ${tokens}`}
              onClick={() => {
                playCasinoSound('chip', muted);
                const next = secretClicks + 1;
                if (next >= 3) {
                  setSecretClicks(0);
                  setOverdrive(!overdrive);
                  setMessage(t(overdrive ? 'page.overdriveOff' : 'page.overdriveOn'));
                } else setSecretClicks(next);
              }}
            >
              <span className="cz-wallet__label">{t('lobby.wallet')}</span>
              <span className="cz-wallet__amount" aria-live="polite">{tokens}</span>
              <span className="cz-wallet__unit">{t('page.tokens')}</span>
            </button>

            {broke && (
              <button type="button" className="btn btn--memory cz-topbar__cta" onClick={refill}>
                <Chip value={25} size="xs" text="" /> {t('page.refill')}
              </button>
            )}
          </div>
        </header>

        <div className={`cz-body${view === 'lobby' ? '' : ' cz-body--full'}`}>
          {/* ───────────── Colonne : bonus et progression (lobby uniquement) ───────────── */}
          {view === 'lobby' && (
          <aside className="cz-side" aria-label={t('lobby.side')}>
            <PromoCard
              tone="mission"
              kicker={t('mission.kicker')}
              title={t('mission.title', { n: MISSION_GOAL })}
              meta={t('mission.progress', { n: Math.min(mission.wins, MISSION_GOAL), total: MISSION_GOAL })}
              art={PromoArt.mission}
            >
              <span className="cz-promo__bar" role="progressbar" aria-valuemin={0} aria-valuemax={MISSION_GOAL} aria-valuenow={Math.min(mission.wins, MISSION_GOAL)} aria-label={t('mission.kicker')}>
                <span style={{ width: `${(Math.min(mission.wins, MISSION_GOAL) / MISSION_GOAL) * 100}%` }} />
              </span>
              {mission.claimed ? (
                <span className="cz-promo__done">{t('mission.done')}</span>
              ) : (
                <button type="button" className="btn btn--small btn--memory" onClick={claimMission} disabled={mission.wins < MISSION_GOAL}>
                  {t('mission.claim', { n: MISSION_REWARD })}
                </button>
              )}
            </PromoCard>

            <PromoCard
              tone="quiz"
              kicker={t('quizCard.kicker')}
              title={t('quizCard.title', { n: QUIZ_REWARD })}
              meta={t('quizCard.progress', { n: quizSolved, total: QUIZ.length })}
              art={PromoArt.quiz}
            >
              <button type="button" className="btn btn--small btn--ghost-light" onClick={() => open('quiz')} disabled={busy && view !== 'quiz'}>
                {t('quizCard.cta')}
              </button>
            </PromoCard>

            <section className="cz-vip">
              <span className="cz-vip__ico" aria-hidden="true"><Chip value={50} size="sm" text="" /></span>
              <span className="cz-vip__text">
                <span className="cz-vip__label">{t('vip.label')}</span>
                <span className="cz-vip__rank">{rank.label}</span>
              </span>
              <VipRing pct={rank.pct} label={rank.next ? t('vip.ring', { n: Math.round(rank.pct) }) : t('vip.max')} />
            </section>

            <button type="button" className="cz-side__halls" onClick={() => open('halls')} disabled={busy && view !== 'halls'}>
              <span className="cz-side__halls-head">
                <span>{t('page.restoredTitle')}</span>
                <b>{restoredCount}/{MUSEUM_HALLS.length}</b>
              </span>
              <HallDots unlocked={unlocked} />
            </button>
          </aside>
          )}

          {/* ───────────── Contenu ───────────── */}
          <div className="cz-main">
            <div className="cz-panel">
              <div className="cz-panel__head">
                {view !== 'lobby' && (
                  <button type="button" className="cz-back" onClick={() => open('lobby')} disabled={busy} title={busy ? t('lobby.backBusy') : undefined}>
                    <Icon name="arrowLeft" size={18} /> {t('lobby.back')}
                  </button>
                )}
                <h1 className="cz-panel__title">{t(`lobby.tab.${view}`)}</h1>
                {view === 'lobby' && (
                  <button type="button" className="btn btn--memory cz-random" onClick={openRandom} aria-label={t('rand.aria')}>
                    <Icon name="spark" size={18} /> {t('rand.btn')}
                  </button>
                )}
              </div>

              {view === 'lobby' && (
                <label className="cz-search">
                  <Icon name="search" size={20} />
                  <span className="sr-only">{t('lobby.search')}</span>
                  <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('lobby.search')} />
                </label>
              )}
            </div>

            <Croupier message={message ?? t('page.welcome')} onPoke={pokeCroupier} />

            {showHelp && (
              <section id="cz-help" className="cz-help" aria-labelledby="cz-help-title">
                <h2 id="cz-help-title" className="cz-help__title">{t('help.title')}</h2>
                <p>{t('help.intro')}</p>
                {PLAYABLE.includes(view) && (
                  <p className="cz-help__game">
                    <strong>{t(`game.${view}`)} · </strong>
                    {t(`help.${view}`)}
                  </p>
                )}
                <p className="cz-help__keys">{t('help.keys')}</p>
              </section>
            )}

            <div className="cz-stage" ref={stageRef} tabIndex={-1}>
              {view === 'lobby' && (
                <>
                  <button type="button" className="cz-hero" onClick={() => open('halls')}>
                    <span className="cz-hero__text">
                      <span className="cz-hero__kicker">{t('lobby.heroKicker')}</span>
                      <span className="cz-hero__title">{t('lobby.heroTitle')}</span>
                      <span className="cz-hero__lead">{t('lobby.heroText', { n: ALL_HALLS_BONUS })}</span>
                      <span className="cz-hero__cta">{t('lobby.heroCta')} <Icon name="arrowRight" size={18} /></span>
                    </span>
                    <span className="cz-hero__side">
                      <span className="cz-hero__count"><b>{restoredCount}</b>/{MUSEUM_HALLS.length}</span>
                      <HallDots unlocked={unlocked} />
                    </span>
                  </button>

                  {shownTiles.length > 0 && (
                    <section className="cz-row" aria-labelledby="cz-row-tables">
                      <h2 id="cz-row-tables" className="cz-row__title">{t('lobby.tablesTitle')}</h2>
                      <ul className="cz-grid" role="list">
                        {shownTiles.map((tile) => (
                          <li key={tile.id}><GameTile {...tile} onOpen={() => open(tile.id)} onRules={PLAYABLE.includes(tile.id) ? () => openRules(tile.id) : undefined} /></li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {shownEarn.length > 0 && (
                    <section className="cz-row" aria-labelledby="cz-row-earn">
                      <h2 id="cz-row-earn" className="cz-row__title">{t('lobby.earnTitle')}</h2>
                      <ul className="cz-grid" role="list">
                        {shownEarn.map((tile) => (
                          <li key={tile.id}><GameTile {...tile} onOpen={() => open(tile.id)} onRules={PLAYABLE.includes(tile.id) ? () => openRules(tile.id) : undefined} /></li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {!shownTiles.length && !shownEarn.length && <p className="cz-empty">{t('lobby.searchEmpty')}</p>}
                </>
              )}

              {PLAYABLE.includes(view) && (
                <>
                  <div className="cz-gamebar">
                    {view !== 'quiz' && (
                      <div className="chip-rack" role="group" aria-label={t('page.chipGroup')}>
                        <span className="chip-rack__label">{t('page.chip')}</span>
                        {CHIP_VALUES.map((v) => (
                          <Chip key={v} value={v} selected={bet === v} disabled={v > tokens} onClick={() => { playCasinoSound('chip', muted); setBet(v); }} label={t('page.chipLabel', { v })} />
                        ))}
                      </div>
                    )}
                  </div>
                  {view === 'roulette' && <Roulette ctx={ctx} />}
                  {view === 'slots' && <Slots ctx={ctx} />}
                  {view === 'blackjack' && <Blackjack ctx={ctx} />}
                  {view === 'quiz' && <Quiz ctx={ctx} />}
                </>
              )}

              {view === 'halls' && (
                <section className="restored" aria-labelledby="restored-title">
                  <div className="restored__head">
                    <h2 id="restored-title">{t('page.restoredTitle')}</h2>
                    <span className="restored__count">{t('page.restoredCount', { n: restoredCount, total: MUSEUM_HALLS.length })}</span>
                  </div>
                  <div className="restored__why">
                    <p>{t('halls.why')}</p>
                    <ul role="list">
                      <li><Chip value={25} size="sm" text="" /> {t('halls.perk1', { n: HALL_BONUS })}</li>
                      <li><Icon name="map" size={20} /> {t('halls.perk2')}</li>
                      <li><Icon name="spark" size={20} /> {t('halls.perk3', { n: ALL_HALLS_BONUS })}</li>
                    </ul>
                  </div>
                  <ul className="restored__list" role="list">
                    {MUSEUM_HALLS.map((h, i) => {
                      const ok = unlocked.includes(h.id);
                      const inner = (
                        <>
                          <span className="restored__icon"><Icon name={h.icon} size={26} /></span>
                          <span className="restored__name">{hallLabel(h, lang)}</span>
                          <span className="restored__state">{ok ? t('page.restoredOn') : t('page.restoredOff')}</span>
                          {!ok && (
                            <span className="restored__how">
                              <span>{t('halls.howRoulette', { a: i * 6 + 1, b: i * 6 + 6 })}</span>
                              <span>{t('halls.howSlots')}</span>
                              <span>{t('halls.howBj', { cards: cardsOfHall(h.id, lang) })}</span>
                            </span>
                          )}
                        </>
                      );
                      return (
                        <li key={h.id} className={`restored__item${ok ? ' is-on' : ''}`} style={{ '--accent': `var(${h.accent})` }}>
                          {ok ? <Link to={`/salles/${h.id}`}>{inner}</Link> : <div>{inner}</div>}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
      <CasinoToast notice={notice} onClose={closeNotice} />
      <ChipRain burst={rain} reduced={reduced} />
    </section>
  );
}
