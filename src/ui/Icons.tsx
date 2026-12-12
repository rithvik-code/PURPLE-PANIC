import type { ItemDef } from '../game/content';

export function ItemIcon({ type, size = 30 }: { type: ItemDef['icon']; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (type) {
    case 'bottle':
      return (
        <svg {...common}>
          <path d="M13 4h6v4l2 3v17H11V11l2-3V4Z" />
          <path d="M11 17h10" />
          <path d="M14 20.5c1.5-1.4 2.5 1 4 0" stroke="#b44aff" />
          <path d="M12 4h8" />
        </svg>
      );
    case 'ticket':
      return (
        <svg {...common}>
          <path d="M4 10h24v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6v-5Z" />
          <path d="M12 11v14" strokeDasharray="2 2" />
          <path d="M16 15h8M16 19h6" />
        </svg>
      );
    case 'book':
      return (
        <svg {...common}>
          <path d="M6 6h14a4 4 0 0 1 4 4v18H10a4 4 0 0 1-4-4V6Z" />
          <path d="M6 24V8a2 2 0 0 1 2-2" />
          <circle cx="15" cy="15" r="3.4" stroke="#b44aff" />
          <path d="M15 11.6v6.8M11.6 15h6.8" stroke="#b44aff" />
        </svg>
      );
    case 'key':
      return (
        <svg {...common}>
          <circle cx="10" cy="12" r="4.5" />
          <path d="M13.5 15.5 24 26M20 22l2.5-2.5M23 25l2.5-2.5" />
        </svg>
      );
    case 'card':
      return (
        <svg {...common}>
          <rect x="3.5" y="7" width="25" height="18" rx="2" />
          <path d="M3.5 13h25" />
          <path d="M8 19h7M8 22h4" />
          <circle cx="23" cy="19" r="2.5" stroke="#b44aff" />
        </svg>
      );
    case 'pass':
      return (
        <svg {...common}>
          <rect x="6" y="3.5" width="20" height="25" rx="2" />
          <path d="M10 8h12M10 12h6" />
          <rect x="10" y="15.5" width="12" height="8" />
          <path d="M12 21h8" stroke="#b44aff" />
        </svg>
      );
    case 'artifact':
      return (
        <svg {...common}>
          <path d="M16 3l9 9-9 17L7 12l9-9Z" stroke="#b44aff" />
          <path d="M16 3v26M7 12h18" stroke="#b44aff" opacity="0.6" />
        </svg>
      );
    case 'note':
      return (
        <svg {...common}>
          <path d="M7 4h13l6 6v18H7V4Z" />
          <path d="M20 4v6h6" />
          <path d="M11 15h10M11 19h10M11 23h6" />
        </svg>
      );
    case 'map':
      return (
        <svg {...common}>
          <path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3V8Z" />
          <path d="M12 5v19M20 8v19" />
          <circle cx="21" cy="16" r="2" stroke="#b44aff" />
        </svg>
      );
    case 'record':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="2.4" stroke="#b44aff" />
          <path d="M16 5v3M16 24v3M5 16h3M24 16h3" />
        </svg>
      );
    case 'crystal':
      return (
        <svg {...common}>
          <path d="M16 3l7 8-7 18-7-18 7-8Z" stroke="#b44aff" />
          <path d="M9 11h14" stroke="#b44aff" opacity="0.7" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="6" y="6" width="20" height="20" />
        </svg>
      );
  }
}

export function Icon({
  name,
  size = 18,
}: {
  name: 'bag' | 'phone' | 'book' | 'pause' | 'gear' | 'trophy' | 'q' | 'play' | 'back' | 'help' | 'camera' | 'map' | 'qr' | 'chat' | 'wave';
  size?: number;
}) {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'bag':
      return (
        <svg {...p}>
          <path d="M4 8h16l-1.4 12H5.4L4 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...p}>
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path d="M10.5 19.5h3" />
        </svg>
      );
    case 'book':
      return (
        <svg {...p}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 0 4 23V5.5Z" />
          <path d="M20 3v18" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...p}>
          <path d="M9 5v14M15 5v14" />
        </svg>
      );
    case 'gear':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
        </svg>
      );
    case 'trophy':
      return (
        <svg {...p}>
          <path d="M7 4h10v6a5 5 0 0 1-10 0V4Z" />
          <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4M12 15v4M8.5 21h7" />
        </svg>
      );
    case 'q':
      return (
        <svg {...p}>
          <path d="M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 1.7v.5" />
          <circle cx="12" cy="18" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'play':
      return (
        <svg {...p}>
          <path d="M7 4.5 19 12 7 19.5v-15Z" />
        </svg>
      );
    case 'back':
      return (
        <svg {...p}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      );
    case 'help':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.4c-.7.3-1.2.9-1.2 1.7v.4" />
          <circle cx="12" cy="17" r="0.7" fill="currentColor" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...p}>
          <path d="M3 8h4l1.5-2h7L17 8h4v11H3V8Z" />
          <circle cx="12" cy="13.5" r="3.4" />
        </svg>
      );
    case 'map':
      return (
        <svg {...p}>
          <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z" />
          <path d="M9 4v14M15 6v14" />
        </svg>
      );
    case 'qr':
      return (
        <svg {...p}>
          <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z" />
          <path d="M14 14h3v3h-3zM19 19h2v2h-2zM14 20h2M20 14h1" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...p}>
          <path d="M4 5h16v11H9l-5 4V5Z" />
          <path d="M8 9h8M8 12h5" />
        </svg>
      );
    case 'wave':
      return (
        <svg {...p}>
          <path d="M3 12h2l2-6 3 13 3-16 3 12 2-3h3" />
        </svg>
      );
    default:
      return null;
  }
}
