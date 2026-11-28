import { useId, useMemo } from 'react'
import type { ChemistryItem } from '../../data/chemistryItems'
import type { VesselShape } from '../../lib/chemistry/lab/labItems'
import { appearance, type Mixture } from '../../lib/chemistry/lab/mixture'
import { mulberry32 } from '../../lib/chemistry/canvasSheet'

/**
 * What is inside a vessel, drawn as SVG in the vessel's own drawing coordinates: the liquid
 * (clipped to the vessel's interior, with its level following the volume), a cloud of suspended
 * precipitate, solid pieces on the bottom, crystals left after evaporation and coloured gas.
 */
export function VesselContents({ item, shape, contents, capacity }: { item: ChemistryItem; shape: VesselShape; contents: Mixture; capacity: number }) {
  const clip = useId()
  const { w, h } = item.art
  const look = useMemo(() => appearance(contents), [contents])
  const points = useMemo(() => shape.outline(w / h).map(([x, y]) => `${x * w},${y * h}`).join(' '), [shape, w, h])

  const bottom = shape.bottom * h
  const span = (shape.bottom - shape.top) * h
  const level = contents.volume > 0 ? bottom - Math.max(0.025, Math.min(1, contents.volume / capacity)) * span : bottom
  const totalSolid = look.solids.reduce((g, s) => g + s.grams, 0)

  const grains = useMemo(() => {
    const rand = mulberry32(7)
    const out: { x: number; y: number; r: number; color: string }[] = []
    const pieces = look.residue ? [{ color: look.residue, grams: 0.5 }] : look.solids
    for (const s of pieces.slice(0, 4)) {
      const n = Math.round(Math.min(14, Math.max(3, s.grams * 5)))
      for (let i = 0; i < n; i++) {
        out.push({ x: w * (0.3 + rand() * 0.4), y: bottom - h * (0.012 + rand() * 0.05), r: Math.max(2, w * (0.025 + rand() * 0.03)), color: s.color })
      }
    }
    return out
  }, [look.solids, look.residue, w, h, bottom])

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <polygon points={points} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {look.gas && <rect x={0} y={0} width={w} height={h} fill={look.gas} opacity={0.4} />}
        {look.liquid && (
          <>
            <rect x={0} y={level} width={w} height={h - level} fill={look.liquid.color} opacity={look.liquid.opacity} style={{ transition: 'y 0.6s ease, height 0.6s ease, fill 0.8s ease' }} />
            <rect x={0} y={level} width={w} height={Math.max(1.5, h * 0.006)} fill="#ffffff" opacity={0.35} style={{ transition: 'y 0.6s ease' }} />
          </>
        )}
        {look.cloud && <rect x={0} y={level} width={w} height={h - level} fill={look.cloud.color} opacity={0.15 + look.cloud.amount * 0.55} />}
        {totalSolid > 0 && look.cloud && <rect x={0} y={bottom - Math.min(span * 0.15, 4 + totalSolid * 6)} width={w} height={h} fill={look.cloud.color} opacity={0.85} />}
        {grains.map((g, i) => (
          <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={g.color} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
        ))}
      </g>
    </svg>
  )
}
