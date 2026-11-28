/** Interactive tools of chapter V: metals in dilute acids, and the pH scale with indicators. */
import { clsx } from 'clsx'
import { useState } from 'react'
import { CLEAN_RAIN_PH, indicators, medium, metalWithAcid, METALS, PH_EXAMPLES, SERIES, type Acid, type IndicatorColor, type Speed } from '../../data/grade7Chemistry/acids'
import type { Tri } from '../../data/grade7Chemistry/types'
import { ParamSlider } from '../lab/controls'
import { Formula } from './chemistryTools'
import { useTri } from './useTri'

const T = {
  metal: ['Metal', 'Metall', 'Металл'],
  acid: ['Dilute acid', 'Suyultirilgan kislota', 'Разбавленная кислота'],
  series: ['Activity series', 'Faollik qatori', 'Ряд активности'],
  noReaction: ['No reaction: this metal stands after hydrogen in the series.', 'Reaksiya bormaydi: bu metall qatorda vodoroddan keyin turadi.', 'Реакции нет: этот металл стоит в ряду после водорода.'],
  caution: ['It also reacts violently with water: never done at school.', 'U suv bilan ham shiddatli reaksiyaga kirishadi: maktabda qilinmaydi.', 'Он бурно реагирует и с водой: в школе так не делают.'],
  lead: ['The reaction soon almost stops: a layer of salt covers the lead.', 'Reaksiya tez orada deyarli toʻxtaydi: qoʻrgʻoshinni tuz qatlami qoplaydi.', 'Реакция вскоре почти останавливается: свинец покрывается слоем соли.'],
  model: ['A comparison of how fast gas appears, not measured rates.', 'Gaz ajralish tezligini taqqoslash, oʻlchangan qiymatlar emas.', 'Сравнение быстроты выделения газа, а не измеренные скорости.'],
  litmus: ['Litmus', 'Lakmus', 'Лакмус'],
  methylOrange: ['Methyl orange', 'Metiloranj', 'Метилоранж'],
  phenolphthalein: ['Phenolphthalein', 'Fenolftalein', 'Фенолфталеин'],
  acidic: ['Acidic medium', 'Kislotali muhit', 'Кислая среда'],
  neutral: ['Neutral medium', 'Neytral muhit', 'Нейтральная среда'],
  alkaline: ['Alkaline medium', 'Ishqoriy muhit', 'Щелочная среда'],
  rain: ['Rain with this pH would be acid rain.', 'Bunday pH li yomgʻir kislotali yomgʻir hisoblanadi.', 'Дождь с таким pH считается кислотным.'],
  examples: ['Examples', 'Misollar', 'Примеры'],
} satisfies Record<string, Tri>

const SPEED: Record<Speed, { text: Tri; bubbles: number }> = {
  violent: { text: ['Violent reaction', 'Juda shiddatli', 'Бурная реакция'], bubbles: 28 },
  fast: { text: ['Fast: many bubbles', 'Tez: koʻp pufakcha', 'Быстро: много пузырьков'], bubbles: 18 },
  steady: { text: ['Steady bubbling', 'Bir meʼyorda pufakchalar', 'Равномерное выделение газа'], bubbles: 10 },
  slow: { text: ['Slow: a few bubbles', 'Sekin: bir nechta pufakcha', 'Медленно: немного пузырьков'], bubbles: 4 },
  none: { text: ['No gas', 'Gaz ajralmaydi', 'Газ не выделяется'], bubbles: 0 },
}

const COLORS: Record<IndicatorColor, { css: string; name: Tri }> = {
  red: { css: '#ef4444', name: ['red', 'qizil', 'красный'] },
  purple: { css: '#a855f7', name: ['purple', 'binafsha', 'фиолетовый'] },
  blue: { css: '#3b82f6', name: ['blue', 'koʻk', 'синий'] },
  orange: { css: '#f97316', name: ['orange', 'zargʻaldoq', 'оранжевый'] },
  yellow: { css: '#eab308', name: ['yellow', 'sariq', 'жёлтый'] },
  colourless: { css: 'rgba(148,163,184,0.2)', name: ['colourless', 'rangsiz', 'бесцветный'] },
  pink: { css: '#ec4899', name: ['pink', 'pushti', 'малиновый'] },
}

const chip = (active: boolean) => clsx('rounded-lg border px-3 py-1.5 text-sm font-medium', active ? 'border-brand bg-brand-soft text-ink' : 'border-line text-muted hover:text-ink')

