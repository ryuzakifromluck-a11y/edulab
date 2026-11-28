import { ClipboardCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sup, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { dropVolume, MONOLAYER, moleculeSize, oilVolume, readDiameter, spreadingDiameter, tooBig, type DropSetup } from '../../../engines/grade6/moleculeSize'
import { fmt } from '../../../lib/format'
import { useAnimationFrame, useTicker } from '../../../lib/hooks'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { MoleculeSizeScene } from './MoleculeSizeScene'

const ID = 'molecule-size'
const SPEEDS = [0.5, 1, 2]
const DILUTIONS = [200, 500, 1000] as const
/** Seconds the drop takes to fall to the water. */
const FALL = 0.4

interface SizeRecord {
  dilution: number
  drops: number
  diameter: number
  d: number
}

function useMoleculeSize() {
  const [dropsPerCm3, setDropsPerCm3State] = useState(50)
  const [dilution, setDilutionState] = useState<number>(500)
  const [drops, setDropsState] = useState(1)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<SizeRecord[]>([])
  const time = useRef(-1)
  const log = useRef<{ t: number; D: number }[]>([])
  const setup: DropSetup = { dropsPerCm3, dilution, drops }

  useAnimationFrame((dt) => {
    time.current += dt * speed
    const t = time.current - FALL
    if (t > 0) log.current.push({ t, D: spreadingDiameter(setup, t) * 100 })
    if (t > 8) setRunning(false)
  }, running)
  useTicker(20, running)

  const restart = () => {
    time.current = -1
    log.current = []
    setRunning(false)
  }
  const t = time.current
  const spreadT = t < 0 ? 0 : Math.max(0, t - FALL)
  const D = t < 0 ? 0 : spreadingDiameter(setup, spreadT)
  const settled = spreadT > 5
  const measured = settled ? readDiameter(D) : null
  const oil = oilVolume(setup)
  const d = measured !== null && !tooBig(setup) ? moleculeSize(oil, measured) : null

  return {
    dropsPerCm3,
    setDropsPerCm3: (v: number) => (setDropsPerCm3State(Math.round(v)), restart()),
    dilution,
    setDilution: (v: number) => (setDilutionState(v), restart()),
    drops,
    setDrops: (v: number) => (setDropsState(Math.round(v)), restart()),
    running,
    togglePlay: () => {
      if (running) return setRunning(false)
      if (time.current < 0 || settled) {
        time.current = 0
        log.current = []
      }
      setRunning(true)
    },
    reset: restart,
    speed,
    setSpeed,
    started: t >= 0,
    dropY: t >= 0 && t < FALL ? 0.75 - (0.6 * t) / FALL : null,
    diameter: D,
    settled,
    measured,
    oil,
    dropV: dropVolume(dropsPerCm3),
    tooBig: tooBig(setup),
    d,
    series: log.current.filter((_, i, a) => i % Math.max(1, Math.ceil(a.length / 300)) === 0),
    records,
    record: () => {
      if (d === null || measured === null) return
      setRecords((r) => [...r.filter((x) => x.dilution !== dilution || x.drops !== drops), { dilution, drops, diameter: measured, d }])
    },
  }
}

export default function MoleculeSizeExperiment() {
  const { t } = useTranslation()
  const m = useMoleculeSize()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const nm = m.d !== null ? m.d * 1e9 : null

  const measurements: Measurement[] = [
    { id: 'drop', label: k('m.drop'), value: fmt(m.dropV * 1e6 * 1000, 0), unit: 'mm³', sub: k('m.dropSub', { n: m.dropsPerCm3 }) },
    { id: 'oil', label: k('m.oil'), value: fmt(m.oil * 1e9, 3), unit: 'mm³', sub: k('m.oilSub', { n: m.dilution }) },
    {
      id: 'diameter',
      label: k('m.diameter'),
      value: m.started ? fmt((m.measured ?? m.diameter) * 100, 1) : '—',
      unit: m.started ? 'cm' : undefined,
      tone: m.tooBig ? 'warn' : 'default',
      sub: m.tooBig ? k('m.tooBig') : m.settled ? k('m.diameterSub') : m.started ? k('m.spreading') : k('m.notYet'),
    },
    { id: 'area', label: k('m.area'), value: m.measured !== null ? fmt((Math.PI * m.measured ** 2 * 1e4) / 4, 0) : '—', unit: m.measured !== null ? 'cm²' : undefined, sub: 'S = π·D²/4' },
    {
      id: 'size',
      label: k('m.size'),
      value: nm !== null ? fmt(nm, 2) : '—',
      unit: nm !== null ? 'nm' : undefined,
      tone: nm !== null ? 'accent' : 'default',
      sub: nm !== null ? k('m.sizeSub', { millionths: fmt(nm, 1) }) : k('m.sizeWait'),
    },
  ]

  const ttip = tooltipProps(c)
  const recordData = m.records.map((r, i) => ({ name: `${i + 1}: 1:${r.dilution}, ${r.drops}`, d: r.d * 1e9 }))
  const charts: ChartDef<any>[] = [
    {
      id: 'spread',
      title: k('chart.spread'),
      data: m.series,
      caption: k('chart.spreadCaption'),
      render: (data: typeof m.series) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="t" type="number" domain={[0, 'dataMax']} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.time'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.diameter'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `t = ${fmt(Number(v), 2)} s`} formatter={(v) => [`${fmt(Number(v), 1)} cm`, k('axis.diameter')]} />
            <Line dataKey="D" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-oil-patch', headers: ['time_s', 'diameter_cm'], rows: m.series.map((r) => [r.t, r.D]) }),
    },
    {
      id: 'records',
      title: k('chart.records'),
      data: recordData,
      caption: k('chart.recordsCaption'),
      render: (data: typeof recordData) =>
        data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
              <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" {...axisProps(c)} />
              <YAxis width={52} domain={[0, 2]} label={{ value: k('axis.size'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
              <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 2)} nm`, k('axis.size')]} />
              <ReferenceLine y={MONOLAYER * 1e9} stroke={c.accent2} strokeDasharray="5 4" />
              <Bar dataKey="d" fill={accent} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{k('chart.recordsEmpty')}</p>
        ),
      csv: () => ({ filename: 'edulab-molecule-size', headers: ['dilution', 'drops', 'diameter_m', 'size_m'], rows: m.records.map((r) => [r.dilution, r.drops, r.diameter, r.d]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'size',
      title: k('f.sizeTitle'),
      expression: (
        <>
          <V>d</V> = <Frac n={<V>V</V>} d={<V>S</V>} />
        </>
      ),
      substituted:
        m.d !== null ? (
          <>
            {fmt(m.oil * 1e9, 3)} mm³ / {fmt((Math.PI * m.measured! ** 2 * 1e6) / 4, 0)} mm² = <b>{fmt(m.d * 1e9, 2)} nm</b>
          </>
        ) : (
          <>{k('f.wait')}</>
        ),
      variables: [
        { symbol: <V>d</V>, name: k('f.d'), unit: 'nm', value: nm !== null ? fmt(nm, 2) : '—' },
        { symbol: <V>V</V>, name: k('f.V'), unit: 'mm³', value: fmt(m.oil * 1e9, 3) },
        { symbol: <V>S</V>, name: k('f.S'), unit: 'mm²', value: m.measured !== null ? fmt((Math.PI * m.measured ** 2 * 1e6) / 4, 0) : '—' },
      ],
      explanation: k('f.sizeExplain'),
    },
    {
      id: 'area',
      title: k('f.areaTitle'),
      expression: (
        <>
          <V>S</V> = <Frac n={<>π · <V>D</V><Sup>2</Sup></>} d="4" />
        </>
      ),
      substituted: m.measured !== null ? <>π · {fmt(m.measured * 100, 1)}² / 4 = <b>{fmt((Math.PI * m.measured ** 2 * 1e4) / 4, 0)} cm²</b></> : <>{k('f.wait')}</>,
      variables: [
        { symbol: <V>S</V>, name: k('f.S'), unit: 'cm²', value: m.measured !== null ? fmt((Math.PI * m.measured ** 2 * 1e4) / 4, 0) : '—' },
        { symbol: <V>D</V>, name: k('f.D'), unit: 'cm', value: m.measured !== null ? fmt(m.measured * 100, 1) : '—' },
      ],
      explanation: k('f.areaExplain'),
    },
  ]

  const dilutionOptions = DILUTIONS.map((x) => ({ value: x, label: `1 : ${x}` }))
  const hint = !m.started ? k('hintStart') : m.tooBig ? k('hintTooBig') : m.settled ? k('hintDone', { D: fmt((m.measured ?? 0) * 100, 1), d: fmt(nm ?? 0, 2) }) : k('hintSpreading')

  const controls = (
    <>
      <ParamSlider label={k('p.count')} value={m.dropsPerCm3} min={30} max={80} step={1} onChange={m.setDropsPerCm3} accent={accent} hint={k('p.countHint')} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.dilution')}</span>
        <Segmented label={k('p.dilution')} value={m.dilution} onChange={m.setDilution} options={dilutionOptions} />
        <span className="text-xs text-muted">{k('p.dilutionHint')}</span>
      </div>
      <ParamSlider label={k('p.drops')} value={m.drops} min={1} max={3} step={1} onChange={m.setDrops} accent={accent} hint={k('p.dropsHint')} />
      <Button variant="primary" size="sm" className="self-start" onClick={m.record} disabled={m.d === null}>
        <ClipboardCheck className="h-4 w-4" aria-hidden />
        {k('p.record')}
      </Button>
      <Hint tone={m.tooBig ? 'warn' : m.d !== null ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 2.1, 1.9], target: [0, 0.15, 0] }}
      scene={<MoleculeSizeScene diameter={m.diameter} dropY={m.dropY} label={m.started ? `D = ${fmt((m.measured ?? m.diameter) * 100, 1)} cm` : k('m.notYet')} />}
      fallback2D={
        <svg viewBox="0 0 300 300" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={`${fmt(m.diameter * 100, 1)} cm`}>
          <rect x={20} y={20} width={260} height={260} fill="#e8e0c8" stroke="currentColor" strokeOpacity={0.4} />
          <circle cx={150} cy={150} r={(m.diameter / 0.4) * 130} fill="#3f86c9" />
          <text x={30} y={45} fontSize={16} fill="#222">
            D = {fmt(m.diameter * 100, 1)} cm
          </text>
        </svg>
      }
      controls={{ running: m.running, onTogglePlay: m.togglePlay, onReset: m.reset, speed: m.speed, speeds: SPEEDS, onSpeed: m.setSpeed }}
    />
  )

  const last = m.records[m.records.length - 1]
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['measuring-cylinder', 'beaker']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          count: num(m.dropsPerCm3, 30, 80, m.setDropsPerCm3),
          dilution: choice(m.dilution, [...DILUTIONS], m.setDilution),
          drops: num(m.drops, 1, 3, m.setDrops),
        })
      }
      progressSettings={{ count: m.dropsPerCm3, dilution: m.dilution, drops: m.drops }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.dilution')} value={m.dilution} onChange={m.setDilution} options={dilutionOptions} size="lg" />
          <div className="min-w-[220px] flex-1">
            <ParamSlider large label={k('p.drops')} value={m.drops} min={1} max={3} step={1} onChange={m.setDrops} accent={accent} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[1], measurements[2], measurements[3], measurements[4]]}
      tutorParams={[
        { label: k('p.count'), value: String(m.dropsPerCm3), unit: '' },
        { label: k('p.dilution'), value: `1:${m.dilution}`, unit: '' },
        { label: k('m.diameter'), value: m.measured !== null ? fmt(m.measured * 100, 1) : '—', unit: 'cm' },
        { label: k('m.size'), value: nm !== null ? fmt(nm, 2) : '—', unit: 'nm' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(m.series)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ running: m.running, togglePlay: m.togglePlay, reset: m.reset, increase: () => m.setDrops(Math.min(3, m.drops + 1)), decrease: () => m.setDrops(Math.max(1, m.drops - 1)) }}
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
              { id: 'measured', text: last ? k('guide.measured', { count: m.records.length, d: fmt(last.d * 1e9, 2) }) : k('guide.measuredNone') },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}
