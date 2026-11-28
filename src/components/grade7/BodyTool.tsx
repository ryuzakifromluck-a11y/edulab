/** Chapter VII: how much of each element a body of a chosen mass contains. */
import { useState } from 'react'
import { BODY_ELEMENTS, elementMass } from '../../data/grade7Chemistry/body'
import type { Tri } from '../../data/grade7Chemistry/types'
import { ParamSlider } from '../lab/controls'
import { useTri } from './useTri'

const T = {
  mass: ['Body mass', 'Tana massasi', 'Масса тела'],
  note: ['Rounded shares of an average adult; they differ from person to person.', 'Oʻrtacha katta odam uchun yaxlitlangan ulushlar; har kimda farq qiladi.', 'Округлённые доли для среднего взрослого; у разных людей они различаются.'],
} satisfies Record<string, Tri>

export function BodyTool() {
  const s = useTri()
  const [mass, setMass] = useState(40)
  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label={s(T.mass)} value={mass} min={20} max={100} step={1} unit="kg" onChange={setMass} />
      <ul className="flex flex-col gap-2">
        {BODY_ELEMENTS.map((element) => (
          <li key={element.symbol} className="grid grid-cols-[9rem_1fr_7rem] items-center gap-3 text-sm">
            <span className="text-ink">
              <b>{element.symbol}</b> {s(element.name)}
            </span>
            <span aria-hidden className="h-3 rounded-full bg-surface-2">
              <span className="block h-3 rounded-full bg-chemistry" style={{ width: `${element.percent}%`, minWidth: '0.25rem' }} />
            </span>
            <span className="tabular text-right text-muted">
              {element.percent} % · <b className="text-ink">{elementMass(mass, element.percent).toFixed(1)} kg</b>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">{s(T.note)}</p>
    </div>
  )
}
