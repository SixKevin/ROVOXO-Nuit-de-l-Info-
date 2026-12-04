import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/Icon.jsx';
import { MUSEUM_HALLS, hallLabel, playCasinoSound } from '../casinoEngine.js';
import { QUIZ, QUIZ_REWARD, QUIZ_ROUND } from '../quizData.js';
import { useCasinoT } from '../i18n.js';
import { RESTORED_EVENT, scheduleCasinoSave } from '../persist.js';

const PAID_KEY = 'musee_casino_quiz_v1';

const readPaid = () => {
  try { return new Set(JSON.parse(localStorage.getItem(PAID_KEY) || '[]')); } catch { return new Set(); }
};
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Série de 10 questions : d'abord celles pas encore réussies, réponses mélangées. */
function buildRound(paid) {
  const fresh = shuffle(QUIZ.filter((q) => !paid.has(q.id)));
  const done = shuffle(QUIZ.filter((q) => paid.has(q.id)));
  return [...fresh, ...done].slice(0, QUIZ_ROUND).map((q) => ({
    ...q,
    options: shuffle(q.a.map((txt, i) => ({ txt, good: i === 0 }))),
  }));
}

const Mark = ({ good }) => (
  <svg className="cz-quiz__mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    {good ? <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />}
  </svg>
);

export default function Quiz({ ctx }) {
  const { setTokens, muted, say } = ctx;
  const { t, lang } = useCasinoT();
  const [paid, setPaid] = useState(readPaid);
  const [round, setRound] = useState(() => buildRound(readPaid()));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // index de l'option choisie
  const [score, setScore] = useState(0);
  const [earned, setEarned] = useState(0);
  const [gainNow, setGainNow] = useState(0);
  const nextRef = useRef(null);
  const titleRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    try { localStorage.setItem(PAID_KEY, JSON.stringify([...paid])); } catch { /* stockage indisponible */ }
    scheduleCasinoSave();
  }, [paid]);

  useEffect(() => {
    const reload = () => setPaid(readPaid());
    window.addEventListener(RESTORED_EVENT, reload);
    return () => window.removeEventListener(RESTORED_EVENT, reload);
  }, []);

  // Focus : sur « Question suivante » après une réponse, sur la question quand elle change.
  useEffect(() => { if (picked !== null) nextRef.current?.focus(); }, [picked]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    titleRef.current?.focus();
  }, [index, round]);

  const finished = index >= round.length;
  const q = round[index];
  const hall = useMemo(() => (q ? MUSEUM_HALLS.find((h) => h.id === q.hall) : null), [q]);

  const answer = (i) => {
    if (picked !== null || !q) return;
    setPicked(i);
    const good = q.options[i].good;
    if (good) {
      setScore((s) => s + 1);
      const reward = paid.has(q.id) ? 0 : QUIZ_REWARD;
      setGainNow(reward);
      if (reward) {
        setTokens((v) => v + reward);
        setEarned((e) => e + reward);
        setPaid((p) => new Set(p).add(q.id));
        playCasinoSound('coins', muted);
      } else {
        playCasinoSound('correct', muted);
      }
      say(reward ? t('quiz.sayGood', { n: reward }) : t('quiz.sayGoodDone'));
    } else {
      setGainNow(0);
      playCasinoSound('wrong', muted);
      say(t('quiz.sayBad'));
    }
  };

  const next = () => {
    setPicked(null);
    setGainNow(0);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    setRound(buildRound(paid));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setEarned(0);
    setGainNow(0);
    playCasinoSound('shuffle', muted);
  };

  const L = (o) => o[lang] ?? o.fr;

  return (
    <div className="cz-quiz">
      <div className="cz-quiz__top">
        <div>
          <h2 className="cz-quiz__title">{t('quiz.title')}</h2>
          <p className="cz-quiz__rule">{t('quiz.rule', { n: QUIZ_REWARD, total: QUIZ.length })}</p>
        </div>
        <div className="cz-quiz__stats">
          <span className="cz-quiz__stat">
            <b>{paid.size}</b> / {QUIZ.length}
            <small>{t('quiz.solved')}</small>
          </span>
          <span className="cz-quiz__track" role="progressbar" aria-valuemin={0} aria-valuemax={QUIZ.length} aria-valuenow={paid.size} aria-label={t('quiz.solvedAria', { n: paid.size, total: QUIZ.length })}>
            <span style={{ width: `${(paid.size / QUIZ.length) * 100}%` }} />
          </span>
        </div>
      </div>

      {finished ? (
        <div className="cz-quiz__card cz-quiz__end">
          <h3 ref={titleRef} tabIndex={-1}>{t('quiz.endTitle', { s: score, n: round.length })}</h3>
          <p>{earned > 0 ? t('quiz.endEarned', { n: earned }) : t('quiz.endNone')}</p>
          {paid.size === QUIZ.length && <p className="cz-quiz__all">{t('quiz.allDone')}</p>}
          <button type="button" className="btn btn--memory cz-cta" onClick={restart}>{t('quiz.again')}</button>
        </div>
      ) : (
        <div className="cz-quiz__card" style={{ '--accent': `var(${hall?.accent || '--c-memory'})` }}>
          <div className="cz-quiz__meta">
            <span className="cz-quiz__hall">
              {hall && <Icon name={hall.icon} size={18} />} {hall ? hallLabel(hall, lang) : ''}
            </span>
            <span className="cz-quiz__count">{t('quiz.count', { i: index + 1, n: round.length })}</span>
            {paid.has(q.id) && picked === null && <span className="cz-quiz__done">{t('quiz.already')}</span>}
          </div>

          <h3 ref={titleRef} tabIndex={-1} className="cz-quiz__q" id="cz-quiz-q">{L(q.q)}</h3>

          <ul className="cz-quiz__options" role="list" aria-labelledby="cz-quiz-q">
            {q.options.map((o, i) => {
              const state = picked === null ? '' : o.good ? ' is-good' : picked === i ? ' is-bad' : ' is-off';
              return (
                <li key={i}>
                  <button type="button" className={`cz-quiz__opt${state}`} onClick={() => answer(i)} disabled={picked !== null} aria-describedby={picked !== null ? 'cz-quiz-why' : undefined}>
                    <span className="cz-quiz__letter" aria-hidden="true">{'ABCD'[i]}</span>
                    <span className="cz-quiz__txt">{L(o.txt)}</span>
                    {picked !== null && (o.good || picked === i) && (
                      <>
                        <Mark good={o.good} />
                        <span className="sr-only">{o.good ? t('quiz.srGood') : t('quiz.srBad')}</span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="cz-quiz__feedback" aria-live="polite">
            {picked !== null && (
              <div id="cz-quiz-why" className={`cz-quiz__why${q.options[picked].good ? ' is-good' : ' is-bad'}`}>
                <p className="cz-quiz__verdict">
                  {q.options[picked].good
                    ? (gainNow ? t('quiz.good', { n: gainNow }) : t('quiz.goodDone'))
                    : t('quiz.bad', { a: L(q.options.find((o) => o.good).txt) })}
                </p>
                <p>{L(q.why)}</p>
                <div className="cz-quiz__actions">
                  {q.ex && <Link to={`/pieces/${q.ex}`} className="btn btn--small btn--ghost-light">{t('quiz.see')}</Link>}
                  <button ref={nextRef} type="button" className="btn btn--memory" onClick={next}>
                    {index + 1 < round.length ? t('quiz.next') : t('quiz.result')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
