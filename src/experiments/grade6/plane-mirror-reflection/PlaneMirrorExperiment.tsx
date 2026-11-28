import { ClipboardCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, ComposedChart, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { reflectedAngle } from '../../../engines/grade6/planeMirror'
import { fmt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { PlaneMirrorScene } from './PlaneMirrorScene'
import { SPEEDS, usePlaneMirror, type MirrorMode } from './usePlaneMirror'

const ID = 'plane-mirror-reflection'
const LINE = Array.from({ length: 9 }, (_, i) => ({ alpha: i * 10, ideal: i * 10 }))

export default function PlaneMirrorExperiment() {
  const { t } = useTranslation()
  const m = usePlaneMirror()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const r = m.ray
  const turnEffect = reflectedAngle({ incidence: m.incidence, mirrorTurn: m.mirrorTurn }) - reflectedAngle({ incidence: m.incidence, mirrorTurn: 0 })

  const measurements: Measurement[] =
    m.mode === 'ray'
      ? [
          { id: 'alpha', label: k('m.alpha'), value: fmt(r.alpha, 0), unit: '°', sub: k('m.alphaSub') },
          { id: 'beta', label: k('m.beta'), value: r.hits ? fmt(r.beta, 0) : '—', unit: r.hits ? '°' : undefined, tone: 'accent', sub: k('m.betaSub') },
          { id: 'between', label: k('m.between'), value: r.hits ? fmt(r.between, 0) : '—', unit: r.hits ? '°' : undefined, sub: k('m.betweenSub') },
          { id: 'turn', label: k('m.turn'), value: fmt(m.mirrorTurn, 0), unit: '°', sub: k('m.turnSub', { value: fmt(Math.abs(((turnEffect + 540) % 360) - 180), 0) }) },
          { id: 'records', label: k('m.records'), value: String(m.records.length), sub: k('m.recordsSub') },
        ]
      : [
          { id: 'd', label: k('m.d'), value: fmt(m.objectToMirror, 1), unit: 'cm', sub: k('m.dSub') },
          { id: 'dImage', label: k('m.dImage'), value: fmt(m.imageToMirror, 1), unit: 'cm', tone: 'accent', sub: k('m.dImageSub') },
          { id: 'size', label: k('m.size'), value: k('m.same'), sub: k('m.sizeSub') },
          { id: 'kind', label: k('m.kind'), value: k('m.virtual'), sub: k('m.kindSub') },
          { id: 'records', label: k('m.records'), value: String(m.records.length), sub: k('m.recordsSub') },
        ]

  const ttip = tooltipProps(c)
  const turnLine = Array.from({ length: 9 }, (_, i) => {
    const turn = -20 + i * 5
    const raw = reflectedAngle({ incidence: m.incidence, mirrorTurn: turn }) - reflectedAngle({ incidence: m.incidence, mirrorTurn: 0 })
    return { turn, change: ((raw + 540) % 360) - 180 }
  })
  const charts: ChartDef<any>[] = [
    {
      id: 'angles',
      title: k('chart.angles'),
      data: m.records,
      caption: k('chart.anglesCaption'),
      render: (data: typeof m.records) => (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={LINE} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="alpha" type="number" domain={[0, 80]} label={{ value: k('axis.alpha'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} domain={[0, 80]} label={{ value: k('axis.beta'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 0)}°`, n]} labelFormatter={(v) => `α = ${fmt(Number(v), 0)}°`} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="ideal" name={k('chart.rule')} stroke={c.axis} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            <Scatter data={data} dataKey="beta" name={k('chart.yours')} fill={accent} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-mirror-angles', headers: ['incidence_deg', 'reflection_deg'], rows: m.records.map((x) => [x.alpha, x.beta]) }),
    },
    {
      id: 'turn',
      title: k('chart.turn'),
      data: turnLine,
      caption: k('chart.turnCaption'),
      render: (data: typeof turnLine) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="turn" type="number" domain={[-20, 20]} label={{ value: k('axis.turn'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.change'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 0)}°`, k('axis.change')]} labelFormatter={(v) => `${fmt(Number(v), 0)}°`} />
            <Line dataKey="change" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <ReferenceDot x={m.mirrorTurn} y={2 * m.mirrorTurn} r={6} fill={accent} stroke={c.marker} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-mirror-turn', headers: ['mirror_turn_deg', 'reflected_ray_change_deg'], rows: turnLine.map((x) => [x.turn, x.change]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'law',
      title: k('f.lawTitle'),
      expression: (
        <>
          <V>β</V> = <V>α</V>
        </>
      ),
      substituted: (
        <>
          {fmt(r.alpha, 0)}° = <b>{fmt(r.beta, 0)}°</b>
        </>
      ),
      variables: [
        { symbol: <V>α</V>, name: k('f.alpha'), unit: '°', value: fmt(r.alpha, 0) },
        { symbol: <V>β</V>, name: k('f.beta'), unit: '°', value: fmt(r.beta, 0) },
      ],
      explanation: k('f.lawExplain'),
    },
    {
      id: 'image',
      title: k('f.imageTitle'),
      expression: (
        <>
          <V>d</V><Sub>image</Sub> = <V>d</V>
        </>
      ),
      substituted: (
        <>
          {fmt(m.objectToMirror, 1)} cm = <b>{fmt(m.imageToMirror, 1)} cm</b>
        </>
      ),
      variables: [
        { symbol: <V>d</V>, name: k('f.d'), unit: 'cm', value: fmt(m.objectToMirror, 1) },
        { symbol: <><V>d</V><Sub>image</Sub></>, name: k('f.dImage'), unit: 'cm', value: fmt(m.imageToMirror, 1) },
      ],
      explanation: k('f.imageExplain'),
    },
  ]

  const modeOptions: { value: MirrorMode; label: string }[] = [
    { value: 'ray', label: k('modes.ray') },
    { value: 'image', label: k('modes.image') },
  ]
  const hint = m.mode === 'image' ? k('hintImage') : !r.hits ? k('hintMiss') : m.running ? k('hintSweep') : k('hintRay', { a: fmt(r.alpha, 0), b: fmt(r.beta, 0) })

  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.mode')}</span>
        <Segmented label={k('p.mode')} value={m.mode} onChange={m.setMode} options={modeOptions} />
      </div>
      {m.mode === 'ray' ? (
        <ParamSlider label={k('p.incidence')} value={Math.round(m.incidence)} min={0} max={80} step={1} unit="°" onChange={m.setIncidence} accent={accent} hint={k('p.incidenceHint')} />
      ) : (
        <ParamSlider label={k('p.objectDist')} value={m.objectDist} min={3} max={15} step={0.5} unit="cm" onChange={m.setObjectDist} format={(v) => fmt(v, 1)} accent={accent} />
      )}
      <ParamSlider label={k('p.turn')} value={m.mirrorTurn} min={-20} max={20} step={1} unit="°" onChange={m.setMirrorTurn} accent={accent} hint={k('p.turnHint')} />
      {m.mode === 'ray' && (
        <Button variant="primary" size="sm" className="self-start" onClick={m.record} disabled={!r.hits}>
          <ClipboardCheck className="h-4 w-4" aria-hidden />
          {k('p.record')}
        </Button>
      )}
      <Hint tone={r.hits ? 'info' : 'warn'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 2.3, 2.1], target: [0, 0.1, 0.1] }}
      scene={
        <PlaneMirrorScene
          mode={m.mode}
          mirrorTurn={m.mirrorTurn}
          toSource={r.toSource}
          reflected={r.reflected}
          normal={m.normal}
          hits={r.hits}
          candle={m.candle}
          image={m.image}
          labels={{ alpha: `α = ${fmt(r.alpha, 0)}°`, beta: `β = ${fmt(r.beta, 0)}°`, d: `${fmt(m.objectToMirror, 1)} cm`, dImage: `${fmt(m.imageToMirror, 1)} cm` }}
        />
      }
      fallback2D={<Mirror2D toSource={r.toSource} reflected={r.reflected} normal={m.normal} hits={r.hits} />}
      controls={{ running: m.running, onTogglePlay: m.togglePlay, onReset: m.reset, speed: m.speed, speeds: SPEEDS, onSpeed: m.setSpeed }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['plane-mirror', 'glass-prism', 'convex-lens']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          incidence: num(m.incidence, 0, 80, m.setIncidence),
          mirrorTurn: num(m.mirrorTurn, -20, 20, m.setMirrorTurn),
          objectDist: num(m.objectDist, 3, 15, m.setObjectDist),
          mode: choice(m.mode, ['ray', 'image'] as MirrorMode[], m.setMode),
        })
      }
      progressSettings={{ incidence: Math.round(m.incidence), mirrorTurn: m.mirrorTurn, objectDist: m.objectDist, mode: m.mode }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <div className="min-w-[240px] flex-1">
            <ParamSlider large label={k('p.incidence')} value={Math.round(m.incidence)} min={0} max={80} step={1} unit="°" onChange={m.setIncidence} accent={accent} />
          </div>
          <Segmented label={k('p.mode')} value={m.mode} onChange={m.setMode} options={modeOptions} size="lg" />
        </>
      }
      measurements={measurements}
      presenterMeasurements={measurements.slice(0, 4)}
      tutorParams={[
        { label: k('p.incidence'), value: fmt(m.incidence, 0), unit: '°' },
        { label: k('p.turn'), value: fmt(m.mirrorTurn, 0), unit: '°' },
        { label: k('m.beta'), value: fmt(r.beta, 0), unit: '°' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(m.records)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: m.running,
        togglePlay: m.togglePlay,
        reset: m.reset,
        increase: () => m.setIncidence(Math.min(80, m.incidence + 5)),
        decrease: () => m.setIncidence(Math.max(0, m.incidence - 5)),
      }}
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
              { id: 'measured', text: m.records.length ? k('guide.measured', { count: m.records.length }) : k('guide.measuredNone') },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}

/** Top view of the disc for the 2D mode. */
function Mirror2D({ toSource, reflected, normal, hits }: { toSource: [number, number]; reflected: [number, number]; normal: [number, number]; hits: boolean }) {
  const R = 130
  const cx = 160
  const cy = 160
  // Engine +y points to the viewer, drawn downwards.
  const p = (v: [number, number], s = R) => [cx + v[0] * s, cy + v[1] * s] as const
  const [sx, sy] = p(toSource)
  const [rx, ry] = p(reflected)
  const along: [number, number] = [normal[1], -normal[0]]
  const [m1x, m1y] = p(along, 110)
  const [m2x, m2y] = p([-along[0], -along[1]], 110)
  const [n1x, n1y] = p(normal, 120)
  return (
    <svg viewBox="0 0 320 320" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label="mirror">
      <circle cx={cx} cy={cy} r={R + 10} fill="currentColor" opacity={0.06} />
      <line x1={cx} y1={cy} x2={n1x} y2={n1y} stroke="currentColor" strokeDasharray="5 4" opacity={0.6} />
      <line x1={m1x} y1={m1y} x2={m2x} y2={m2y} stroke="#9aa3b8" strokeWidth={6} />
      <line x1={sx} y1={sy} x2={cx} y2={cy} stroke="#ff3b30" strokeWidth={3} />
      {hits && <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#ff3b30" strokeWidth={3} />}
    </svg>
  )
}
