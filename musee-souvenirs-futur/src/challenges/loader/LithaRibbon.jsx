// Bandeau d'angle Litha Espresso (logo officiel), animé comme un drapeau au vent — page « Machine à café ».
// Ondulation : filtre SVG (turbulence adoucie + déplacement) + reflets de plis qui glissent + léger balancement (CSS).
// Mouvement réduit : bandeau immobile.
// Le bandeau est rendu DANS la barre de navigation (portail React) et pend sous son bord bas :
// la barre étant « sticky », le drapeau reste accroché à elle pendant le défilement.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from '../../hooks/usePrefs.jsx';

// Logo officiel fourni par Litha : le bandeau vert + le logo blanc (viewBox 499.58 × 386.44)
const LOGO = '/litha/litha-logo.svg';
const W = 499.58;
const H = 386.44;
const BAND = '0,0 363.74,0 499.58,225.75 232.53,386.44';
// Prolongement au-dessus du bord haut : l'ancrage ne laisse jamais voir de vide quand le tissu ondule
const TOP_EXTENSION = '-27,-45 337,-45 363.74,1 0.5,1';

export default function LithaRibbon({ href, label }) {
  const still = useReducedMotion();
  const [host, setHost] = useState(null);
  useEffect(() => { setHost(document.querySelector('.site-header')); }, []);

  const ribbon = (
    <a className={`litha-ribbon ${still ? 'is-still' : ''}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${H}`} width="222" height="172" aria-hidden="true" focusable="false">
        <defs>
          <filter id="litha-wave" x="-10%" y="-12%" width="120%" height="124%">
            <feTurbulence type="turbulence" baseFrequency="0.0022 0.007" numOctaves="1" seed="4" result="noise">
              {!still && <animate attributeName="baseFrequency" dur="6s" values="0.0022 0.007;0.003 0.0095;0.0022 0.007" repeatCount="indefinite" />}
            </feTurbulence>
            {/* bruit adouci : de grandes ondulations régulières, sans bords déchirés */}
            <feGaussianBlur in="noise" stdDeviation="9" result="soft" />
            <feDisplacementMap in="SourceGraphic" in2="soft" scale={still ? 0 : 22} xChannelSelector="R" yChannelSelector="G" />
          </filter>
          {/* Reflets perpendiculaires à la longueur du bandeau, qui glissent comme des plis */}
          <linearGradient id="litha-folds" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="158" y2="-95" spreadMethod="repeat">
            <stop offset="0" stopColor="#000" stopOpacity=".16" />
            <stop offset=".35" stopColor="#fff" stopOpacity=".10" />
            <stop offset=".55" stopColor="#fff" stopOpacity=".02" />
            <stop offset="1" stopColor="#000" stopOpacity=".16" />
            {!still && <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="158 95" dur="2.4s" repeatCount="indefinite" />}
          </linearGradient>
          <clipPath id="litha-band"><polygon points={BAND} /></clipPath>
        </defs>
        <g filter={still ? undefined : 'url(#litha-wave)'}>
          <polygon points={TOP_EXTENSION} fill="#006638" />
          <image href={LOGO} x="0" y="0" width={W} height={H} />
          <polygon points={BAND} fill="url(#litha-folds)" clipPath="url(#litha-band)" />
        </g>
      </svg>
    </a>
  );
  // Sans barre de navigation trouvée (cas improbable), le bandeau reste en haut de la page
  return host ? createPortal(ribbon, host) : ribbon;
}
