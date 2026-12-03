import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { initChallenges } from './lib/extensions.js';
import { bootLoader } from './loader/bridge.js';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';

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
