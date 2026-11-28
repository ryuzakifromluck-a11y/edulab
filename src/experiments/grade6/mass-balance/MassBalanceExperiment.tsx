import { ClipboardCheck, Eraser } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { SelectField, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { CAPACITY, OBJECTS, pointerDivisions, restTilt, WEIGHT_SET, type WeighObject } from '../../../engines/grade6/balance'
import { fmt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { MassBalanceScene } from './MassBalanceScene'
import { SPEEDS, useMassBalance } from './useMassBalance'
import { clsx } from 'clsx'

const ID = 'mass-balance'
const gram = (g: number) => (g < 1 ? fmt(g, 1) : fmt(g, 0))

export default function MassBalanceExperiment() {
  const { t } = useTranslation()
  const b = useMassBalance()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const objName = (id: WeighObject['id']) => k(`objects.${id}`)
  const divisions = pointerDivisions(b.tilt)

  const tiltCurve = useMemo(
    () => Array.from({ length: 101 }, (_, i) => {
      const w = (i / 100) * CAPACITY
      return { w, tilt: restTilt(b.object.mass, w) }
    }),
    [b.object.mass],
  )

  const leanText = b.balanced ? k('lean.balanced', { mass: fmt(b.weights, 1) }) : b.lean === 'left' ? k('lean.left') : k('lean.right')
  const measurements: Measurement[] = [
    { id: 'weights', label: k('m.weights'), value: fmt(b.weights, 1), unit: 'g', sub: k('m.pieces', { count: b.onPan.length }) },
    { id: 'pointer', label: k('m.pointer'), value: fmt(divisions, 1), sub: k('m.pointerSub') },
    { id: 'state', label: k('m.state'), value: b.balanced ? k('m.balanced') : k('m.notBalanced'), tone: b.balanced ? 'accent' : 'default' },
    { id: 'mass', label: k('m.mass'), value: b.balanced ? fmt(b.weights, 1) : '—', unit: b.balanced ? 'g' : undefined, tone: b.balanced ? 'accent' : 'default', sub: b.balanced ? k('m.kg', { value: fmt(b.weights / 1000, 4) }) : k('m.massSub') },
    { id: 'records', label: k('m.records'), value: String(b.records.length), sub: k('m.recordsSub') },
  ]

  const ttip = tooltipProps(c)
  const charts: ChartDef<any>[] = [
    {
      id: 'pointer',
      title: k('chart.pointer'),
      data: tiltCurve,
      caption: k('chart.pointerCaption'),
      render: (data: typeof tiltCurve) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="w" type="number" domain={[0, CAPACITY]} label={{ value: k('axis.weights'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} domain={[-13, 13]} label={{ value: k('axis.pointer'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${fmt(Number(v), 1)} g`} formatter={(v) => [fmt(Number(v), 1), k('axis.pointer')]} />
            <ReferenceLine y={0} stroke={c.axis} />
            <Line dataKey="tilt" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <ReferenceDot x={b.weights} y={b.rest} r={6} fill={accent} stroke={c.marker} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-balance-pointer', headers: ['weights_g', 'pointer_divisions'], rows: tiltCurve.map((r) => [r.w, r.tilt]) }),
    },
    {
      id: 'records',
      title: k('chart.records'),
      data: b.records,
      caption: k('chart.recordsCaption'),
      render: (data: typeof b.records) =>
        data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.map((r) => ({ name: objName(r.object), mass: r.mass }))} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
              <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" {...axisProps(c)} />
              <YAxis width={52} label={{ value: k('axis.mass'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
              <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 1)} g`, k('axis.mass')]} />
              <Bar dataKey="mass" fill={accent} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{k('chart.recordsEmpty')}</p>
        ),
      csv: () => ({ filename: 'edulab-balance-results', headers: ['object', 'mass_g'], rows: b.records.map((r) => [r.object, r.mass]) }),
    },
  ]

  const pieces = b.onPan.map((i) => WEIGHT_SET[i])
  const formulas: Formula[] = [
    {
      id: 'sum',
      title: k('f.sumTitle'),
      expression: (
        <>
          <V>m</V> = <V>m</V><Sub>1</Sub> + <V>m</V><Sub>2</Sub> + <V>m</V><Sub>3</Sub> + …
        </>
      ),
      substituted: (
        <>
          {pieces.length ? pieces.map((g) => gram(g)).join(' + ') : '0'} = <b>{fmt(b.weights, 1)} g</b>
        </>
      ),
      variables: [
        { symbol: <V>m</V>, name: k('f.m'), unit: 'g', value: fmt(b.weights, 1) },
        { symbol: <><V>m</V><Sub>1</Sub>, <V>m</V><Sub>2</Sub> …</>, name: k('f.mi'), unit: 'g', value: pieces.length ? pieces.map(gram).join(', ') : '—' },
      ],
      explanation: k('f.sumExplain'),
    },
    {
      id: 'kg',
      title: k('f.kgTitle'),
      expression: (
        <>
          1 kg = 1000 g, <V>m</V><Sub>kg</Sub> = <Frac n={<><V>m</V><Sub>g</Sub></>} d="1000" />
        </>
      ),
      substituted: (
        <>
          {fmt(b.weights, 1)} / 1000 = <b>{fmt(b.weights / 1000, 4)} kg</b>
        </>
      ),
      variables: [
        { symbol: <><V>m</V><Sub>g</Sub></>, name: k('f.mg'), unit: 'g', value: fmt(b.weights, 1) },
        { symbol: <><V>m</V><Sub>kg</Sub></>, name: k('f.mkg'), unit: 'kg', value: fmt(b.weights / 1000, 4) },
      ],
      explanation: k('f.kgExplain'),
    },
  ]

  const weightButtons = (large = false) => (
    <div className="flex flex-col gap-2">
      <span className={clsx('font-medium text-ink', large ? 'text-lg' : 'text-sm')}>{k('p.weights')}</span>
      <div role="group" aria-label={k('p.weights')} className="grid grid-cols-5 gap-1.5">
        {WEIGHT_SET.map((g, i) => {
          const on = b.onPan.includes(i)
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              onClick={() => b.toggleWeight(i)}
              className={clsx(
                'tabular rounded-lg border font-semibold transition-colors',
                large ? 'px-2 py-2 text-base' : 'px-1 py-1.5 text-xs',
                on ? 'border-brand bg-brand-soft text-ink' : 'border-line bg-surface text-muted hover:text-ink',
              )}
            >
              {gram(g)} g
            </button>
          )
        })}
      </div>
    </div>
  )

  const controls = (
    <>
      <SelectField label={k('p.object')} value={b.objectId} onChange={(v) => b.setObject(v)} options={OBJECTS.map((o) => ({ value: o.id, label: objName(o.id) }))} />
      {weightButtons()}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={b.clearPan} disabled={!b.onPan.length}>
          <Eraser className="h-4 w-4" aria-hidden />
          {k('p.clear')}
        </Button>
        <Button variant="primary" size="sm" onClick={b.record} disabled={!b.canRecord}>
          <ClipboardCheck className="h-4 w-4" aria-hidden />
          {k('p.record')}
        </Button>
      </div>
      <Hint tone={b.balanced ? 'ok' : 'info'}>{leanText}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 1.7, 3.4], target: [0, 0.75, 0] }}
      scene={<MassBalanceScene beam={b.beam} object={b.object} onPan={b.onPan} labels={{ pointer: k('labels.pointer', { value: fmt(divisions, 1) }), weights: k('labels.box') }} />}
      fallback2D={<Balance2D tilt={b.tilt} objectLabel={objName(b.objectId)} weights={`${fmt(b.weights, 1)} g`} />}
      controls={{ running: b.running, onTogglePlay: b.togglePlay, onReset: b.reset, speed: b.speed, speeds: SPEEDS, onSpeed: b.setSpeed }}
    />
  )

  const best = b.records.find((r) => r.object === b.objectId)
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['balance', 'electronic-scale']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          object: choice(b.objectId, OBJECTS.map((o) => o.id), b.setObject),
          weights: num(b.weights, 0, 211, b.setWeights),
        })
      }
      progressSettings={{ object: b.objectId, weights: b.weights }}
      viewport={viewport}
      controls={controls}
      presenterControls={<div className="min-w-[320px] flex-1">{weightButtons(true)}</div>}
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[3]]}
      tutorParams={[
        { label: k('p.object'), value: objName(b.objectId), unit: '' },
        { label: k('m.weights'), value: fmt(b.weights, 1), unit: 'g' },
        { label: k('m.pointer'), value: fmt(divisions, 1), unit: '' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(tiltCurve)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ running: b.running, togglePlay: b.togglePlay, reset: b.reset }}
      guide={{
        instructions: [1, 2, 3, 4, 5].map((i) => k(`guide.step${i}`)),
        science: (
          <>
            <p>{k('guide.science1')}</p>
            <p>{k('guide.science2')}</p>
            <p>{k('guide.science3')}</p>
          </>
        ),
        conclusions: (
          <ConclusionList
            items={[
              { id: 'happened', text: k('guide.happened') },
              { id: 'observed', text: k('guide.observed') },
              {
                id: 'measured',
                text: best ? k('guide.measured', { object: objName(best.object), mass: fmt(best.mass, 1) }) : k('guide.measuredNone'),
              },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}

/** Front view of the balance for the 2D mode. */
function Balance2D({ tilt, objectLabel, weights }: { tilt: number; objectLabel: string; weights: string }) {
  const a = (tilt * Math.PI) / 180
  const L = 150
  const lx = 200 - L * Math.cos(a)
  const ly = 80 + L * Math.sin(a)
  const rx = 200 + L * Math.cos(a)
  const ry = 80 - L * Math.sin(a)
  return (
    <svg viewBox="0 0 400 300" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={`${objectLabel} · ${weights}`}>
      <rect x={150} y={270} width={100} height={10} rx={3} fill="currentColor" opacity={0.4} />
      <rect x={196} y={80} width={8} height={190} fill="currentColor" opacity={0.5} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="currentColor" strokeWidth={6} strokeLinecap="round" />
      <line x1={200} y1={80} x2={200 + 150 * Math.sin(a)} y2={80 + 150 * Math.cos(a)} stroke="#e5484d" strokeWidth={3} />
      {[
        [lx, ly, objectLabel],
        [rx, ry, weights],
      ].map(([x, y, label]) => (
        <g key={String(label)}>
          <line x1={x as number} y1={y as number} x2={x as number} y2={(y as number) + 110} stroke="currentColor" opacity={0.6} />
          <rect x={(x as number) - 45} y={(y as number) + 110} width={90} height={8} rx={3} fill="currentColor" opacity={0.6} />
          <text x={x as number} y={(y as number) + 100} textAnchor="middle" fontSize={14} fill="currentColor">
            {label}
          </text>
        </g>
      ))}
    </svg>
  )
}
