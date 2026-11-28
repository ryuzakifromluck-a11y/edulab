/** Mixture separation and the rusting-nail time lapse: drawn here because the virtual lab has neither. */
import { clsx } from 'clsx'
import { useState } from 'react'
import { ParamSlider } from '../lab/controls'
import { METHODS, MIXTURES, NAILS, RUST_DAYS, rustCover, type Method } from '../../data/grade7Chemistry/models'
import type { Tri } from '../../data/grade7Chemistry/types'
import { UI } from '../../data/grade7Chemistry/ui'
import { useTri } from './useTri'

const TEXT = {
  mixture: ['Mixture', 'Aralashma', 'Смесь'],
  method: ['Method', 'Usul', 'Способ'],
  choose: ['Choose a method to separate it.', 'Ajratish usulini tanlang.', 'Выберите способ разделения.'],
  stays: ['stays mixed. This method', 'aralashligicha qoldi. Bu usul', 'не разделилась. Этот способ'],
  day: ['Day', 'Kun', 'День'],
  rust: ['rust', 'zang', 'ржавчина'],
  model: [
    'A model that shows which nail rusts faster, not measured values. Predict the order before you move the slider.',
    'Qaysi mix tezroq zanglashini koʻrsatadigan model, oʻlchangan qiymatlar emas. Surgichni surishdan oldin tartibni taxmin qiling.',
    'Модель показывает, какой гвоздь ржавеет быстрее; это не измеренные значения. Сначала предскажите порядок.',
  ],
} satisfies Record<string, Tri>

const dots = [
  [34, 66], [58, 80], [82, 62], [46, 96], [70, 100], [94, 84], [40, 108], [88, 106], [62, 60], [104, 96],
] as const

/** Left: the mixture. Once the right method is chosen, one part stays and the other moves to the second jar. */
function Jars({ colors, separated, label }: { colors: readonly [string, string]; separated: boolean; label: string }) {
  const jar = (x: number) => <path d={`M${x} 30 v82 a10 10 0 0 0 10 10 h80 a10 10 0 0 0 10 -10 v-82`} fill="none" stroke="currentColor" strokeWidth={2} />
  const part = (x: number, opacity: number) => <rect x={x} y={56} width={96} height={64} rx={8} fill={colors[1]} opacity={opacity} className="transition-opacity duration-1000" />
  return (
    <svg viewBox="0 0 300 135" className="h-44 w-full text-muted" role="img" aria-label={label}>
      {part(22, separated ? 0 : 0.5)}
      {part(182, separated ? 0.65 : 0)}
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4.5} fill={colors[0]} className="transition-transform duration-1000" style={{ transform: separated ? `translateY(${115 - y - (i % 3) * 6}px)` : 'none' }} />
      ))}
      {jar(20)}
      {jar(180)}
    </svg>
  )
}

export function SeparationLab() {
  const s = useTri()
  const [mix, setMix] = useState(0)
  const [method, setMethod] = useState<Method | null>(null)
  const mixture = MIXTURES[mix]
  const right = method === mixture.method
  const button = (active: boolean) => clsx('rounded-lg border px-3 py-1.5 text-sm font-medium', active ? 'border-brand bg-brand-soft text-ink' : 'border-line text-muted hover:text-ink')
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(TEXT.mixture)}>
        <span className="text-sm font-semibold text-ink">{s(TEXT.mixture)}:</span>
        {MIXTURES.map((m, i) => (
          <button key={i} type="button" aria-pressed={mix === i} className={button(mix === i)} onClick={() => (setMix(i), setMethod(null))}>
            {s(m.name)}
          </button>
        ))}
      </div>
      <Jars key={mix} colors={mixture.colors} separated={right} label={`${s(mixture.name)}${right ? `: ${s(mixture.result)}` : ''}`} />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(TEXT.method)}>
        <span className="text-sm font-semibold text-ink">{s(TEXT.method)}:</span>
        {(Object.keys(METHODS) as Method[]).map((id) => (
          <button key={id} type="button" aria-pressed={method === id} className={button(method === id)} onClick={() => setMethod(id)}>
            {s(METHODS[id].name)}
          </button>
        ))}
      </div>
      <p role="status" className={clsx('rounded-xl px-4 py-3 text-sm', !method ? 'bg-surface-2 text-muted' : right ? 'bg-chemistry-soft text-chemistry-ink' : 'bg-warn-soft text-warn')}>
        {!method ? s(TEXT.choose) : right ? `${s(UI.right)} ${s(mixture.result)}` : `${s(mixture.name)}: ${s(TEXT.stays)} ${s(METHODS[method].uses)}.`}
      </p>
    </div>
  )
}

export function RustLab() {
  const s = useTri()
  const [day, setDay] = useState(0)
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs leading-relaxed text-muted">{s(TEXT.model)}</p>
      <ParamSlider label={s(TEXT.day)} value={day} min={0} max={RUST_DAYS} step={1} onChange={setDay} />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {NAILS.map((nail) => {
          const cover = rustCover(nail.rate, day)
          const percent = Math.round(cover * 100)
          return (
            <li key={nail.id} className="rounded-xl border border-line p-3 text-center">
              <svg viewBox="0 0 100 130" className="mx-auto h-36 text-muted" role="img" aria-label={`${s(nail.name)}: ${s(TEXT.rust)} ${percent}%`}>
                <rect x={18} y={48} width={64} height={72} rx={6} fill="#7cc4ee" opacity={0.3} />
                <rect x={18} y={112} width={64} height={8} fill="#b4632a" opacity={cover * 0.8} />
                {nail.id === 'copper' && <rect x={56} y={60} width={9} height={52} fill="#c77a4a" />}
                {nail.id === 'zinc' && <rect x={56} y={60} width={9} height={52} fill="#c3cbd4" />}
                {nail.id === 'salt' && [28, 38, 66, 72].map((x) => <circle key={x} cx={x} cy={110} r={2.5} fill="#ffffff" />)}
                <g transform="rotate(8 50 70)">
                  <rect x={46} y={30} width={7} height={78} fill="#9aa3ad" />
                  <rect x={40} y={26} width={19} height={6} fill="#9aa3ad" />
                  <path d="M46 108 l3.5 10 l3.5 -10z" fill="#9aa3ad" />
                  <rect x={46} y={52} width={7} height={56} fill="#b4521f" opacity={cover} />
                </g>
                <path d="M16 20 v96 a6 6 0 0 0 6 6 h56 a6 6 0 0 0 6 -6 v-96" fill="none" stroke="currentColor" strokeWidth={2} />
              </svg>
              <p className="mt-1 text-sm font-semibold text-ink">{s(nail.name)}</p>
              <p className="tabular text-xs text-muted">
                {s(TEXT.rust)}: {percent}%
              </p>
              {day >= 7 && <p className="mt-1 text-xs leading-relaxed text-muted">{s(nail.why)}</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
