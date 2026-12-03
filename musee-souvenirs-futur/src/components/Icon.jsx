// Jeu d'icônes au trait (24×24, currentColor). Décoratives par défaut (aria-hidden).
// Ajouter une icône = ajouter une entrée au dictionnaire.
const P = {
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  rocket: <><path d="M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10Z" /><circle cx="12" cy="10" r="2" /><path d="M9 16l-2 4 3-1M15 16l2 4-3-1" /></>,
  hands: <><path d="M3 13l4-4 3 3 3-3 4 4" /><path d="M7 9l2-2a2 2 0 0 1 2.8 0L13 8M3 13l5 5a3 3 0 0 0 4 0l9-9" /></>,
  spark: <path d="M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7L12 2ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />,
  dna: <path d="M7 3c0 6 10 6 10 12M17 3c0 6-10 6-10 12M7 21c0-2 1-3 2.5-4M17 21c0-2-1-3-2.5-4M8 6h8M8.5 12h7M9 18h6" />,
  flask: <><path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 9V3" /><path d="M7.5 15h9" /></>,
  atom: <><circle cx="12" cy="12" r="1.6" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></>,
  leaf: <><path d="M20 4c-9 0-15 4-15 11 0 2 1 4 2 5 7 0 13-5 13-16Z" /><path d="M5 20c3-5 7-8 11-10" /></>,
  hand: <path d="M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 8-7 8-3 0-4.5-1.5-6-4l-1.5-3a1.5 1.5 0 0 1 2.5-1.5L8 15" />,
  comet: <><circle cx="16" cy="8" r="4" /><path d="M13 11L3 21M12.5 8.5L5 13M15.5 12.5L11 19" /></>,
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
  wrench: <path d="M14.5 6.5a4 4 0 0 1 5-3.8l-2.6 2.6.4 2.5 2.5.4 2.6-2.6a4 4 0 0 1-5.2 4.9L8 19.7a2 2 0 0 1-2.8-2.8l9.2-9.2c-.1-.4 0-.8.1-1.2Z" />,
  box: <><path d="M3 7l9-4 9 4v10l-9 4-9-4V7Z" /><path d="M3 7l9 4 9-4M12 11v10" /></>,
  bottle: <path d="M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3V2ZM8 12h8M8 16h8" />,
  umbrella: <><path d="M2 12a10 10 0 0 1 20 0Z" /><path d="M12 12v7a2 2 0 0 0 4 0M12 2v1" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chat: <path d="M4 5h16v11H9l-5 4V5Z" />,
  send: <path d="M4 12l16-8-6 16-2-7-8-1Z" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  play: <path d="M7 4l13 8-13 8V4Z" />,
  pause: <path d="M7 4h3v16H7zM14 4h3v16h-3z" />,
  volume: <path d="M4 9h4l5-4v14l-5-4H4V9ZM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  map: <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15" />,
  timeline: <path d="M3 12h18M6 8v8M12 6v12M18 9v6" />,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2Z" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  seed: <><path d="M12 21v-8" /><path d="M12 13c0-4 3-7 8-7 0 5-3 7-8 7ZM12 15c0-3-2.5-5-7-5 0 4 2.5 5 7 5Z" /></>
};

export default function Icon({ name, size = 24, label, className, strokeWidth = 1.8 }) {
  const content = P[name] || P.spark;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {content}
    </svg>
  );
}
