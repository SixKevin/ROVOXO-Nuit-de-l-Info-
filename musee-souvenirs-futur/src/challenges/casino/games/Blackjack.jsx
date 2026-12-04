import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createShuffledDeck,
  computeHandScore,
  analyzeBlackjackOdds,
  getDealerAIDecision,
  fetchAICroupierInsight,
  playCasinoSound,
} from '../casinoEngine.js';
import { ChipStack, PlayingCard, useCardName } from '../ui.jsx';
import { useCasinoT } from '../i18n.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Blackjack({ ctx }) {
  const { tokens, setTokens, bet, muted, say, bump, streakRef, unlock, reduced, setOnTable, celebrate } = ctx;
  const { t, lang } = useCasinoT();
  const cardName = useCardName();
  const [deck, setDeck] = useState(() => createShuffledDeck());
  const [player, setPlayer] = useState([]);
  const [dealer, setDealer] = useState([]);
  const [phase, setPhase] = useState('idle'); // idle | playing | dealer | ended
  const [verdict, setVerdict] = useState(null); // { text, tone }
  const [roundBet, setRoundBet] = useState(bet);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      setOnTable(0);
    };
  }, [setOnTable]);

  const inRound = phase === 'playing' || phase === 'dealer';
  useEffect(() => { setOnTable(inRound ? roundBet : 0); }, [inRound, roundBet, setOnTable]);

  const pause = (ms) => sleep(reduced ? 0 : ms);

  const start = () => {
    if (tokens < bet || inRound) return;
    const reshuffle = deck.length < 15 || phase === 'idle';
    setTokens((v) => v - bet);
    setRoundBet(bet);
    const d = deck.length < 15 ? createShuffledDeck() : [...deck];
    // battage du sabot, puis quatre cartes distribuées une à une
    const lead = reshuffle ? 0.75 : 0;
    if (reshuffle) playCasinoSound('shuffle', muted);
    [0, 1, 2, 3].forEach((k) => setTimeout(() => playCasinoSound('deal', muted), (lead + k * 0.16) * 1000));
    const p = [d.pop(), d.pop()];
    const h = [d.pop(), d.pop()];
    setDeck(d);
    setPlayer(p);
    setDealer(h);
    setVerdict(null);
    setPhase('playing');
    say(t('bj.dealt'));
    if (computeHandScore(p) === 21) finish(p, h, d, bet);
  };

  const hit = () => {
    if (phase !== 'playing') return;
    playCasinoSound('deal', muted);
    const d = [...deck];
    const p = [...player, d.pop()];
    setDeck(d);
    setPlayer(p);
    if (computeHandScore(p) >= 21) finish(p, dealer, d, roundBet);
  };

  // Doubler : mise x2, une seule carte de plus, puis l'IA joue.
  const canDouble = phase === 'playing' && player.length === 2 && tokens >= roundBet;
  const double = () => {
    if (!canDouble) return;
    playCasinoSound('chip', muted);
    setTimeout(() => playCasinoSound('deal', muted), 120);
    setTokens((v) => v - roundBet);
    const stake = roundBet * 2;
    setRoundBet(stake);
    const d = [...deck];
    const p = [...player, d.pop()];
    setDeck(d);
    setPlayer(p);
    finish(p, dealer, d, stake);
  };

  const finish = async (finalPlayer, startDealer, startDeck, stake) => {
    setPhase('dealer');
    const pScore = computeHandScore(finalPlayer);
    const dHand = [...startDealer];
    const dDeck = [...startDeck];
    await pause(300);
    if (alive.current) playCasinoSound('flip', muted); // la carte cachée se retourne
    await pause(350);
    const streak = streakRef.current;
    if (pScore <= 21) {
      while (getDealerAIDecision(dHand, pScore, streak) && dDeck.length > 0) {
        dHand.push(dDeck.pop());
        if (!alive.current) return;
        playCasinoSound('deal', muted);
        setDealer([...dHand]);
        await pause(650);
      }
    }
    if (!alive.current) return;
    setDealer(dHand);
    setDeck(dDeck);

    const dScore = computeHandScore(dHand);
    const natural = pScore === 21 && finalPlayer.length === 2;
    const dealerNatural = dScore === 21 && dHand.length === 2;
    let outcome = 'lose';
    let gain = 0;
    let text;
    let tone = 'lose';
    if (pScore > 21) {
      text = t('bj.bust', { n: pScore });
    } else if (natural && dealerNatural) {
      gain = stake;
      outcome = 'win';
      text = t('bj.push', { n: 21 });
      tone = 'push';
    } else if (natural || dScore > 21 || pScore > dScore) {
      outcome = natural ? 'jackpot' : 'win';
      gain = natural ? Math.round(stake * 2.5) : stake * 2;
      const n = gain - stake;
      text = natural ? t('bj.natural', { n }) : dScore > 21 ? t('bj.dealerBust', { d: dScore, n }) : t('bj.win', { p: pScore, d: dScore, n });
      tone = 'win';
    } else if (pScore === dScore) {
      gain = stake;
      outcome = 'win';
      text = t('bj.push', { n: pScore });
      tone = 'push';
    } else {
      text = t('bj.lose', { p: pScore, d: dScore });
    }
    setVerdict({ text, tone });
    setPhase('ended');

    if (gain > 0) {
      playCasinoSound('win', muted);
      setTokens((v) => v + gain);
    }
    if (tone === 'win') {
      bump(true);
      if (natural) celebrate?.();
      finalPlayer.forEach((c) => unlock(c.hall));
    } else if (tone === 'lose') {
      bump(false);
      playCasinoSound('lose', muted);
    }
    const msg = await fetchAICroupierInsight({ game: 'Blackjack', outcome, hall: finalPlayer[0]?.hall || 'insolite', streak, lang });
    if (alive.current) say(msg);
  };

  const odds = useMemo(() => analyzeBlackjackOdds(player, dealer[0], deck, canDouble), [player, dealer, deck, canDouble]);
  const pScore = computeHandScore(player);
  const hole = phase === 'playing';
  const dealerShown = hole ? dealer[0]?.value || 0 : computeHandScore(dealer);
  const playing = phase === 'playing';
  const hasCards = player.length > 0;
  const advice = t(`bj.adv.${odds.code}`);

  return (
    <div className="bj">
      <div className="bj-table table-felt">
        <svg className="bj-table__print" viewBox="0 0 800 120" aria-hidden="true" focusable="false">
          <defs><path id="bj-arc" d="M60 20 Q400 120 740 20" /></defs>
          <text><textPath href="#bj-arc" startOffset="50%" textAnchor="middle">{t('bj.print')}</textPath></text>
        </svg>
        <p className="bj-table__rule">{t('bj.rule')}</p>

        <section className="bj-seat bj-seat--dealer" aria-label={t('bj.dealerHand')}>
          <div className="bj-seat__head">
            <span className="bj-seat__name">{t('bj.dealer')}</span>
            {hasCards && <span className="score score--dealer">{hole ? `${dealerShown} + ?` : dealerShown}</span>}
          </div>
          <div className="bj-hand">
            {dealer.map((c, i) => (
              <PlayingCard key={c.id} card={c} index={i} tone="dealer" down={hole && i === 1} />
            ))}
            {!hasCards && <span className="bj-empty" aria-hidden="true" />}
          </div>
        </section>

        <div className="bj-center" aria-live="polite">
          {verdict && <span className={`verdict verdict--${verdict.tone}`}>{verdict.text}</span>}
          {playing && (
            <span className="bj-advice" title={t('bj.adviceTitle')}>
              <span className="bj-advice__label">{t('bj.adviceLabel')}</span>
              <span className="bj-advice__txt">{advice}</span>
              <span className="bj-advice__bar" role="img" aria-label={t('bj.risk', { n: odds.bustProb })}>
                <span style={{ width: `${odds.bustProb}%` }} />
              </span>
            </span>
          )}
        </div>

        <section className="bj-seat bj-seat--player" aria-label={t('bj.yourHand')}>
          <div className="bj-hand">
            {player.map((c, i) => (
              <PlayingCard key={c.id} card={c} index={i} />
            ))}
            {!hasCards && <span className="bj-empty" aria-hidden="true" />}
          </div>
          <div className="bj-seat__head">
            <span className="bj-seat__name">{t('bj.you')}</span>
            {hasCards && <span className="score score--player">{pScore}</span>}
            <span className="bj-spot" aria-hidden={!hasCards}>
              <span className="bj-spot__ring">{hasCards ? <ChipStack amount={roundBet} size="sm" /> : <small>{t('bj.stake')}</small>}</span>
            </span>
          </div>
        </section>
      </div>

      <div className="table-actions">
        {phase === 'idle' || phase === 'ended' ? (
          <button type="button" className="btn btn--memory cz-cta" onClick={start} disabled={tokens < bet}>
            {phase === 'idle' ? t('bj.deal', { n: bet }) : t('bj.again', { n: bet })}
          </button>
        ) : (
          <>
            <button type="button" className="btn btn--memory cz-cta" onClick={hit} disabled={!playing}>{t('bj.hit')}</button>
            <button type="button" className="btn btn--ghost-light cz-cta" onClick={() => finish(player, dealer, deck, roundBet)} disabled={!playing}>
              {t('bj.stand', { n: pScore })}
            </button>
            <button type="button" className="btn btn--ghost-light cz-cta" onClick={double} disabled={!canDouble}>
              {t('bj.doubleBtn', { n: roundBet })}
            </button>
          </>
        )}
      </div>

      {hasCards && (
        <details className="bj-archives">
          <summary>{t('bj.archives')}</summary>
          <ul role="list">
            {[...player, ...(hole ? dealer.slice(0, 1) : dealer)].map((c) => (
              <li key={c.id}><b>{cardName(c)}</b> — {lang === 'en' ? c.titleEn : c.title}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
