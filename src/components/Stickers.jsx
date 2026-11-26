import React from 'react';

/**
 * Flat 2D Kawaii Stickers (design.md §A.2)
 * - Solid flat fills, NO outlines, NO gradients, NO inner shading
 * - Two small dark oval eyes + small U smile + optional pink cheeks
 * - Short black oval feet on character-like stickers
 * - Strictly decorative: aria-hidden="true", non-interactive
 */
export function Sticker({ name = 'star', size = 56, className = '' }) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 100 100',
    fill: 'none',
    'aria-hidden': 'true',
    className: `inline-block select-none pointer-events-none shrink-0 ${className}`,
  };

  switch (name) {
    case 'star':
      return (
        <svg {...commonProps}>
          {/* Feet */}
          <ellipse cx="38" cy="86" rx="9" ry="5.5" fill="#1E1E2C" />
          <ellipse cx="62" cy="86" rx="9" ry="5.5" fill="#1E1E2C" />
          {/* Rounded flat star */}
          <path
            d="M50 10 C53 10 58 26 62 30 C66 34 84 34 86 38 C88 42 74 53 72 58 C70 63 75 79 71 82 C67 85 54 75 50 75 C46 75 33 85 29 82 C25 79 30 63 28 58 C26 53 12 42 14 38 C16 34 34 34 38 30 C42 26 47 10 50 10 Z"
            fill="#FFC928"
          />
          {/* Face */}
          <ellipse cx="43" cy="48" rx="3" ry="4.5" fill="#1E1E2C" />
          <ellipse cx="57" cy="48" rx="3" ry="4.5" fill="#1E1E2C" />
          <path d="M45 56 Q50 61 55 56" stroke="#1E1E2C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="54" r="4" fill="#FF8FA3" opacity="0.65" />
          <circle cx="64" cy="54" r="4" fill="#FF8FA3" opacity="0.65" />
        </svg>
      );

    case 'flower':
      return (
        <svg {...commonProps}>
          {/* Stem & leaves */}
          <rect x="46" y="64" width="8" height="24" rx="4" fill="#19B98C" />
          <ellipse cx="35" cy="82" rx="12" ry="6" transform="rotate(-18 35 82)" fill="#19B98C" />
          <ellipse cx="65" cy="82" rx="12" ry="6" transform="rotate(18 65 82)" fill="#19B98C" />
          {/* Petals */}
          <circle cx="50" cy="24" r="15" fill="#FF79B0" />
          <circle cx="69" cy="37" r="15" fill="#FF79B0" />
          <circle cx="62" cy="58" r="15" fill="#FF79B0" />
          <circle cx="38" cy="58" r="15" fill="#FF79B0" />
          <circle cx="31" cy="37" r="15" fill="#FF79B0" />
          {/* Center */}
          <circle cx="50" cy="44" r="15" fill="#FFC928" />
          {/* Face */}
          <ellipse cx="45" cy="42" rx="2.6" ry="3.8" fill="#1E1E2C" />
          <ellipse cx="55" cy="42" rx="2.6" ry="3.8" fill="#1E1E2C" />
          <path d="M46 49 Q50 53 54 49" stroke="#1E1E2C" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'cloud':
      return (
        <svg {...commonProps}>
          {/* Feet */}
          <ellipse cx="37" cy="79" rx="9" ry="5.5" fill="#6827C7" />
          <ellipse cx="63" cy="79" rx="9" ry="5.5" fill="#6827C7" />
          {/* Cloud puffs */}
          <circle cx="30" cy="56" r="18" fill="#6DB8FF" />
          <circle cx="70" cy="56" r="18" fill="#6DB8FF" />
          <circle cx="42" cy="40" r="19" fill="#6DB8FF" />
          <circle cx="60" cy="42" r="17" fill="#6DB8FF" />
          <rect x="28" y="48" width="44" height="26" rx="12" fill="#6DB8FF" />
          {/* Face */}
          <ellipse cx="43" cy="53" rx="2.8" ry="4.2" fill="#1E1E2C" />
          <ellipse cx="57" cy="53" rx="2.8" ry="4.2" fill="#1E1E2C" />
          <path d="M46 61 Q50 65 54 61" stroke="#F45B5B" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'pencil':
      return (
        <svg {...commonProps}>
          <g transform="rotate(14 50 50)">
            {/* Eraser */}
            <rect x="34" y="10" width="32" height="16" rx="6" fill="#FF85B3" />
            {/* Body */}
            <rect x="34" y="24" width="32" height="44" fill="#FFC928" />
            {/* Tip */}
            <polygon points="34,68 66,68 50,90" fill="#FFE6B3" />
            <polygon points="44,82 56,82 50,90" fill="#1E1E2C" />
            {/* Face */}
            <ellipse cx="44" cy="44" rx="2.6" ry="4" fill="#1E1E2C" />
            <ellipse cx="56" cy="44" rx="2.6" ry="4" fill="#1E1E2C" />
            <path d="M46 52 Q50 56 54 52" stroke="#1E1E2C" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case 'butterfly':
      return (
        <svg {...commonProps}>
          {/* Wings */}
          <ellipse cx="30" cy="40" rx="20" ry="18" transform="rotate(-15 30 40)" fill="#438FE8" />
          <ellipse cx="70" cy="40" rx="20" ry="18" transform="rotate(15 70 40)" fill="#438FE8" />
          <ellipse cx="33" cy="64" rx="15" ry="13" transform="rotate(15 33 64)" fill="#6DB8FF" />
          <ellipse cx="67" cy="64" rx="15" ry="13" transform="rotate(-15 67 64)" fill="#6DB8FF" />
          {/* Wing dots */}
          <circle cx="27" cy="38" r="5" fill="#FFC928" />
          <circle cx="73" cy="38" r="5" fill="#FFC928" />
          {/* Body */}
          <rect x="43" y="28" width="14" height="48" rx="7" fill="#19B98C" />
          {/* Face */}
          <ellipse cx="47" cy="43" rx="2" ry="3.2" fill="#1E1E2C" />
          <ellipse cx="53" cy="43" rx="2" ry="3.2" fill="#1E1E2C" />
          <path d="M47.5 50 Q50 53 52.5 50" stroke="#1E1E2C" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'duck':
      return (
        <svg {...commonProps}>
          {/* Feet */}
          <ellipse cx="42" cy="84" rx="9" ry="5" fill="#1E1E2C" />
          <ellipse cx="64" cy="84" rx="9" ry="5" fill="#1E1E2C" />
          {/* Body */}
          <ellipse cx="56" cy="64" rx="28" ry="19" fill="#FFC928" />
          {/* Head */}
          <circle cx="42" cy="40" r="20" fill="#FFC928" />
          {/* Beak */}
          <ellipse cx="22" cy="44" rx="10" ry="5.5" fill="#FF7A3D" />
          {/* Face */}
          <ellipse cx="38" cy="37" rx="2.8" ry="4" fill="#1E1E2C" />
          <ellipse cx="48" cy="37" rx="2.8" ry="4" fill="#1E1E2C" />
        </svg>
      );

    case 'sun':
      return (
        <svg {...commonProps}>
          {/* Rays */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="47"
              y="8"
              width="6"
              height="14"
              rx="3"
              fill="#FFC928"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="24" fill="#FF8C3B" />
          <ellipse cx="43" cy="47" rx="2.8" ry="4" fill="#1E1E2C" />
          <ellipse cx="57" cy="47" rx="2.8" ry="4" fill="#1E1E2C" />
          <path d="M44 55 Q50 61 56 55" stroke="#1E1E2C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'bunny':
      return (
        <svg {...commonProps}>
          {/* Feet */}
          <ellipse cx="38" cy="85" rx="10" ry="5.5" fill="#1E1E2C" />
          <ellipse cx="62" cy="85" rx="10" ry="5.5" fill="#1E1E2C" />
          {/* Ears */}
          <rect x="28" y="10" width="16" height="36" rx="8" fill="#FFF7EE" />
          <rect x="32" y="16" width="8" height="22" rx="4" fill="#FF94B2" />
          <rect x="56" y="10" width="16" height="36" rx="8" fill="#FFF7EE" />
          <rect x="60" y="16" width="8" height="22" rx="4" fill="#FF94B2" />
          {/* Body */}
          <rect x="22" y="34" width="56" height="48" rx="24" fill="#FFF7EE" />
          {/* Face */}
          <ellipse cx="43" cy="55" rx="2.8" ry="4.2" fill="#438FE8" />
          <ellipse cx="57" cy="55" rx="2.8" ry="4.2" fill="#438FE8" />
          <ellipse cx="50" cy="61" rx="3.5" ry="2.5" fill="#FF85B3" />
          <circle cx="34" cy="62" r="4" fill="#FF94B2" opacity="0.6" />
          <circle cx="66" cy="62" r="4" fill="#FF94B2" opacity="0.6" />
        </svg>
      );

    case 'gift':
      return (
        <svg {...commonProps}>
          {/* Feet */}
          <ellipse cx="38" cy="86" rx="9" ry="5" fill="#1E1E2C" />
          <ellipse cx="62" cy="86" rx="9" ry="5" fill="#1E1E2C" />
          {/* Bow */}
          <ellipse cx="40" cy="22" rx="12" ry="8" transform="rotate(-20 40 22)" fill="#438FE8" />
          <ellipse cx="60" cy="22" rx="12" ry="8" transform="rotate(20 60 22)" fill="#438FE8" />
          {/* Box */}
          <rect x="20" y="32" width="60" height="50" rx="8" fill="#FF79B0" />
          <rect x="16" y="26" width="68" height="14" rx="5" fill="#FF94C2" />
          {/* Ribbon */}
          <rect x="44" y="26" width="12" height="56" fill="#438FE8" />
          {/* Face */}
          <ellipse cx="43" cy="55" rx="2.8" ry="4" fill="#1E1E2C" />
          <ellipse cx="57" cy="55" rx="2.8" ry="4" fill="#1E1E2C" />
          <path d="M46 63 Q50 67 54 63" stroke="#C93636" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'rainbow':
      return (
        <svg {...commonProps}>
          <ellipse cx="22" cy="80" rx="9" ry="5" fill="#1E1E2C" />
          <ellipse cx="78" cy="80" rx="9" ry="5" fill="#1E1E2C" />
          <path d="M16 78 A34 34 0 0 1 84 78" stroke="#FF79B0" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M24 78 A26 26 0 0 1 76 78" stroke="#FFC928" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M32 78 A18 18 0 0 1 68 78" stroke="#19B98C" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="45" cy="56" rx="2.5" ry="3.5" fill="#1E1E2C" />
          <ellipse cx="55" cy="56" rx="2.5" ry="3.5" fill="#1E1E2C" />
          <path d="M47 63 Q50 66 53 63" stroke="#1E1E2C" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'moon':
      return (
        <svg {...commonProps}>
          <path
            d="M64 20 C42 20 24 38 24 60 C24 78 38 90 58 90 C70 90 80 84 85 75 C70 78 54 68 54 50 C54 38 58 28 64 20 Z"
            fill="#FFC928"
          />
          {/* Sleepy hat */}
          <path d="M48 22 Q64 8 76 26 Z" fill="#438FE8" />
          <circle cx="76" cy="26" r="5" fill="#FF79B0" />
          {/* Closed eyes */}
          <path d="M36 56 Q40 60 44 56" stroke="#1E1E2C" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M48 64 Q52 68 56 64" stroke="#1E1E2C" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'balloon':
      return (
        <svg {...commonProps}>
          <path d="M50 68 Q44 78 52 86 Q56 90 48 96" stroke="#1E1E2C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="50" cy="40" rx="26" ry="30" fill="#FFC928" />
          <polygon points="45,69 55,69 50,74" fill="#FFC928" />
          <ellipse cx="43" cy="37" rx="2.8" ry="4.2" fill="#1E1E2C" />
          <ellipse cx="57" cy="37" rx="2.8" ry="4.2" fill="#1E1E2C" />
          <path d="M45 46 Q50 51 55 46" stroke="#1E1E2C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );

    default:
      return (
        <svg {...commonProps}>
          <circle cx="50" cy="50" r="32" fill="#FFC928" />
          <ellipse cx="42" cy="46" rx="3" ry="4" fill="#1E1E2C" />
          <ellipse cx="58" cy="46" rx="3" ry="4" fill="#1E1E2C" />
          <path d="M44 56 Q50 61 56 56" stroke="#1E1E2C" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}
