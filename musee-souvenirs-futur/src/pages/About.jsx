import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function About() {
  const { t } = useI18n();
  usePageTitle(t('about.title'));
  return (
    <div className="page container--narrow prose-block stack" style={{ '--stack': 'var(--sp-5)' }}>
      <h1>{t('about.title')}</h1>
      <p className="lead">{t('about.lead')}</p>
      <section className="stack">
        <h2>{t('about.principle')}</h2>
        <p>{t('about.principleText')}</p>
      </section>
      <section className="stack">
        <h2>{t('about.truth')}</h2>
        <p>{t('about.truthText')}</p>
      </section>
      <section className="stack">
        <h2>{t('about.ai')}</h2>
        <p>{t('about.aiText')}</p>
      </section>
      <section className="stack">
        <h2>{t('about.credits')}</h2>
        <p>{t('about.creditsText')}</p>
        <p><Link to="/accessibilite">{t('about.a11yLink')}</Link></p>
      </section>
    </div>
  );
}
