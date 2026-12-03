// Emplacement d'extension : affiche les composants que les défis y injectent.
import { slotComponents } from '../lib/extensions.js';
import ErrorBoundary from './ErrorBoundary.jsx';

export default function Slot({ name, ...props }) {
  const comps = slotComponents(name);
  if (!comps.length) return null;
  return comps.map((C, i) => (
    <ErrorBoundary key={i} silent>
      <C {...props} />
    </ErrorBoundary>
  ));
}
