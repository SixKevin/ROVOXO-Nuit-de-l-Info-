// Jauge personnelle « Votre musée se souvient à X % » : part des pièces que CE visiteur a restaurées
// (0 % à la première visite). La mémoire collective de tous les visiteurs reste affichée sur l'accueil.
import { useVisitor } from '../hooks/useVisitor.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useI18n } from '../i18n/index.jsx';

export default function MemoryGauge({ compact = false, total: totalProp }) {
  const { stats, restored } = useVisitor();
  const { t } = useI18n();
  // Nombre de pièces du musée : fourni par la page, sinon calculé depuis la liste des salles.
  const halls = useFetch(totalProp ? null : '/halls');
  const total = totalProp || halls.data?.reduce((n, h) => n + h.count, 0) || 0;
  const mine = total ? Math.min(100, Math.round((restored.size / total) * 100)) : 0;
  return (
    <div className={`gauge ${compact ? 'gauge--compact' : ''}`}>
      <div className="gauge__label">
        <span>{t('gauge.label')}</span> <strong>{mine} %</strong>
      </div>
      <div className="gauge__track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={mine} aria-label={t('gauge.aria')}>
        <span className="gauge__fill" style={{ width: `${mine}%` }} />
      </div>
      {!compact && (
        <p className="gauge__mine">
          {t('gauge.mine', { n: restored.size, total })}
          {stats && t('gauge.collective', { n: stats.memory ?? 0 })}
          {stats && t('gauge.visitors', { n: stats.visitors })}
        </p>
      )}
    </div>
  );
}
