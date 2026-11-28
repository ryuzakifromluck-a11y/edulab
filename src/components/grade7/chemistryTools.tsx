/** Interactive tools of chapter II: atom, isotopes, formulas, masses, moles, equations, problems. */
import { clsx } from 'clsx'
import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { ParamSlider } from '../lab/controls'
import {
  atomBalance,
  averageMass,
  AVOGADRO,
  binaryFormula,
  closeEnough,
  ELEMENTS,
  indices,
  isBalanced,
  massFractions,
  molecularMass,
  readNumber,
  shells,
  type Equation,
} from '../../data/grade7Chemistry/chemistry'
import type { Tri } from '../../data/grade7Chemistry/types'
import { UI } from '../../data/grade7Chemistry/ui'
import { Button } from '../ui/primitives'
import { useTri } from './useTri'

const T = {
  protons: ['Protons', 'Protonlar', 'Протоны'],
  neutrons: ['Neutrons', 'Neytronlar', 'Нейтроны'],
  electrons: ['Electrons', 'Elektronlar', 'Электроны'],
  element: ['Element', 'Element', 'Элемент'],
  atomicNumber: ['Atomic number Z', 'Tartib raqami Z', 'Порядковый номер Z'],
  massNumber: ['Mass number A = p + n', 'Atom massa soni A = p + n', 'Массовое число A = p + n'],
  charge: ['Charge', 'Zaryad', 'Заряд'],
  neutral: ['neutral atom', 'neytral atom', 'нейтральный атом'],
  ion: ['an ion, not a neutral atom', 'ion, neytral atom emas', 'ион, а не нейтральный атом'],
  build: ['Build', 'Yigʻing', 'Соберите'],
  built: ['You built it!', 'Yigʻdingiz!', 'Получилось!'],
  more: ['More', 'Koʻproq', 'Больше'],
  less: ['Less', 'Kamroq', 'Меньше'],
  share: ['Share of chlorine-35', 'Xlor-35 ulushi', 'Доля хлора-35'],
  average: ['Average atomic mass of chlorine', 'Xlorning oʻrtacha atom massasi', 'Средняя атомная масса хлора'],
  natural: ['In nature it is about 75 % chlorine-35, which gives 35.5.', 'Tabiatda taxminan 75 % xlor-35, natijada 35,5 chiqadi.', 'В природе около 75 % хлора-35, получается 35,5.'],
  first: ['First element', 'Birinchi element', 'Первый элемент'],
  second: ['Second element', 'Ikkinchi element', 'Второй элемент'],
  lcm: ['Least common multiple', 'Eng kichik umumiy karrali', 'Наименьшее общее кратное'],
  formula: ['Formula', 'Formula', 'Формула'],
  substance: ['Substance', 'Modda', 'Вещество'],
  atoms: ['Atoms', 'Atomlar', 'Атомы'],
  share2: ['Mass fraction', 'Massa ulushi', 'Массовая доля'],
  mass: ['Mass m, g', 'Massa m, g', 'Масса m, г'],
  moles: ['Amount n, mol', 'Modda miqdori n, mol', 'Количество n, моль'],
  molar: ['Molar mass M', 'Molyar massa M', 'Молярная масса M'],
  particles: ['Number of particles N = n · Nₐ', 'Zarrachalar soni N = n · Nₐ', 'Число частиц N = n · Nₐ'],
  coefficient: ['Coefficient of', 'Koeffitsiyent:', 'Коэффициент:'],
  balanced: ['Balanced!', 'Tenglashtirildi!', 'Уравнено!'],
  unbalanced: ['The two sides do not have the same atoms yet.', 'Ikki tomonda atomlar soni hali teng emas.', 'Слева и справа атомов пока не поровну.'],
  smaller: ['Balanced, but these coefficients can be made smaller.', 'Teng, lekin koeffitsiyentlarni kichraytirish mumkin.', 'Уравнено, но коэффициенты можно уменьшить.'],
  left: ['Left', 'Chapda', 'Слева'],
  right: ['Right', 'Oʻngda', 'Справа'],
  answer: ['Your answer', 'Javobingiz', 'Ваш ответ'],
  check: ['Check', 'Tekshirish', 'Проверить'],
} satisfies Record<string, Tri>

const chip = (active: boolean) => clsx('rounded-lg border px-3 py-1.5 text-sm font-medium', active ? 'border-brand bg-brand-soft text-ink' : 'border-line text-muted hover:text-ink')

