import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, SelectField, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { G6_BODIES, G6_FLUIDS } from '../../../engines/grade6/archimedesForce'
import { G6 } from '../../../engines/grade6/common'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { ArchimedesForceScene } from './ArchimedesForceScene'
import { SPEEDS, useArchimedesForce } from './useArchimedesForce'

const ID = 'archimedes-force'

export default function ArchimedesForceExperiment() {
  const { t } = useTranslation()
  const a = useArchimedesForce()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const r = a.reading
  const state = r.floating ? k('m.floats') : r.submerged >= 1 ? k('m.full') : r.submerged > 0 ? k('m.part') : k('m.air')

  const measurements: Measurement[] = [
    { id: 'pAir', label: k('m.pAir'), value: fmt(a.pAir, 2), unit: 'N', sub: k('m.pAirSub') },
    { id: 'pLiquid', label: k('m.pLiquid'), value: fmt(a.pLiquid, 2), unit: 'N', sub: state },
    { id: 'force', label: k('m.force'), value: fmt(a.force, 2), unit: 'N', tone: 'accent', sub: k('m.forceSub') },
    { id: 'volume', label: k('m.volume'), value: fmtInt(r.displaced), unit: 'cm³', sub: k('m.volumeSub', { value: fmtInt(r.submerged * 100) }) },
    { id: 'theory', label: k('m.theory'), value: fmt(a.theory, 2), unit: 'N', sub: k('m.theorySub') },
  ]

  const ttip = tooltipProps(c)
  const fluidsData = a.fluidsFull.map((f) => ({ name: k(`fluids.${f.id}`), force: f.reading.buoyancy, reading: f.reading.apparent }))
  const charts: ChartDef<any>[] = [
    {
      id: 'depth',
      title: k('chart.depth'),
      data: a.curve,
      caption: k('chart.depthCaption'),
      render: (data: typeof a.curve) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="depth" type="number" domain={[0, 'dataMax']} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.depth'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.force'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${fmt(Number(v), 1)} cm`} formatter={(v, n) => [`${fmt(Number(v), 2)} N`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="apparent" name={k('chart.reading')} stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="buoyancy" name={k('chart.force')} stroke={c.accent2} strokeWidth={2} dot={false} isAnimationActive={false} />
            <ReferenceDot x={Math.min(a.depth, a.body.height)} y={r.apparent} r={6} fill={accent} stroke={c.marker} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-archimedes-depth', headers: ['depth_cm', 'reading_N', 'archimedes_force_N'], rows: a.curve.map((p) => [p.depth, p.apparent, p.buoyancy]) }),
    },
    {
      id: 'fluids',
      title: k('chart.fluids'),
      data: fluidsData,
      caption: k('chart.fluidsCaption'),
      render: (data: typeof fluidsData) => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="name" {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.force'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 2)} N`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Bar dataKey="force" name={k('chart.force')} fill={c.accent2} isAnimationActive={false} />
            <Bar dataKey="reading" name={k('chart.reading')} fill={accent} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-archimedes-liquids', headers: ['liquid', 'archimedes_force_N', 'reading_N'], rows: a.fluidsFull.map((f) => [f.id, f.reading.buoyancy, f.reading.apparent]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'measure',
      title: k('f.measureTitle'),
      expression: (
        <>
          <V>F</V><Sub>A</Sub> = <V>P</V><Sub>1</Sub> − <V>P</V><Sub>2</Sub>
        </>
      ),
      substituted: (
        <>
          {fmt(a.pAir, 2)} N − {fmt(a.pLiquid, 2)} N = <b>{fmt(a.force, 2)} N</b>
        </>
      ),
      variables: [
        { symbol: <><V>F</V><Sub>A</Sub></>, name: k('f.FA'), unit: 'N', value: fmt(a.force, 2) },
        { symbol: <><V>P</V><Sub>1</Sub></>, name: k('f.P1'), unit: 'N', value: fmt(a.pAir, 2) },
        { symbol: <><V>P</V><Sub>2</Sub></>, name: k('f.P2'), unit: 'N', value: fmt(a.pLiquid, 2) },
      ],
      explanation: k('f.measureExplain'),
    },
    {
      id: 'theory',
      title: k('f.theoryTitle'),
      expression: (
        <>
          <V>F</V><Sub>A</Sub> = <V>ρ</V> · <V>g</V> · <V>V</V>
        </>
      ),
      substituted: (
        <>
          {fmtInt(a.fluid.density)} · {fmt(G6, 1)} · {fmt(r.displaced / 1e6, 6)} = <b>{fmt(a.theory, 2)} N</b>
        </>
      ),
      variables: [
        { symbol: <V>ρ</V>, name: k('f.rho'), unit: 'kg/m³', value: fmtInt(a.fluid.density), effect: k('f.rhoEffect') },
        { symbol: <V>g</V>, name: k('f.g'), unit: 'N/kg', value: fmt(G6, 1) },
        { symbol: <V>V</V>, name: k('f.V'), unit: 'm³', value: fmt(r.displaced / 1e6, 6), effect: k('f.VEffect') },
      ],
      explanation: k('f.theoryExplain'),
    },
  ]

  const fluidOptions = G6_FLUIDS.map((f) => ({ value: f.id, label: k(`fluids.${f.id}`) }))
  const hint = r.floating ? k('hintFloat') : a.depth === 0 ? k('hintStart', { p: fmt(a.pAir, 2) }) : r.submerged >= 1 ? k('hintFull', { f: fmt(a.force, 2) }) : k('hintPart')

  const controls = (
    <>
      <SelectField label={k('p.body')} value={a.bodyId} onChange={a.setBody} options={G6_BODIES.map((b) => ({ value: b.id, label: k(`bodies.${b.id}`) }))} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.fluid')}</span>
        <Segmented label={k('p.fluid')} value={a.fluidId} onChange={a.setFluid} options={fluidOptions} />
      </div>
      <ParamSlider label={k('p.depth')} value={+a.depth.toFixed(1)} min={0} max={a.maxDepth} step={0.1} unit="cm" onChange={a.setDepth} format={(v) => fmt(v, 1)} accent={accent} hint={k('p.depthHint')} />
      <Hint tone={r.submerged >= 1 && !r.floating ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0.4, 2.0, 4.4], target: [0, 1.55, 0] }}
      scene={<ArchimedesForceScene body={a.body} fluid={a.fluid} reading={r} depth={a.depth} label={`${fmt(a.pLiquid, 2)} N`} />}
      fallback2D={<Archimedes2D submerged={r.submerged} reading={`${fmt(a.pLiquid, 2)} N`} color={a.fluid.color} />}
      controls={{ running: a.running, onTogglePlay: a.togglePlay, onReset: a.reset, speed: a.speed, speeds: SPEEDS, onSpeed: a.setSpeed }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['dynamometer', 'beaker', 'measuring-cylinder']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          body: choice(a.bodyId, G6_BODIES.map((b) => b.id), a.setBody),
          fluid: choice(a.fluidId, G6_FLUIDS.map((f) => f.id), a.setFluid),
          depth: num(a.depth, 0, a.maxDepth, a.setDepth),
        })
      }
      progressSettings={{ body: a.bodyId, fluid: a.fluidId, depth: +a.depth.toFixed(1) }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <div className="min-w-[260px] flex-1">
            <ParamSlider large label={k('p.depth')} value={+a.depth.toFixed(1)} min={0} max={a.maxDepth} step={0.1} unit="cm" onChange={a.setDepth} format={(v) => fmt(v, 1)} accent={accent} />
          </div>
          <Segmented label={k('p.fluid')} value={a.fluidId} onChange={a.setFluid} options={fluidOptions} size="lg" />
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[3]]}
      tutorParams={[
        { label: k('p.body'), value: k(`bodies.${a.bodyId}`), unit: '' },
        { label: k('p.fluid'), value: k(`fluids.${a.fluidId}`), unit: '' },
        { label: k('p.depth'), value: fmt(a.depth, 1), unit: 'cm' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(a.curve)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: a.running,
        togglePlay: a.togglePlay,
        reset: a.reset,
        increase: () => a.setDepth(a.depth + 0.5),
        decrease: () => a.setDepth(a.depth - 0.5),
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
              { id: 'measured', text: k('guide.measured', { body: k(`bodies.${a.bodyId}`), fluid: k(`fluids.${a.fluidId}`), f: fmt(a.fluidsFull.find((f) => f.id === a.fluidId)!.reading.buoyancy, 2) }) },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}

function Archimedes2D({ submerged, reading, color }: { submerged: number; reading: string; color: string }) {
  const surface = 180
  const h = 70
  const bottom = surface - h + submerged * h
  return (
    <svg viewBox="0 0 300 320" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={reading}>
      <rect x={60} y={120} width={180} height={180} rx={6} fill="none" stroke="currentColor" opacity={0.5} />
      <rect x={61} y={surface} width={178} height={119} fill={color} opacity={0.45} />
      <line x1={150} x2={150} y1={20} y2={bottom - h} stroke="currentColor" />
      <rect x={130} y={bottom - h} width={40} height={h} rx={4} fill="#9aa3b8" />
      <text x={20} y={40} fontSize={18} fill="currentColor">
        {reading}
      </text>
    </svg>
  )
}
