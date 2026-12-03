// Écho, le guide IA : panneau de discussion disponible sur toutes les pages.
// Les pages déclarent leur contexte avec useGuideContext(exhibit).
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api, emit } from '../api/client.js';
import { usePrefs } from '../hooks/usePrefs.jsx';
import { useI18n } from '../i18n/index.jsx';
import { ENUM_LEVELS } from '../lib/labels.js';
import Icon from './Icon.jsx';

const GuideCtx = createContext(null);

export function GuideProvider({ children }) {
  const [exhibit, setExhibit] = useState(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(null); // question envoyée depuis une page
  return <GuideCtx.Provider value={{ exhibit, setExhibit, open, setOpen, pending, setPending }}>{children}</GuideCtx.Provider>;
}

export const useGuide = () => useContext(GuideCtx);

/** Déclare la pièce affichée comme contexte du guide. */
export function useGuideContext(exhibit) {
  const { setExhibit } = useGuide();
  useEffect(() => {
    setExhibit(exhibit ? { id: exhibit.id, title: exhibit.title } : null);
    return () => setExhibit(null);
  }, [exhibit?.id, exhibit?.title, setExhibit]); // eslint-disable-line react-hooks/exhaustive-deps
}


export function GuidePanel() {
  const { exhibit, open, setOpen, pending, setPending } = useGuide();
  const { prefs, setPref } = usePrefs();
  const { t } = useI18n();
  const greeting = { role: 'model', text: t('guide.greeting'), greeting: true };
  const [messages, setMessages] = useState([]);
  const shown = [greeting, ...messages];
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (pending && open && !busy) {
      send(pending);
      setPending(null);
    }
  }, [pending, open]); // eslint-disable-line react-hooks/exhaustive-deps

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  async function send(text) {
    const msg = String(text || '').trim();
    if (!msg || busy) return;
    const history = messages.filter((m) => !m.error);
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setInput('');
    setBusy(true);
    emit('guide-asked', { exhibitId: exhibit?.id || null });
    try {
      const res = await api.post('/ai/guide', { message: msg, exhibitId: exhibit?.id, level: prefs.level, history }, { silent: true });
      setMessages((m) => [...m, { role: 'model', text: res.reply, fallback: res.fallback }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'model', text: e.status === 429 ? e.message : t('guide.offline'), error: true }]);
    } finally {
      setBusy(false);
    }
  }

  const suggestions = exhibit ? t('guide.sugExhibit', { title: exhibit.title }) : t('guide.sugFree');

  return (
    <>
      <button
        ref={toggleRef}
        className={`guide-toggle ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls="guide-panel"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="guide-toggle__orb" aria-hidden="true" />
        <span>{open ? t('guide.close') : t('guide.open')}</span>
      </button>

      <section
        id="guide-panel"
        className="guide"
        hidden={!open}
        aria-labelledby="guide-title"
        onKeyDown={(e) => e.key === 'Escape' && close()}
      >
        <header className="guide__head">
          <div>
            <h2 id="guide-title">{t('guide.title')}</h2>
            <p className="guide__ctx">{exhibit ? <>{t('guide.about')} <em>{exhibit.title}</em></> : t('guide.free')}</p>
          </div>
          <button className="icon-btn" onClick={close} aria-label={t('guide.closeLabel')}>
            <Icon name="close" />
          </button>
        </header>

        <label className="guide__level">
          <span>{t('guide.levelLabel')}</span>
          <select value={prefs.level} onChange={(e) => setPref('level', e.target.value)}>
            {ENUM_LEVELS.map((k) => <option key={k} value={k}>{t(`level.${k}`)}</option>)}
          </select>
        </label>

        <ol className="guide__list" ref={listRef} role="log" aria-live="polite" aria-label={t('guide.log')}>
          {shown.map((m, i) => (
            <li key={i} className={`msg msg--${m.role} ${m.error ? 'msg--error' : ''}`}>
              <span className="sr-only">{m.role === 'user' ? t('guide.you') : t('guide.echo')}</span>
              {formatText(m.text)}
            </li>
          ))}
          {busy && <li className="msg msg--model msg--typing"><span className="sr-only">{t('guide.thinking')}</span><i /><i /><i /></li>}
        </ol>

        <div className="guide__suggest" role="group" aria-label={t('guide.suggested')}>
          {suggestions.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)} disabled={busy}>{s}</button>
          ))}
        </div>

        <form className="guide__form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <label htmlFor="guide-input" className="sr-only">{t('guide.inputLabel')}</label>
          <input
            id="guide-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('guide.placeholder')}
            maxLength={500}
            autoComplete="off"
          />
          <button className="icon-btn guide__send" type="submit" disabled={busy || !input.trim()} aria-label={t('guide.send')}>
            <Icon name="send" />
          </button>
        </form>
      </section>
    </>
  );
}

/** Mise en forme minimale : **gras** et retours à la ligne, sans HTML injecté. */
function formatText(text) {
  return String(text).split('\n').map((line, i) => (
    <span key={i} className="msg__line">
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
        part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part
      )}
    </span>
  ));
}
