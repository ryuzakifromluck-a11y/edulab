/** Shares by mass drawn as bars, widest share filling the row. */
import type { Tri } from '../../data/grade7Chemistry/types'
import { useTri } from './useTri'

export function BarsView({ items, note }: { items: { symbol: string; name: Tri; percent: number }[]; note: Tri }) {
  const s = useTri()
  const largest = Math.max(...items.map((item) => item.percent))
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.symbol} className="grid grid-cols-[9rem_1fr_4rem] items-center gap-3 text-sm">
            <span className="text-ink">
              <b>{item.symbol}</b> {s(item.name)}
            </span>
            <span aria-hidden className="h-3 rounded-full bg-surface-2">
              <span className="block h-3 rounded-full bg-chemistry" style={{ width: `${(item.percent / largest) * 100}%`, minWidth: '0.25rem' }} />
            </span>
            <span className="tabular text-right text-ink">{item.percent} %</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">{s(note)}</p>
    </div>
  )
}
