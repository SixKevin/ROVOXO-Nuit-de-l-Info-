// React 18+ — hook réutilisable autour du loader.
import { useEffect, useMemo } from 'react';
import { createLithaLoader } from '@rovoxo/litha-coffee-loader';

export function useLithaLoader(options) {
  const loader = useMemo(() => (typeof window !== 'undefined' ? createLithaLoader(options) : null), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => loader?.destroy(), [loader]);
  return loader;
}

export default function SaveButton() {
  const loader = useLithaLoader({ drink: 'cappuccino', delay: 200 });

  async function save() {
    await loader.track(async (onProgress) => {
      onProgress(20);
      await fetch('/api/save', { method: 'POST' });
      onProgress(90);
    });
  }

  return <button onClick={save}>Enregistrer</button>;
}
