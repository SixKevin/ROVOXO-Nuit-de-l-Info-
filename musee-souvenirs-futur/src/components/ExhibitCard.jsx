// Carte d'une pièce : tirage cyanotype, effacé tant que le souvenir n'est pas restauré.
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import FadedText from './FadedText.jsx';
import { useVisitor } from '../hooks/useVisitor.jsx';
import { TYPE_LABELS, ORIGIN_LABELS, ERA_LABELS } from '../lib/labels.js';

export default function ExhibitCard({ exhibit, headingLevel = 3 }) {
  const { restored } = useVisitor();
  const isRestored = restored.has(exhibit.id);
  const H = `h${headingLevel}`;
  return (
    <article className={`ecard ecard--${exhibit.era} ${isRestored ? 'is-restored' : 'is-faded'}`} style={{ '--accent': `var(--hall-${exhibit.hall})` }}>
      <div className="ecard__plate" aria-hidden="true">
        <Icon name={exhibit.media?.icon} size={44} strokeWidth={1.4} />
        <span className="ecard__year">{exhibit.year}</span>
      </div>
      <div className="ecard__body">
        <div className="ecard__meta">
          <span className={`badge badge--${exhibit.era}`}>{ERA_LABELS[exhibit.era]}</span>
          <span className="ecard__kind">{TYPE_LABELS[exhibit.type]}</span>
          <span className="ecard__kind">{ORIGIN_LABELS[exhibit.origin]}</span>
        </div>
        <H className="ecard__title">
          <Link to={`/pieces/${exhibit.id}`} className="ecard__link">
            <FadedText text={exhibit.title} faded={!isRestored} strength={0.3} />
          </Link>
        </H>
        <FadedText as="p" className="ecard__summary" text={exhibit.summary} faded={!isRestored} strength={0.45} />
        <p className="ecard__status">
          {isRestored ? <><Icon name="eye" size={16} /> Souvenir restauré</> : <><Icon name="clock" size={16} /> Souvenir en train de s'effacer</>}
        </p>
      </div>
    </article>
  );
}
