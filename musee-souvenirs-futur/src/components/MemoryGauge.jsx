// Jauge collective « L'Humanité se souvient à X % » + souvenirs restaurés par le visiteur.
import { useVisitor } from '../hooks/useVisitor.jsx';
import { useI18n } from '../i18n/index.jsx';

export default function MemoryGauge({ compact = false, total }) {
  const { stats, restored } = useVisitor();
  const { t } = useI18n();
  const memory = stats?.memory ?? 0;
  return (
    <div className={`gauge ${compact ? 'gauge--compact' : ''}`}>
      <div className="gauge__label">
        <span>{t('gauge.label')}</span> <strong>{memory} %</strong>
      </div>
      <div className="gauge__track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={memory} aria-label={t('gauge.aria')}>
        <span className="gauge__fill" style={{ width: `${memory}%` }} />
      </div>
      {!compact && (
        <p className="gauge__mine">
          {t('gauge.mine', { n: restored.size, total })}
          {stats && t('gauge.visitors', { n: stats.visitors })}
        </p>
      )}
    </div>
  );
}
