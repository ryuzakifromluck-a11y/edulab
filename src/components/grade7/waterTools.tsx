/** Chapter VI: the water cycle, drawn step by step. */
import { clsx } from 'clsx'
import { useState } from 'react'
import type { Tri } from '../../data/grade7Chemistry/types'
import { useTri } from './useTri'

const STEPS: { name: Tri; text: Tri; path: string }[] = [
  {
    name: ['Evaporation', 'Bugʻlanish', 'Испарение'],
    text: ['The Sun heats seas, lakes and rivers, and water rises as invisible vapour. The ocean supplies most of it.', 'Quyosh dengiz, koʻl va daryolarni isitadi, suv koʻrinmas bugʻ boʻlib koʻtariladi. Bugʻning koʻpi okeandan.', 'Солнце греет моря, озёра и реки, и вода поднимается невидимым паром. Больше всего даёт океан.'],
    path: 'M70 150 C60 120 80 100 95 75',
  },
  {
    name: ['Condensation', 'Kondensatsiya', 'Конденсация'],
    text: ['High up the air is cold: vapour turns into tiny drops, which form clouds.', 'Yuqorida havo sovuq: bugʻ mayda tomchilarga aylanib, bulut hosil qiladi.', 'Наверху холодно: пар превращается в капельки — образуются облака.'],
    path: 'M110 50 C140 25 180 25 210 45',
  },
  {
    name: ['Precipitation', 'Yogʻin', 'Осадки'],
    text: ['Water comes back as rain, snow or hail.', 'Suv yomgʻir, qor yoki doʻl boʻlib qaytadi.', 'Вода возвращается дождём, снегом или градом.'],
    path: 'M235 65 C250 85 255 100 258 118',
  },
  {
    name: ['Flowing back', 'Oqib qaytish', 'Сток'],
    text: ['Over the ground and underground, water flows to rivers and back to the sea.', 'Suv yer usti va yer osti orqali daryolarga, soʻng dengizga oqadi.', 'По поверхности и под землёй вода течёт в реки и обратно в море.'],
    path: 'M255 135 C220 165 170 170 125 170',
  },
]

export function CycleTool() {
  const s = useTri()
  const [at, setAt] = useState(0)
  const step = STEPS[at]
  return (
    <div className="flex flex-col gap-4">
      <svg viewBox="0 0 320 200" className="mx-auto w-full max-w-xl text-muted" role="img" aria-label={`${s(step.name)}: ${s(step.text)}`}>
        <defs>
          <marker id="g7-arrow" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8z" fill="#f59e0b" />
          </marker>
        </defs>
        <circle cx={35} cy={35} r={18} fill="#facc15" />
        <path d="M0 160 h130 v40 H0z" fill="#3b82f6" opacity={0.55} />
        <path d="M120 200 V170 L230 120 L270 95 L320 140 V200z" fill="#65a30d" opacity={0.45} />
        <g fill="#cbd5e1">
          <circle cx={215} cy={52} r={16} />
          <circle cx={236} cy={45} r={20} />
          <circle cx={257} cy={55} r={14} />
        </g>
        {STEPS.map((other, i) => (
          <path key={i} d={other.path} fill="none" stroke={i === at ? '#f59e0b' : 'currentColor'} strokeWidth={i === at ? 4 : 1.5} strokeDasharray={i === at ? undefined : '4 5'} markerEnd={i === at ? 'url(#g7-arrow)' : undefined} />
        ))}
      </svg>
      <div className="flex flex-wrap justify-center gap-2">
        {STEPS.map((other, i) => (
          <button key={i} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={clsx('rounded-lg border px-3 py-1.5 text-sm font-medium', at === i ? 'border-brand bg-brand-soft text-ink' : 'border-line text-muted hover:text-ink')}>
            {i + 1}. {s(other.name)}
          </button>
        ))}
      </div>
      <p role="status" className="rounded-xl bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink">
        {s(step.text)}
      </p>
    </div>
  )
}
