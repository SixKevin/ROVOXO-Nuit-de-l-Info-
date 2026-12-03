// Texte « effacé » : certaines lettres pâlissent (souvenir non restauré).
// Le texte complet reste lu par les lecteurs d'écran (sr-only) ; l'effet est purement visuel.
// Désactivable : <html data-fade="off"> (page Accessibilité).
import { memo } from 'react';

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * @param {string} text
 * @param {boolean} faded  true = souvenir effacé
 * @param {number} strength 0..1 proportion de lettres pâlies
 * @param {string} as élément HTML
 */
function FadedText({ text, faded, strength = 0.4, as: Tag = 'span', className = '' }) {
  if (!faded) return <Tag className={className}>{text}</Tag>;
  const seed = hash(text);
  return (
    <Tag className={`faded ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((ch, i) => {
          if (ch === ' ') return ' ';
          const r = ((seed ^ Math.imul(i + 1, 2654435761)) >>> 0) % 1000 / 1000;
          if (r > strength) return <span key={i}>{ch}</span>;
          const lvl = r < strength / 3 ? 'f3' : r < (strength * 2) / 3 ? 'f2' : 'f1';
          return <span key={i} className={`faded__c faded__c--${lvl}`}>{ch}</span>;
        })}
      </span>
    </Tag>
  );
}

export default memo(FadedText);
