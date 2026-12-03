// Icônes propres au défi ; à défaut, on réutilise celles du musée.
import Icon from '../../components/Icon.jsx';

const P = {
  sock: <path d="M9 3h6v8l3.5 4.5a3 3 0 0 1-.5 4.2l-.5.4a3 3 0 0 1-4.2-.4L9 14V3ZM9 7h6" />,
  bike: <><circle cx="6" cy="16" r="4" /><circle cx="18" cy="16" r="4" /><path d="M6 16l4-8h5l3 8M10 8l3 8h-7M14 5h3" /></>,
  shield: <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3ZM9 12l2 2 4-4" />,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  road: <path d="M8 3L4 21M16 3l4 18M12 4v3M12 10v4M12 17v3" />,
  feather: <path d="M20 4c-8 0-13 5-13 12v4M7 16c5 0 9-3 10-8M10 12h5" />,
  ruler: <><rect x="2.5" y="8" width="19" height="8" rx="1.5" /><path d="M6 8v3M9.5 8v4M13 8v3M16.5 8v4" /></>,
  layers: <path d="M12 3l9 5-9 5-9-5 9-5ZM3 13l9 5 9-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  helmet: <path d="M3 15a9 9 0 0 1 18 0v1H3v-1ZM8 7l2 4M13 6.2l.5 4.8M3 16l2 3h4" />,
  gauge: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="M12 18l4-6" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
  cart: <><path d="M3 4h2l2.5 11h11L21 7H6.2" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>,
  recycle: <path d="M7 19H4l3-5M17 19h3l-3-5M9 6l3-3 3 3M12 3v6M7 14l-2-3 3-1M17 14l2-3-3-1M8 19h8" />,
  text: <path d="M4 7V5h16v2M12 5v14M9 19h6" />,
  book: <path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5ZM12 6v14M7 8.5h2M7 11.5h2M15 8.5h2M15 11.5h2" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /><circle cx="12" cy="12" r="6.5" /></>,
  bars: <path d="M5 20V12M10 20V6M15 20V9M20 20V4" />,
  museum: <path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18M3 9h18" />
};

export default function DkIcon({ name, size = 22, label, strokeWidth = 1.8, className }) {
  if (!P[name]) return <Icon name={name} size={size} label={label} strokeWidth={strokeWidth} className={className} />;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      {P[name]}
    </svg>
  );
}
