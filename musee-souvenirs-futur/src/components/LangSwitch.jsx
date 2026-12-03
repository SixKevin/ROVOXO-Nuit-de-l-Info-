// Sélecteur de langue FR / EN avec drapeaux (SVG : les émojis drapeaux ne s'affichent pas sous Windows).
import { useI18n } from '../i18n/index.jsx';

const FlagFR = () => (
  <svg viewBox="0 0 3 2" width="22" height="15" aria-hidden="true" focusable="false">
    <rect width="1" height="2" fill="#002395" /><rect x="1" width="1" height="2" fill="#fff" /><rect x="2" width="1" height="2" fill="#ED2939" />
  </svg>
);
const FlagUK = () => (
  <svg viewBox="0 0 60 30" width="22" height="15" aria-hidden="true" focusable="false">
    <clipPath id="ukc"><path d="M0,0 v30 h60 v-30 z" /></clipPath>
    <clipPath id="ukt"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
    <g clipPath="url(#ukc)">
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#ukt)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </g>
  </svg>
);

export default function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t('lang.group')}>
      <button type="button" lang="fr" className={lang === 'fr' ? 'is-active' : ''} aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>
        <FlagFR /><span>FR</span><span className="sr-only"> {t('lang.fr')}</span>
      </button>
      <button type="button" lang="en" className={lang === 'en' ? 'is-active' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        <FlagUK /><span>EN</span><span className="sr-only"> {t('lang.en')}</span>
      </button>
    </div>
  );
}