export function MetalTool() {
  const s = useTri()
  const [symbol, setSymbol] = useState('Zn')
  const [acid, setAcid] = useState<Acid>('HCl')
  const metal = METALS.find((m) => m.symbol === symbol)!
  const equation = metalWithAcid(metal.symbol, metal.valency, acid)
  const { text, bubbles } = SPEED[metal.speed]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(T.metal)}>
        <span className="text-sm font-semibold text-ink">{s(T.metal)}:</span>
        {METALS.map((m) => (
          <button key={m.symbol} type="button" aria-pressed={symbol === m.symbol} aria-label={s(m.name)} className={chip(symbol === m.symbol)} onClick={() => setSymbol(m.symbol)}>
            {m.symbol}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(T.acid)}>
        <span className="text-sm font-semibold text-ink">{s(T.acid)}:</span>
        {(['HCl', 'H2SO4'] as const).map((a) => (
          <button key={a} type="button" aria-pressed={acid === a} className={chip(acid === a)} onClick={() => setAcid(a)}>
            <Formula f={a} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <svg viewBox="0 0 80 160" className="h-44 w-24 text-muted" aria-hidden>
          <path d="M20 10 v120 a20 20 0 0 0 40 0 V10" fill="none" stroke="currentColor" strokeWidth={2} />
          <path d="M22 60 v70 a18 18 0 0 0 36 0 V60z" fill="#7cc4ee" opacity={0.3} />
          <rect x={28} y={134} width={24} height={9} rx={3} fill={metal.symbol === 'Cu' ? '#c77a4a' : metal.symbol === 'Au' ? '#eab308' : '#9aa3ad'} />
          {Array.from({ length: bubbles }, (_, i) => (
            <circle key={`${symbol}-${i}`} cx={27 + ((i * 17) % 27)} cy={66 + ((i * 29) % 66)} r={1.5 + (i % 3)} fill="none" stroke="#e0f2fe" className="motion-safe:animate-pulse" style={{ animationDelay: `${(i % 7) * 0.2}s` }} />
          ))}
        </svg>
        <div className="min-w-60 flex-1" role="status">
          <p className="text-sm font-semibold text-ink">
            {s(metal.name)}: {s(text)}
          </p>
          {equation ? (
            <p className="mt-2 text-base text-ink">
              {[equation.left, equation.right].map((side, k) => (
                <span key={k}>
                  {k === 1 && ' → '}
                  {side.map((f, i) => {
                    const c = equation.answer[k * equation.left.length + i]
                    return (
                      <span key={f}>
                        {i > 0 && ' + '}
                        {c > 1 ? c : ''}
                        <Formula f={f} />
                      </span>
                    )
                  })}
                </span>
              ))}
              ↑
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted">{s(T.noReaction)}</p>
          )}
          {metal.speed === 'violent' && <p className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-xs text-warn">{s(T.caution)}</p>}
          {metal.symbol === 'Pb' && <p className="mt-2 text-xs text-muted">{s(T.lead)}</p>}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold text-muted">{s(T.series)}</p>
        <ol className="mt-1 flex flex-wrap gap-1">
          {SERIES.map((el) => (
            <li key={el} className={clsx('rounded-md border px-2 py-1 text-xs font-semibold', el === symbol ? 'border-brand bg-brand-soft text-ink' : el === 'H2' ? 'border-warn bg-warn-soft text-warn' : 'border-line text-muted')}>
              <Formula f={el} />
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-muted">{s(T.model)}</p>
      </div>
    </div>
  )
}

export function PhTool() {
  const s = useTri()
  const [pH, setPh] = useState(7)
  const colors = indicators(pH)
  // Universal indicator: red (acidic) through green (neutral) to violet (alkaline).
  const universal = `hsl(${Math.round((pH / 14) * 280)} 75% 50%)`
  return (
    <div className="flex flex-col gap-4">
      <ParamSlider label="pH" value={pH} min={0} max={14} step={0.1} onChange={(v) => setPh(Math.round(v * 10) / 10)} format={(v) => v.toFixed(1)} />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(T.examples)}>
        {PH_EXAMPLES.map((e) => (
          <button key={e.pH} type="button" aria-pressed={pH === e.pH} className={chip(pH === e.pH)} onClick={() => setPh(e.pH)}>
            {s(e.name)}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        {(['litmus', 'methylOrange', 'phenolphthalein'] as const).map((id) => (
          <div key={id} className="rounded-xl border border-line p-3 text-center">
            <span aria-hidden className="mx-auto block h-16 w-8 rounded-b-full border border-line" style={{ backgroundColor: COLORS[colors[id]].css }} />
            <p className="mt-2 text-sm font-medium text-ink">{s(T[id])}</p>
            <p className="text-xs text-muted">{s(COLORS[colors[id]].name)}</p>
          </div>
        ))}
        <div className="rounded-xl border border-line p-3 text-center">
          <span aria-hidden className="mx-auto block h-16 w-8 rounded-b-full border border-line" style={{ backgroundColor: universal }} />
          <p className="mt-2 text-sm font-medium text-ink">pH {pH.toFixed(1)}</p>
          <p className="text-xs text-muted" role="status">
            {s(T[medium(pH)])}
          </p>
        </div>
      </div>
      {pH < CLEAN_RAIN_PH && <p className="rounded-xl bg-warn-soft px-4 py-2.5 text-sm text-warn">{s(T.rain)}</p>}
    </div>
  )
}
