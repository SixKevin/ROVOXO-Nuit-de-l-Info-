import { useEffect, useRef, useState } from 'react';
import { SLOT_SYMBOLS, randomSlotSymbol, evaluateSlots, fetchAICroupierInsight, playCasinoSound, startCasinoLoop } from '../casinoEngine.js';
import { SlotSymbol } from '../ui.jsx';
import { useCasinoT } from '../i18n.js';

const rndCol = () => [randomSlotSymbol(), randomSlotSymbol(), randomSlotSymbol()];
const STOPS = [1000, 1600, 2200];

export default function Slots({ ctx }) {
  const { tokens, setTokens, bet, muted, say, bump, unlock, reduced, setOnTable, celebrate } = ctx;
  const { t, lang } = useCasinoT();
  const [grid, setGrid] = useState(() => [rndCol(), rndCol(), rndCol()]);
  const [spinning, setSpinning] = useState([false, false, false]);
  const [win, setWin] = useState(null); // { multiplier, gain }
  const [strips] = useState(() => [0, 1, 2].map(() => Array.from({ length: 6 }, randomSlotSymbol)));
  const timers = useRef([]);
  const stopLoop = useRef(() => {});
  const alive = useRef(true);
  const busy = spinning.some(Boolean);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
      stopLoop.current();
      setOnTable(0);
    };
  }, [setOnTable]);

  useEffect(() => { setOnTable(busy ? bet : 0); }, [busy, bet, setOnTable]);

  const pull = () => {
    if (busy || tokens < bet) return;
    playCasinoSound('lever', muted);
    stopLoop.current = startCasinoLoop('reels', muted, reduced ? 300 : STOPS[2] + 100);
    setTokens((v) => v - bet);
    setWin(null);
    const stake = bet;
    const next = [rndCol(), rndCol(), rndCol()];
    setGrid(next);
    setSpinning([true, true, true]);
    say(t('sl.spinMsg'));

    STOPS.forEach((ms, i) => {
      timers.current.push(
        setTimeout(() => {
          playCasinoSound('reelStop', muted);
          if (i === 2) stopLoop.current();
          setSpinning((s) => s.map((v, k) => (k === i ? false : v)));
          if (i === 2) settle(next, stake);
        }, reduced ? 100 + i * 40 : ms)
      );
    });
  };

  const settle = async (final, stake) => {
    const mids = final.map((col) => col[1]);
    const { multiplier, matchedId } = evaluateSlots(mids);
    if (multiplier > 0) {
      const gain = stake * multiplier;
      const hall = matchedId === 'singularite' ? 'espace' : matchedId;
      playCasinoSound('win', muted);
      setTokens((v) => v + gain);
      setWin({ multiplier, gain });
      bump(true);
      if (multiplier >= 5) celebrate?.();
      unlock(hall);
      const head = t('sl.win', { m: multiplier, g: gain });
      say(head);
      const msg = await fetchAICroupierInsight({ game: 'Slots', outcome: multiplier >= 5 ? 'jackpot' : 'win', hall, streak: 0, lang });
      if (alive.current) say(`${head} ${msg}`);
    } else {
      bump(false);
      playCasinoSound('lose', muted);
      say(t('sl.lose'));
    }
  };

  // Raccourci : la touche Espace actionne le levier quand le focus est sur la machine.
  const onKeyDown = (e) => {
    if (e.key === ' ' && e.target === e.currentTarget) {
      e.preventDefault();
      pull();
    }
  };

  return (
    <div className="slots">
      <div className={`machine${win ? ' is-win' : ''}${busy ? ' is-busy' : ''}`}>
        <div className="machine__marquee" aria-hidden="true">
          <span className="machine__bulbs" />
          <span className="machine__title">{t('sl.title')} <em>2046</em></span>
          <span className="machine__bulbs" />
        </div>

        <div className="machine__body">
          <div className="machine__window" role="group" aria-label={t('sl.reels')} tabIndex={0} onKeyDown={onKeyDown}>
            <span className="payline payline--l" aria-hidden="true" />
            <span className="payline payline--r" aria-hidden="true" />
            <div className="reels">
              {grid.map((col, i) => (
                <div key={i} className={`reel${spinning[i] ? ' is-spinning' : ''}`}>
                  {spinning[i] ? (
                    <div className="reel__strip" style={{ '--len': strips[i].length * 2 }} aria-hidden="true">
                      {[...strips[i], ...strips[i]].map((s, k) => (
                        <div key={k} className="reel__cell"><SlotSymbol symbol={s} /></div>
                      ))}
                    </div>
                  ) : (
                    <div className="reel__stop">
                      {col.map((s, k) => (
                        <div key={k} className={`reel__cell${k === 1 ? ' is-mid' : ''}${k === 1 && win ? ' is-win' : ''}`} aria-hidden={k !== 1}>
                          <SlotSymbol symbol={s} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button type="button" className={`lever${busy ? ' is-pulled' : ''}`} onClick={pull} disabled={busy || tokens < bet} aria-label={t('sl.lever', { n: bet })}>
            <span className="lever__arm" />
            <span className="lever__ball" />
            <span className="lever__base" />
          </button>
        </div>

        <div className="machine__panel">
          <div className="lcd" aria-live="polite">
            <span className="lcd__label">{t('sl.bet')}</span>
            <span className="lcd__val">{bet}</span>
            <span className="lcd__label">{t('sl.gain')}</span>
            <span className="lcd__val lcd__val--win">{win ? win.gain : 0}</span>
          </div>
          <button type="button" className="btn btn--memory cz-cta" onClick={pull} disabled={busy || tokens < bet}>
            {busy ? t('sl.busy') : t('sl.pull', { n: bet })}
          </button>
        </div>
      </div>

      <aside className="paytable" aria-labelledby="cz-paytable">
        <h3 id="cz-paytable">{t('sl.paytable')}</h3>
        <ul role="list">
          <li><span className="paytable__sym"><SlotSymbol symbol={SLOT_SYMBOLS[6]} /><SlotSymbol symbol={SLOT_SYMBOLS[6]} /><SlotSymbol symbol={SLOT_SYMBOLS[6]} /></span><b>x10</b></li>
          <li><span className="paytable__sym"><SlotSymbol symbol={SLOT_SYMBOLS[3]} /><SlotSymbol symbol={SLOT_SYMBOLS[3]} /><SlotSymbol symbol={SLOT_SYMBOLS[3]} /></span><b>x5</b></li>
          <li><span className="paytable__sym"><SlotSymbol symbol={SLOT_SYMBOLS[0]} /><SlotSymbol symbol={SLOT_SYMBOLS[0]} /><span className="paytable__any" role="img" aria-label={t('sl.any')}>?</span></span><b>x2</b></li>
        </ul>
        <p>{t('sl.payNote')}</p>
      </aside>
    </div>
  );
}