const note = (state: 'idle' | 'ok' | 'warn') => clsx('rounded-xl px-4 py-3 text-sm', state === 'ok' ? 'bg-chemistry-soft text-chemistry-ink' : state === 'warn' ? 'bg-warn-soft text-warn' : 'bg-surface-2 text-muted')

/** A formula with its indices written low. */
export function Formula({ f }: { f: string }) {
  return (
    <span>
      {f.split(/(\d+)/).map((part, i) => (/^\d+$/.test(part) ? <sub key={i}>{part}</sub> : part))}
    </span>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="tabular mt-0.5 text-lg font-semibold text-ink">{value}</dd>
    </div>
  )
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  const s = useTri()
  return (
    <div className="flex items-center gap-2">
      <span className="min-w-24 text-sm font-medium text-ink">{label}</span>
      <Button size="sm" aria-label={`${s(T.less)}: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus className="h-3.5 w-3.5" aria-hidden />
      </Button>
      <span className="tabular w-6 text-center text-sm font-semibold text-ink" aria-live="polite">
        {value}
      </span>
      <Button size="sm" aria-label={`${s(T.more)}: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="h-3.5 w-3.5" aria-hidden />
      </Button>
    </div>
  )
}

export function AtomBuilder({ targets }: { targets: { z: number; a: number }[] }) {
  const s = useTri()
  const [p, setP] = useState(1)
  const [n, setN] = useState(0)
  const [e, setE] = useState(1)
  const [made, setMade] = useState<number[]>([])
  const element = ELEMENTS[p - 1]
  const charge = p - e
  const change = (np: number, nn: number, ne: number) => {
    setP(np)
    setN(nn)
    setE(ne)
    const hit = targets.findIndex((t) => t.z === np && t.a === np + nn && ne === np)
    if (hit >= 0 && !made.includes(hit)) setMade([...made, hit])
  }
  const rings = shells(e)
  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <svg viewBox="-110 -110 220 220" className="mx-auto h-64 w-64 text-line" role="img" aria-label={`${s(element.name)}: ${p} p, ${n} n, ${e} e`}>
        {rings.map((count, ring) => {
          const r = 36 + ring * 21
          return (
            <g key={ring}>
              <circle r={r} fill="none" stroke="currentColor" />
              {Array.from({ length: count }, (_, i) => {
                const angle = (i / count) * Math.PI * 2 + ring * 0.4
                return <circle key={i} cx={Math.cos(angle) * r} cy={Math.sin(angle) * r} r={5} fill="#38bdf8" />
              })}
            </g>
          )
        })}
        {/* Nucleus: protons (red) and neutrons (grey) packed on a spiral. */}
        {Array.from({ length: p + n }, (_, i) => {
          const proton = Math.floor(((i + 1) * p) / (p + n)) > Math.floor((i * p) / (p + n))
          const r = 3.6 * Math.sqrt(i)
          const angle = i * 2.4
          return <circle key={i} cx={Math.cos(angle) * r} cy={Math.sin(angle) * r} r={4} fill={proton ? '#ef4444' : '#9ca3af'} />
        })}
      </svg>
      <div className="flex flex-col gap-3">
        <Stepper label={s(T.protons)} value={p} min={1} max={20} onChange={(v) => change(v, n, e)} />
        <Stepper label={s(T.neutrons)} value={n} min={0} max={24} onChange={(v) => change(p, v, e)} />
        <Stepper label={s(T.electrons)} value={e} min={0} max={20} onChange={(v) => change(p, n, v)} />
        <dl className="grid grid-cols-2 gap-2">
          <Stat label={s(T.element)} value={`${element.symbol} — ${s(element.name)}`} />
          <Stat label={s(T.atomicNumber)} value={p} />
          <Stat label={s(T.massNumber)} value={p + n} />
          <Stat label={s(T.charge)} value={`${charge > 0 ? '+' : ''}${charge} · ${s(charge === 0 ? T.neutral : T.ion)}`} />
        </dl>
        <ul className="flex flex-wrap gap-2" aria-label={s(T.build)}>
          {targets.map((t, i) => (
            <li key={i} className={note(made.includes(i) ? 'ok' : 'idle')}>
              {made.includes(i) ? `✓ ${s(T.built)} ` : `${s(T.build)}: `}
              {s(ELEMENTS[t.z - 1].name)}-{t.a}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function IsotopeTool() {
  const s = useTri()
  const [share, setShare] = useState(50)
  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label={s(T.share)} value={share} min={0} max={100} step={1} unit="%" onChange={setShare} />
      <div className="flex flex-wrap gap-1" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={clsx('h-3 w-3 rounded-full', i < share ? 'bg-chemistry' : 'bg-warn')} />
        ))}
      </div>
      <p className="tabular text-sm text-ink">
        (35 × {share} + 37 × {100 - share}) / 100 = <b>{averageMass(35, 37, share).toFixed(2)}</b> — {s(T.average)}
      </p>
      <p className="text-xs text-muted">{s(T.natural)}</p>
    </div>
  )
}

const VALENT: { symbol: string; valencies: number[] }[] = [
  { symbol: 'H', valencies: [1] },
  { symbol: 'Na', valencies: [1] },
  { symbol: 'Mg', valencies: [2] },
  { symbol: 'Ca', valencies: [2] },
  { symbol: 'Al', valencies: [3] },
  { symbol: 'Si', valencies: [4] },
  { symbol: 'Fe', valencies: [2, 3] },
  { symbol: 'Cu', valencies: [1, 2] },
  { symbol: 'C', valencies: [2, 4] },
]
const PARTNERS: { symbol: string; valencies: number[] }[] = [
  { symbol: 'O', valencies: [2] },
  { symbol: 'Cl', valencies: [1] },
  { symbol: 'S', valencies: [2] },
  { symbol: 'N', valencies: [3] },
]
const ROMAN = ['', 'I', 'II', 'III', 'IV']

export function FormulaBuilder() {
  const s = useTri()
  const [a, setA] = useState({ i: 4, v: 3 })
  const [b, setB] = useState({ i: 0, v: 2 })
  const first = VALENT[a.i]
  const second = PARTNERS[b.i]
  const [x, y] = indices(a.v, b.v)
  const row = (label: Tri, list: typeof VALENT, value: { i: number; v: number }, set: (v: { i: number; v: number }) => void) => (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(label)}>
      <span className="min-w-32 text-sm font-semibold text-ink">{s(label)}:</span>
      {list.flatMap((el, i) =>
        el.valencies.map((v) => (
          <button key={el.symbol + v} type="button" aria-pressed={value.i === i && value.v === v} className={chip(value.i === i && value.v === v)} onClick={() => set({ i, v })}>
            {el.symbol} ({ROMAN[v]})
          </button>
        )),
      )}
    </div>
  )
  return (
    <div className="flex flex-col gap-3">
      {row(T.first, VALENT, a, setA)}
      {row(T.second, PARTNERS, b, setB)}
      <dl className="grid gap-2 sm:grid-cols-3">
        <Stat label={s(T.lcm)} value={a.v * x} />
        <Stat label={`${a.v * x} : ${ROMAN[a.v]} · ${a.v * x} : ${ROMAN[b.v]}`} value={`${x} · ${y}`} />
        <Stat label={s(T.formula)} value={<Formula f={binaryFormula(first.symbol, a.v, second.symbol, b.v)} />} />
      </dl>
    </div>
  )
}

