/** The interactive periodic table of chapter III: element cards, family highlights and "find it" tasks. */
import { clsx } from 'clsx'
import { useState } from 'react'
import { ELEMENT_TABLE, groupLabel, type Element, type Family } from '../../data/grade7Chemistry/elements'
import type { Tri } from '../../data/grade7Chemistry/types'
import { useTri } from './useTri'

const T = {
  show: ['Highlight', 'Ajratib koʻrsatish', 'Подсветить'],
  kinds: ['Metals and non-metals', 'Metall va metallmaslar', 'Металлы и неметаллы'],
  families: ['Natural families', 'Tabiiy oilalar', 'Естественные семейства'],
  metal: ['Metal', 'Metall', 'Металл'],
  nonmetal: ['Non-metal', 'Metallmas', 'Неметалл'],
  metalloid: ['In between (semimetal)', 'Oraliq (yarimmetall)', 'Полуметалл'],
  alkali: ['Alkali metals', 'Ishqoriy metallar', 'Щелочные металлы'],
  chalcogen: ['Chalcogens', 'Xalkogenlar', 'Халькогены'],
  halogen: ['Halogens', 'Galogenlar', 'Галогены'],
  noble: ['Noble gases', 'Inert gazlar', 'Благородные газы'],
  other: ['Other', 'Boshqalar', 'Прочие'],
  period: ['Period', 'Davr', 'Период'],
  group: ['Group', 'Guruh', 'Группа'],
  number: ['Atomic number', 'Tartib raqami', 'Порядковый номер'],
  mass: ['Atomic mass', 'Atom massasi', 'Атомная масса'],
  pick: ['Tap an element to see its card.', 'Kartasini koʻrish uchun elementni bosing.', 'Нажмите на элемент, чтобы увидеть карточку.'],
  find: ['Find it in the table', 'Jadvaldan toping', 'Найдите в таблице'],
  found: ['Found', 'Topildi', 'Найдено'],
  lanthanides: ['Lanthanides and actinides', 'Lantanoidlar va aktinoidlar', 'Лантаноиды и актиноиды'],
  iodine: ['Some textbooks write iodine as J.', 'Darslikda yod J bilan belgilanadi.', 'В некоторых учебниках йод обозначают J.'],
} satisfies Record<string, Tri>

type View = 'kinds' | 'families'

const KIND_COLOR = { metal: 'bg-sky-500/20', nonmetal: 'bg-emerald-500/30', metalloid: 'bg-amber-500/30' }
const FAMILY_COLOR: Record<Family, string> = { alkali: 'bg-rose-500/30', chalcogen: 'bg-amber-500/30', halogen: 'bg-emerald-500/30', noble: 'bg-violet-500/30', other: 'bg-surface-2' }

