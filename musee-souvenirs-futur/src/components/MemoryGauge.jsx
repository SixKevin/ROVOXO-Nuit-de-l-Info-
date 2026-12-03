// Jauge collective « L'Humanité se souvient à X % » + souvenirs restaurés par le visiteur.
import { useVisitor } from '../hooks/useVisitor.jsx';

export default function MemoryGauge({ compact = false, total }) {
  const { stats, restored } = useVisitor();
  const memory = stats?.memory ?? 0;
  return (
    <div className={`gauge ${compact ? 'gauge--compact' : ''}`}>
      <div className="gauge__label">
        <span>L'Humanité se souvient à</span> <strong>{memory} %</strong>
      </div>
      <div className="gauge__track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={memory} aria-label="Mémoire collective restaurée">
        <span className="gauge__fill" style={{ width: `${memory}%` }} />
      </div>
      {!compact && (
        <p className="gauge__mine">
          Vous avez restauré <strong>{restored.size}</strong>{total ? ` souvenir${restored.size > 1 ? 's' : ''} sur ${total}` : ` souvenir${restored.size > 1 ? 's' : ''}`}.
          {stats && <> {stats.visitors} visiteur{stats.visitors > 1 ? 's ont' : ' a'} déjà participé.</>}
        </p>
      )}
    </div>
  );
}