export function MassCalculator({ formulas }: { formulas: string[] }) {
  const s = useTri()
  const [formula, setFormula] = useState(formulas[0])
  const parts = massFractions(formula)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label={s(T.substance)}>
        {formulas.map((f) => (
          <button key={f} type="button" aria-pressed={formula === f} className={chip(formula === f)} onClick={() => setFormula(f)}>
            <Formula f={f} />
          </button>
        ))}
      </div>
      <p className="tabular text-base text-ink">
        <i>M</i>
        <sub>r</sub>(<Formula f={formula} />) = {parts.map((p) => `${p.count} · ${p.mass / p.count}`).join(' + ')} = <b>{molecularMass(formula)}</b>
      </p>
      <table className="w-full max-w-md text-left text-sm">
        <thead className="text-xs text-muted">
          <tr>
            <th className="py-1 font-medium">{s(T.element)}</th>
            <th className="font-medium">{s(T.atoms)}</th>
            <th className="font-medium">{s(T.share2)}</th>
          </tr>
        </thead>
        <tbody className="tabular text-ink">
          {parts.map((p) => (
            <tr key={p.el} className="border-t border-line">
              <td className="py-1.5 font-semibold">{p.el}</td>
              <td>{p.count}</td>
              <td>
                {p.mass} / {molecularMass(formula)} = {(p.fraction * 100).toFixed(1)} %
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function MoleTool({ formulas }: { formulas: string[] }) {
  const s = useTri()
  const [formula, setFormula] = useState(formulas[0])
  const [n, setN] = useState(1)
  const M = molecularMass(formula)
  const [mantissa, exponent] = (n * AVOGADRO).toExponential(2).split('e+')
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label={s(T.substance)}>
        {formulas.map((f) => (
          <button key={f} type="button" aria-pressed={formula === f} className={chip(formula === f)} onClick={() => setFormula(f)}>
            <Formula f={f} />
          </button>
        ))}
      </div>
      <ParamSlider label={s(T.moles)} value={n} min={0.1} max={5} step={0.1} onChange={(v) => setN(Math.round(v * 10) / 10)} format={(v) => v.toFixed(1)} />
      <dl className="grid gap-2 sm:grid-cols-3">
        <Stat label={s(T.molar)} value={`${M} g/mol`} />
        <Stat label={`${s(T.mass)} = n · M`} value={Math.round(n * M * 100) / 100} />
        <Stat
          label={s(T.particles)}
          value={
            <>
              {mantissa} · 10<sup>{exponent}</sup>
            </>
          }
        />
      </dl>
    </div>
  )
}

function BalanceRow({ equation }: { equation: Equation }) {
  const s = useTri()
  const all = [...equation.left, ...equation.right]
  const [coefficients, setCoefficients] = useState(() => all.map(() => 1))
  const balanced = isBalanced(equation, coefficients)
  const smallest = coefficients.every((c, i) => c === equation.answer[i])
  const term = (f: string, i: number) => (
    <span key={i} className="inline-flex items-center gap-1">
      <select
        aria-label={`${s(T.coefficient)} ${f}`}
        value={coefficients[i]}
        onChange={(e) => setCoefficients(coefficients.map((c, j) => (j === i ? Number(e.target.value) : c)))}
        className="h-8 rounded-lg border border-line bg-surface px-1 text-sm text-ink"
      >
        {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <Formula f={f} />
    </span>
  )
  const side = (formulas: string[], offset: number) =>
    formulas.map((f, i) => (
      <span key={f} className="inline-flex items-center gap-2">
        {i > 0 && <span>+</span>}
        {term(f, offset + i)}
      </span>
    ))
  return (
    <li className="rounded-xl border border-line p-3">
      <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
        {side(equation.left, 0)}
        <span aria-label="→">→</span>
        {side(equation.right, equation.left.length)}
      </div>
      <p className="tabular mt-2 text-xs text-muted">
        {atomBalance(equation, coefficients).map((row) => (
          <span key={row.el} className={clsx('mr-4 inline-block', row.left === row.right ? 'text-chemistry-ink' : 'text-warn')}>
            {row.el}: {s(T.left)} {row.left}, {s(T.right)} {row.right}
          </span>
        ))}
      </p>
      <p role="status" className={clsx('mt-1 text-xs font-medium', balanced && smallest ? 'text-chemistry-ink' : 'text-muted')}>
        {s(balanced ? (smallest ? T.balanced : T.smaller) : T.unbalanced)}
      </p>
    </li>
  )
}

export function BalanceTool({ equations }: { equations: Equation[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {equations.map((equation, i) => (
        <BalanceRow key={i} equation={equation} />
      ))}
    </ul>
  )
}

function Problem({ item, n }: { item: { question: Tri; answer: number; unit: Tri; why: Tri }; n: number }) {
  const s = useTri()
  const [text, setText] = useState('')
  const [given, setGiven] = useState<number | null>(null)
  const ok = given !== null && closeEnough(given, item.answer)
  return (
    <li>
      <p className="text-sm font-medium text-ink">
        {n}. {s(item.question)}
      </p>
      <form
        className="mt-2 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const value = readNumber(text)
          if (!Number.isNaN(value)) setGiven(value)
        }}
      >
        <input
          inputMode="decimal"
          value={text}
          onChange={(e) => (setText(e.target.value), setGiven(null))}
          aria-label={`${s(T.answer)} ${n}`}
          placeholder={s(T.answer)}
          className="h-9 w-36 rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-faint"
        />
        <span className="text-sm text-muted">{s(item.unit)}</span>
        <Button type="submit" size="sm">
          {s(T.check)}
        </Button>
      </form>
      {given !== null && (
        <p role="status" className={clsx('mt-2 text-xs leading-relaxed', ok ? 'text-chemistry-ink' : 'text-warn')}>
          <b>{s(ok ? UI.right : UI.wrong)}</b> {ok && s(item.why)}
        </p>
      )}
    </li>
  )
}

export function Problems({ items }: { items: { question: Tri; answer: number; unit: Tri; why: Tri }[] }) {
  return (
    <ol className="flex flex-col gap-5">
      {items.map((item, i) => (
        <Problem key={i} item={item} n={i + 1} />
      ))}
    </ol>
  )
}