export function PeriodicTable({ tasks }: { tasks: { question: Tri; z: number }[] }) {
  const s = useTri()
  const [view, setView] = useState<View>('families')
  const [chosen, setChosen] = useState<Element | null>(null)
  const [found, setFound] = useState<number[]>([])
  const colour = (e: Element) => (view === 'kinds' ? KIND_COLOR[e.kind] : FAMILY_COLOR[e.family])

  const choose = (e: Element) => {
    setChosen(e)
    const hits = tasks.flatMap((task, i) => (task.z === e.z && !found.includes(i) ? [i] : []))
    if (hits.length) setFound([...found, ...hits])
  }

  const cell = (e: Element, column: number, row: number) => (
    <button
      key={e.z}
      type="button"
      onClick={() => choose(e)}
      aria-pressed={chosen?.z === e.z}
      aria-label={`${e.z} ${s(e.name)}`}
      style={{ gridColumn: column, gridRow: row }}
      className={clsx('flex h-11 flex-col items-center justify-center rounded-md border text-ink', colour(e), chosen?.z === e.z ? 'border-brand ring-2 ring-brand/50' : 'border-line hover:border-brand/60')}
    >
      <span className="text-[9px] leading-none text-muted">{e.z}</span>
      <span className="text-sm leading-tight font-semibold">{e.symbol}</span>
    </button>
  )

  const legend: [string, Tri][] =
    view === 'kinds'
      ? (['metal', 'nonmetal', 'metalloid'] as const).map((k) => [KIND_COLOR[k], T[k]])
      : (['alkali', 'chalcogen', 'halogen', 'noble', 'other'] as const).map((f) => [FAMILY_COLOR[f], T[f]])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(T.show)}>
        <span className="text-sm font-semibold text-ink">{s(T.show)}:</span>
        {(['families', 'kinds'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={clsx('rounded-lg border px-3 py-1.5 text-sm font-medium', view === v ? 'border-brand bg-brand-soft text-ink' : 'border-line text-muted hover:text-ink')}>
            {s(T[v])}
          </button>
        ))}
        <ul className="ml-auto flex flex-wrap gap-3 text-xs text-muted">
          {legend.map(([color, name]) => (
            <li key={name[0]} className="flex items-center gap-1.5">
              <span aria-hidden className={clsx('h-3 w-3 rounded-sm border border-line', color)} />
              {s(name)}
            </li>
          ))}
        </ul>
      </div>

      {/* The table keeps its width and scrolls sideways on small screens. */}
      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[46rem] gap-1" style={{ gridTemplateColumns: '1.5rem repeat(18, minmax(0, 1fr))' }}>
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ gridColumn: i + 2, gridRow: 1 }} className="text-center text-[10px] font-medium text-muted">
              {groupLabel(i + 1)}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} style={{ gridColumn: 1, gridRow: i + 2 }} className="flex items-center justify-center text-xs font-medium text-muted">
              {i + 1}
            </span>
          ))}
          {ELEMENT_TABLE.filter((e) => e.column).map((e) => cell(e, e.column! + 1, e.period + 1))}
          <span style={{ gridColumn: '2 / -1', gridRow: 9 }} className="pt-2 text-xs text-muted">
            {s(T.lanthanides)}
          </span>
          {ELEMENT_TABLE.filter((e) => !e.column).map((e) => cell(e, ((e.z - (e.period === 6 ? 57 : 89)) % 15) + 4, e.period + 4))}
        </div>
      </div>

      <div className="rounded-xl border border-line p-4" role="status">
        {chosen ? (
          <div className="flex flex-wrap items-center gap-5">
            <div className={clsx('flex h-24 w-24 flex-col items-center justify-center rounded-xl border border-line', colour(chosen))}>
              <span className="text-xs text-muted">{chosen.z}</span>
              <span className="text-3xl font-semibold text-ink">{chosen.symbol}</span>
              <span className="tabular text-xs text-muted">{chosen.mass}</span>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-sm">
              <dt className="col-span-2 text-lg font-semibold text-ink">{s(chosen.name)}</dt>
              <dt className="text-muted">{s(T.number)}</dt>
              <dd className="tabular text-ink">{chosen.z}</dd>
              <dt className="text-muted">{s(T.mass)}</dt>
              <dd className="tabular text-ink">{chosen.mass}</dd>
              <dt className="text-muted">{s(T.period)}</dt>
              <dd className="text-ink">{chosen.period}</dd>
              <dt className="text-muted">{s(T.group)}</dt>
              <dd className="text-ink">{chosen.column ? groupLabel(chosen.column) : '—'}</dd>
            </dl>
            <p className="text-sm text-muted">
              {s(T[chosen.kind])}
              {chosen.family !== 'other' && ` · ${s(T[chosen.family])}`}
              {chosen.symbol === 'I' && <span className="block text-xs">{s(T.iodine)}</span>}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">{s(T.pick)}</p>
        )}
      </div>

      {tasks.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-ink">
            {s(T.find)}: {found.length} / {tasks.length}
          </h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {tasks.map((task, i) => (
              <li key={i} className={clsx('rounded-xl px-4 py-2.5 text-sm', found.includes(i) ? 'bg-chemistry-soft text-chemistry-ink' : 'bg-surface-2 text-muted')}>
                {s(task.question)}
                {found.includes(i) && ` ✓ ${s(T.found)}: ${ELEMENT_TABLE[task.z - 1].symbol}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
