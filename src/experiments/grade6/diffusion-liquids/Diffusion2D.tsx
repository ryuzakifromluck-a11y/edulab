import { BEAKER, type DyeCloud } from '../../../engines/grade6/diffusion'

/** Side view of both beakers with every dye particle as a dot (2D fallback). */
export function Diffusion2D({ cold, hot, color, labels }: { cold: DyeCloud; hot: DyeCloud; color: string; labels: { cold: string; hot: string } }) {
  const S = 1500 // px per metre
  const w = BEAKER.radius * 2 * S
  const h = BEAKER.height * S
  const beaker = (cloud: DyeCloud, x0: number, label: string, tint: string) => (
    <g transform={`translate(${x0} 40)`}>
      <rect x={0} y={0} width={w} height={h} rx={6} fill={tint} fillOpacity={0.18} stroke="currentColor" strokeOpacity={0.4} />
      {Array.from({ length: cloud.count }, (_, i) => (
        <circle key={i} cx={w / 2 + cloud.positions[i * 3] * S} cy={h / 2 - cloud.positions[i * 3 + 1] * S} r={1.6} fill={color} fillOpacity={0.7} />
      ))}
      <text x={w / 2} y={-12} textAnchor="middle" fontSize={14} fill="currentColor">
        {label}
      </text>
    </g>
  )
  return (
    <svg viewBox={`0 0 ${w * 2 + 120} ${h + 60}`} className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={`${labels.cold} · ${labels.hot}`}>
      {beaker(cold, 30, labels.cold, '#8ec5ff')}
      {beaker(hot, w + 90, labels.hot, '#ffb38a')}
    </svg>
  )
}
