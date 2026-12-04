// Carte d'une pièce : tirage cyanotype, effacé tant que le souvenir n'est pas restauré.
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import PlateImage from './PlateImage.jsx';
import FadedText from './FadedText.jsx';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function ExhibitCard({ exhibit, headingLevel = 3 }) {
  const { restored } = useVisitor();
  const { t } = useI18n();
  const isRestored = restored.has(exhibit.id);
  const H = `h${headingLevel}`;
  return (
    <article className={`ecard ecard--${exhibit.era} ${isRestored ? 'is-restored' : 'is-faded'}`} style={{ '--accent': `var(--hall-${exhibit.hall})` }}>
      <div className="ecard__plate" aria-hidden="true">
        <PlateImage media={exhibit.media} iconSize={44} width={480} />
        <span className="ecard__year">{exhibit.year}</span>
      </div>
      <div className="ecard__body">
        <div className="ecard__meta">
          <span className={`badge badge--${exhibit.era}`}>{t(`era.${exhibit.era}`)}</span>
          <span className="ecard__kind">{t(`type.${exhibit.type}`)}</span>
          <span className="ecard__kind">{t(`origin.${exhibit.origin}`)}</span>
        </div>
        <H className="ecard__title">
          <Link to={`/pieces/${exhibit.id}`} className="ecard__link">
            <FadedText text={exhibit.title} faded={!isRestored} strength={0.3} />
          </Link>
        </H>
        <FadedText as="p" className="ecard__summary" text={exhibit.summary} faded={!isRestored} strength={0.45} />
        <p className="ecard__status">
          {isRestored ? <><Icon name="eye" size={16} /> {t('card.restored')}</> : <><Icon name="clock" size={16} /> {t('card.fading')}</>}
        </p>
      </div>
    </article>
  );
}
