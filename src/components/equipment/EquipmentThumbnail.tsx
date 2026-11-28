import type { ReactNode } from 'react'
import { EQUIPMENT_PALETTE as C } from './palette'

/** Flat SVG drawings for the equipment cards: one canvas for the whole page stays in the detail panel. */
const DRAWINGS: Record<string, ReactNode> = {
  'inclined-plane': (
    <>
      <rect x="14" y="70" width="92" height="8" rx="2" fill={C.base} />
      <path d="M18 70 L102 70 L102 28 Z" fill={C.metal} />
      <path d="M18 70 L102 28" stroke={C.steel} strokeWidth="2" />
      <g transform="rotate(-26.6 64 46)">
        <rect x="54" y="34" width="20" height="12" rx="1.5" fill={C.accent} />
      </g>
    </>
  ),
  pendulum: (
    <>
      <rect x="20" y="76" width="46" height="6" rx="2" fill={C.base} />
      <rect x="30" y="12" width="4" height="64" fill={C.steel} />
      <rect x="30" y="12" width="60" height="4" rx="1" fill={C.metal} />
      <line x1="78" y1="16" x2="90" y2="60" stroke={C.rope} strokeWidth="1.5" />
      <circle cx="91" cy="64" r="7" fill={C.accent} />
    </>
  ),
  spring: (
    <>
      <rect x="30" y="8" width="60" height="5" rx="2" fill={C.steel} />
      <path d="M60 13 v5" stroke={C.metal} strokeWidth="2" />
      <path
        d="M60 18 l12 4 l-24 4 l24 4 l-24 4 l24 4 l-24 4 l24 4 l-24 4 l12 4"
        fill="none"
        stroke={C.metal}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M60 58 v4" stroke={C.metal} strokeWidth="2" />
      <rect x="49" y="62" width="22" height="18" rx="2" fill={C.accent} />
    </>
  ),
  pulley: (
    <>
      <rect x="40" y="6" width="40" height="5" rx="2" fill={C.steel} />
      <path d="M50 11 L52 30 M70 11 L68 30" stroke={C.steel} strokeWidth="3" />
      <circle cx="60" cy="32" r="15" fill={C.metal} />
      <circle cx="60" cy="32" r="11" fill="none" stroke={C.steel} strokeWidth="1.5" />
      <circle cx="60" cy="32" r="3" fill={C.base} />
      <path d="M45 32 V70 M75 32 V58" stroke={C.rope} strokeWidth="2" />
      <path d="M75 58 v4 a4 4 0 1 1 -6 3" fill="none" stroke={C.steel} strokeWidth="2" />
      <rect x="37" y="70" width="16" height="12" rx="2" fill={C.accent} />
    </>
  ),
  battery: (
    <>
      <rect x="22" y="30" width="76" height="40" rx="5" fill={C.base} />
      <rect x="22" y="30" width="76" height="12" rx="5" fill={C.steel} />
      <rect x="36" y="20" width="10" height="10" rx="2" fill={C.red} />
      <rect x="74" y="20" width="10" height="10" rx="2" fill={C.metal} />
      <path d="M36 56 h10 M41 51 v10" stroke={C.red} strokeWidth="3" strokeLinecap="round" />
      <path d="M74 56 h10" stroke={C.plastic} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  resistor: (
    <>
      <path d="M8 45 H36 M84 45 H112" stroke={C.metal} strokeWidth="3" strokeLinecap="round" />
      <rect x="34" y="34" width="52" height="22" rx="10" fill={C.beige} />
      <rect x="44" y="34" width="5" height="22" fill={C.copper} />
      <rect x="54" y="34" width="5" height="22" fill={C.ink} />
      <rect x="64" y="34" width="5" height="22" fill={C.red} />
      <rect x="75" y="34" width="4" height="22" fill="#c8a24a" />
    </>
  ),
  ammeter: (
    <>
      <rect x="22" y="14" width="76" height="62" rx="6" fill={C.base} />
      <circle cx="60" cy="44" r="24" fill={C.plastic} />
      <path d="M42 44 A18 18 0 0 1 78 44" fill="none" stroke={C.steel} strokeWidth="1.5" strokeDasharray="2 3" />
      <path d="M60 50 L73 33" stroke={C.red} strokeWidth="2" strokeLinecap="round" />
      <circle cx="60" cy="50" r="2.5" fill={C.steel} />
      <text x="60" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill={C.steel}>A</text>
      <circle cx="36" cy="80" r="4" fill={C.red} />
      <circle cx="84" cy="80" r="4" fill={C.ink} />
    </>
  ),
  'convex-lens': (
    <>
      <rect x="40" y="78" width="40" height="5" rx="2" fill={C.base} />
      <rect x="58" y="62" width="4" height="16" fill={C.steel} />
      <ellipse cx="60" cy="38" rx="10" ry="27" fill={C.glass} opacity="0.85" />
      <ellipse cx="60" cy="38" rx="10" ry="27" fill="none" stroke={C.steel} strokeWidth="2.5" />
      <path d="M57 22 q-3 16 0 32" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.7" />
    </>
  ),
  'glass-prism': (
    <>
      <path d="M14 46 L48 52" stroke={C.plastic} strokeWidth="2.5" />
      <path d="M60 18 L88 72 L32 72 Z" fill={C.glass} opacity="0.85" stroke={C.steel} strokeWidth="2" strokeLinejoin="round" />
      <path d="M72 50 L108 40" stroke={C.red} strokeWidth="2" />
      <path d="M72 51 L108 48" stroke="#c8a24a" strokeWidth="2" />
      <path d="M72 52 L108 56" stroke={C.water} strokeWidth="2" />
      <path d="M72 53 L108 64" stroke={C.accent} strokeWidth="2" />
    </>
  ),
  'plane-mirror': (
    <>
      <rect x="34" y="76" width="52" height="6" rx="2" fill={C.base} />
      <rect x="36" y="12" width="48" height="62" rx="2" fill={C.steel} />
      <rect x="40" y="16" width="40" height="54" fill="#dfe8f5" />
      <path d="M48 24 L60 36 M56 22 L74 40" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
    </>
  ),
  calorimeter: (
    <>
      <path d="M28 30 h50 v46 a4 4 0 0 1 -4 4 h-42 a4 4 0 0 1 -4 -4 Z" fill={C.metal} />
      <path d="M36 44 h34 v28 h-34 Z" fill={C.water} opacity="0.85" />
      <rect x="24" y="24" width="58" height="7" rx="2" fill={C.steel} />
      <rect x="40" y="8" width="3" height="56" fill={C.steel} />
      <rect x="36" y="6" width="11" height="4" rx="1.5" fill={C.steel} />
      <rect x="62" y="6" width="6" height="58" rx="3" fill={C.plastic} stroke={C.steel} strokeWidth="1" />
      <rect x="64" y="34" width="2" height="28" fill={C.red} />
      <circle cx="65" cy="64" r="4" fill={C.red} />
    </>
  ),
  thermometer: (
    <>
      <rect x="54" y="8" width="12" height="62" rx="6" fill={C.plastic} stroke={C.steel} strokeWidth="1.5" />
      <rect x="58" y="30" width="4" height="44" fill={C.red} />
      <circle cx="60" cy="76" r="9" fill={C.red} stroke={C.steel} strokeWidth="1.5" />
      {[16, 24, 32, 40, 48, 56].map((y, i) => (
        <path key={y} d={`M66 ${y} h${i % 2 ? 4 : 7}`} stroke={C.steel} strokeWidth="1.5" />
      ))}
    </>
  ),
  dynamometer: (
    <>
      <circle cx="60" cy="8" r="4" fill="none" stroke={C.steel} strokeWidth="2" />
      <rect x="48" y="12" width="24" height="58" rx="3" fill={C.base} />
      <rect x="62" y="16" width="8" height="50" fill={C.plastic} />
      {[18, 28, 38, 48, 58].map((y) => (
        <path key={y} d={`M62 ${y} h4`} stroke={C.ink} strokeWidth="1.2" />
      ))}
      <path d="M56 16 l5 2 l-10 2 l10 2 l-10 2 l10 2 l-10 2 l10 2 l-10 2 l5 2" fill="none" stroke={C.metal} strokeWidth="1.5" />
      <rect x="53" y="36" width="12" height="2.5" fill={C.red} />
      <path d="M56 38 V76" stroke={C.steel} strokeWidth="1.5" />
      <rect x="50" y="76" width="12" height="10" rx="1.5" fill={C.accent} />
    </>
  ),
  lever: (
    <>
      <rect x="44" y="78" width="32" height="6" rx="2" fill={C.base} />
      <rect x="58" y="30" width="4" height="48" fill={C.steel} />
      <rect x="12" y="26" width="96" height="6" rx="2" fill={C.plastic} stroke={C.steel} strokeWidth="1" />
      <circle cx="60" cy="29" r="3" fill={C.steel} />
      {[20, 28, 36, 44, 52, 68, 76, 84, 92, 100].map((x) => (
        <circle key={x} cx={x} cy="29" r="1.2" fill={C.ink} />
      ))}
      <path d="M28 32 V40 M84 32 V40" stroke={C.steel} strokeWidth="1.2" />
      <rect x="23" y="40" width="10" height="8" rx="1" fill={C.accent} />
      <rect x="23" y="49" width="10" height="8" rx="1" fill={C.accent} />
      <rect x="79" y="40" width="10" height="8" rx="1" fill={C.copper} />
      <rect x="79" y="49" width="10" height="8" rx="1" fill={C.copper} />
    </>
  ),
  balance: (
    <>
      <rect x="30" y="80" width="60" height="5" rx="2" fill={C.base} />
      <rect x="58" y="22" width="4" height="58" fill={C.steel} />
      <rect x="18" y="20" width="84" height="4" rx="1.5" fill={C.metal} />
      <path d="M60 24 V70" stroke={C.red} strokeWidth="1.5" />
      <path d="M22 24 L14 56 M22 24 L30 56 M98 24 L90 56 M98 24 L106 56" stroke={C.steel} strokeWidth="1" />
      <path d="M10 56 h24 l-3 4 h-18 Z M86 56 h24 l-3 4 h-18 Z" fill={C.metal} />
      <rect x="16" y="46" width="12" height="10" rx="1.5" fill={C.accent} />
      <rect x="92" y="48" width="5" height="8" rx="1" fill={C.copper} />
      <rect x="99" y="51" width="4" height="5" rx="1" fill={C.copper} />
    </>
  ),
  'electronic-scale': (
    <>
      <rect x="22" y="56" width="76" height="20" rx="4" fill={C.plastic} stroke={C.steel} strokeWidth="1.5" />
      <rect x="30" y="50" width="60" height="6" rx="2" fill={C.metal} />
      <rect x="44" y="62" width="32" height="10" rx="1.5" fill={C.base} />
      <text x="60" y="70" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#9fd4a8">64.8 g</text>
      <rect x="50" y="34" width="20" height="16" rx="1.5" fill={C.accent} />
    </>
  ),
  'measuring-cylinder': (
    <>
      <path d="M44 84 L76 84 L72 78 L48 78 Z" fill={C.glass} />
      <rect x="50" y="10" width="20" height="68" rx="2" fill={C.glass} fillOpacity="0.35" stroke={C.steel} strokeWidth="1.5" />
      <rect x="51.5" y="40" width="17" height="37" fill={C.water} fillOpacity="0.6" />
      {[16, 26, 36, 46, 56, 66].map((y) => (
        <path key={y} d={`M50 ${y} h7`} stroke={C.ink} strokeWidth="1.2" />
      ))}
    </>
  ),
  beaker: (
    <>
      <path d="M34 18 H86 V80 a4 4 0 0 1 -4 4 H38 a4 4 0 0 1 -4 -4 Z" fill={C.glass} fillOpacity="0.3" stroke={C.steel} strokeWidth="1.5" />
      <path d="M34 18 l-5 -4" stroke={C.steel} strokeWidth="1.5" />
      <path d="M35.5 46 H84.5 V80 a2.5 2.5 0 0 1 -2.5 2.5 H38 a2.5 2.5 0 0 1 -2.5 -2.5 Z" fill={C.water} fillOpacity="0.55" />
      {[30, 46, 62].map((y) => (
        <path key={y} d={`M40 ${y} h10`} stroke={C.plastic} strokeWidth="1.2" />
      ))}
    </>
  ),
}

/** SVG illustration of an equipment item. Decorative by default: the card shows the name as text. */
export function EquipmentThumbnail({ id, className, title }: { id: string; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 120 90"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {DRAWINGS[id]}
    </svg>
  )
}
