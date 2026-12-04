import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { initChallenges } from './lib/extensions.js';
import { bootLoader } from './loader/bridge.js';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/400-italic.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/libre-caslon-display/400.css';
import '@fontsource/libre-caslon-text/400.css';
import '@fontsource/libre-caslon-text/400-italic.css';
import '@fontsource/libre-caslon-text/700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import '@fontsource/orbitron/500.css';
import '@fontsource/orbitron/700.css';
import './styles/future.css';

// Les défis s'initialisent d'abord (ex. le loader s'enregistre), puis l'écran de démarrage s'affiche.
initChallenges();
const doneBoot = bootLoader();

function Boot() {
  useEffect(() => {
    const t = setTimeout(doneBoot, 350);
    return () => clearTimeout(t);
  }, []);
  return <App />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Boot />
  </StrictMode>
);
