import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, Toggle, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sqrt, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { FIELD, grainD, GrainField, rmsStep2D } from '../../../engines/grade6/brownian'
import { fmt } from '../../../lib/format'
import { useAnimationFrame, useTicker } from '../../../lib/hooks'
import { applySharedSettings, bool, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { BrownianScene } from './BrownianScene'

const ID = 'brownian-motion'
const SPEEDS = [1, 2, 4]
/** Grain radii on offer, µm. */
const RADII = [0.5, 1, 2] as const
const GRAINS = 14

function useBrownian() {
  const [radius, setRadiusState] = useState<number>(1)
  const [temp, setTempState] = useState(20)
  const [paths, setPaths] = useState(true)
  const [molecules, setMolecules] = useState(false)
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState(1)
  const field = useRef<GrainField>(null as unknown as GrainField)
  if (!field.current) field.current = new GrainField(GRAINS, radius * 1e-6, temp)
  const log = useRef<{ t: number; msd: number; theory: number }[]>([{ t: 0, msd: 0, theory: 0 }])

  useAnimationFrame((dt) => {
    const f = field.current
    f.advance(dt * speed)
    const last = log.current[log.current.length - 1]
    if (f.time - last.t >= 0.5) log.current.push({ t: f.time, msd: f.meanSquare() * 1e12, theory: 4 * grainD(f.radius, f.tempC) * f.time * 1e12 })
    if (log.current.length > 400) log.current.splice(1, 1)
  }, running)
  useTicker(12, running)

  const restart = (r: number, T: number) => {
    const f = field.current
    f.radius = r * 1e-6
    f.tempC = T
    f.reset()
    log.current = [{ t: 0, msd: 0, theory: 0 }]
  }

  return {
    field: field.current,
    radius,
    setRadius: (r: number) => {
      setRadiusState(r)
      restart(r, temp)
    },
    temp,
    setTemp: (T: number) => {
      setTempState(Math.round(T))
      restart(radius, Math.round(T))
    },
    paths,
    setPaths,
    molecules,
    setMolecules,
    running,
    togglePlay: () => setRunning((x) => !x),
    reset: () => {
      restart(radius, temp)
      setRunning(true)
    },
    speed,
    setSpeed,
    time: field.current.time,
    D: grainD(radius * 1e-6, temp),
    msd: field.current.meanSquare(),
    series: [...log.current],
  }
}

export default function BrownianExperiment() {
  const { t } = useTranslation()
  const b = useBrownian()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const D = b.D * 1e12 // µm²/s
  const in10 = rmsStep2D(b.D, 10) * 1e6

  const measurements: Measurement[] = [
    { id: 'time', label: k('m.time'), value: fmt(b.time, 0), unit: 's', sub: k('m.timeSub') },
    { id: 'moved', label: k('m.moved'), value: fmt(Math.sqrt(b.msd) * 1e6, 1), unit: 'µm', tone: 'accent', sub: k('m.movedSub') },
    { id: 'in10', label: k('m.in10'), value: fmt(in10, 1), unit: 'µm', sub: k('m.in10Sub') },
    { id: 'D', label: k('m.D'), value: fmt(D, 2), unit: 'µm²/s', sub: k('m.DSub', { r: b.radius, T: b.temp }) },
    { id: 'field', label: k('m.field'), value: fmt(FIELD * 1e6, 0), unit: 'µm', sub: k('m.fieldSub') },
  ]

  const ttip = tooltipProps(c)
  const tempLine = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const T = 5 + i * 5
        return { T, ...Object.fromEntries(RADII.map((r) => [`r${r}`, rmsStep2D(grainD(r * 1e-6, T), 10) * 1e6])) }
      }),
    [],
  )
  const charts: ChartDef<any>[] = [
    {
      id: 'msd',
      title: k('chart.msd'),
      data: b.series,
      caption: k('chart.msdCaption'),
      render: (data: typeof b.series) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="t" type="number" domain={[0, 'dataMax']} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.time'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.msd'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `t = ${fmt(Number(v), 1)} s`} formatter={(v, n) => [`${fmt(Number(v), 1)} µm²`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="msd" name={k('chart.measured')} stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="theory" name={k('chart.theory')} stroke={c.accent2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-brownian', headers: ['time_s', 'mean_square_um2', 'theory_um2'], rows: b.series.map((r) => [r.t, r.msd, r.theory]) }),
    },
    {
      id: 'temp',
      title: k('chart.temp'),
      data: tempLine,
      caption: k('chart.tempCaption'),
      render: (data: typeof tempLine) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="T" type="number" domain={[5, 80]} label={{ value: k('axis.temp'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.in10'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${v} °C`} formatter={(v, n) => [`${fmt(Number(v), 1)} µm`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            {RADII.map((r, i) => (
              <Line key={r} dataKey={`r${r}`} name={k('chart.grain', { r })} stroke={[accent, c.accent2, c.text][i]} strokeWidth={r === b.radius ? 3 : 1.5} dot={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-brownian-temperature', headers: ['temperature_C', ...RADII.map((r) => `r${r}um_in10s_um`)], rows: tempLine.map((r) => [r.T, ...RADII.map((x) => (r as Record<string, number>)[`r${x}`])]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'distance',
      title: k('f.distTitle'),
      expression: (
        <>
          <V>s</V> = <Sqrt>4 · <V>D</V> · <V>t</V></Sqrt>
        </>
      ),
      substituted: (
        <>
          √(4 · {fmt(D, 2)} µm²/s · 10 s) = <b>{fmt(in10, 1)} µm</b>
        </>
      ),
      variables: [
        { symbol: <V>s</V>, name: k('f.s'), unit: 'µm', value: fmt(in10, 1) },
        { symbol: <V>D</V>, name: k('f.D'), unit: 'µm²/s', value: fmt(D, 2) },
        { symbol: <V>t</V>, name: k('f.t'), unit: 's', value: '10' },
      ],
      explanation: k('f.distExplain'),
    },
    {
      id: 'einstein',
      title: k('f.DTitle'),
      expression: (
        <>
          <V>D</V> = <Frac n={<><V>k</V> · <V>T</V></>} d={<>6π · <V>η</V> · <V>r</V></>} />
        </>
      ),
      substituted: (
        <>
          <b>{fmt(D, 2)} µm²/s</b>
        </>
      ),
      variables: [
        { symbol: <V>T</V>, name: k('f.T'), unit: 'K', value: fmt(b.temp + 273.15, 0) },
        { symbol: <V>r</V>, name: k('f.r'), unit: 'µm', value: String(b.radius) },
        { symbol: <V>η</V>, name: k('f.eta'), unit: '', value: k('f.etaValue'), effect: k('f.etaEffect') },
      ],
      explanation: k('f.DExplain'),
    },
  ]

  const radiusOptions = RADII.map((r) => ({ value: r as number, label: `${fmt(r, 1)} µm` }))
  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.radius')}</span>
        <Segmented label={k('p.radius')} value={b.radius} onChange={b.setRadius} options={radiusOptions} />
      </div>
      <ParamSlider label={k('p.temp')} value={b.temp} min={5} max={80} step={1} unit="°C" onChange={b.setTemp} accent={accent} hint={k('p.tempHint')} />
      <Toggle label={k('p.paths')} checked={b.paths} onChange={b.setPaths} description={k('p.pathsHint')} />
      <Toggle label={k('p.molecules')} checked={b.molecules} onChange={b.setMolecules} description={k('p.moleculesHint')} />
      <Hint>{k('hint', { s: fmt(in10, 1) })}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 2.6, 0.9], target: [0, 0, 0] }}
      scene={<BrownianScene field={b.field} radius={b.radius * 1e-6} showPaths={b.paths} showMolecules={b.molecules} label={k('label', { T: b.temp, w: fmt(FIELD * 1e6, 0) })} />}
      fallback2D={
        <svg viewBox="0 0 300 300" className="h-full max-h-[420px] w-full" role="img" aria-label={k('label', { T: b.temp, w: fmt(FIELD * 1e6, 0) })}>
          <circle cx={150} cy={150} r={140} fill="#e9f2dc" />
          {b.field.grains.map((g, i) => (
            <g key={i}>
              {b.paths && <polyline points={g.path.map(([x, y]) => `${10 + (x / FIELD) * 280},${10 + (y / FIELD) * 280}`).join(' ')} fill="none" stroke={i === 0 ? '#c0392b' : '#8a7a3a'} strokeOpacity={0.6} />}
              <circle cx={10 + (g.x / FIELD) * 280} cy={10 + (g.y / FIELD) * 280} r={4} fill={i === 0 ? '#c0392b' : '#c9a24a'} />
            </g>
          ))}
        </svg>
      }
      controls={{ running: b.running, onTogglePlay: b.togglePlay, onReset: b.reset, speed: b.speed, speeds: SPEEDS, onSpeed: b.setSpeed }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['convex-lens', 'beaker']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          radius: choice(b.radius, [...RADII] as number[], b.setRadius),
          temp: num(b.temp, 5, 80, b.setTemp),
          paths: bool(b.paths, b.setPaths),
        })
      }
      progressSettings={{ radius: b.radius, temp: b.temp, paths: b.paths }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.radius')} value={b.radius} onChange={b.setRadius} options={radiusOptions} size="lg" />
          <div className="min-w-[240px] flex-1">
            <ParamSlider large label={k('p.temp')} value={b.temp} min={5} max={80} step={1} unit="°C" onChange={b.setTemp} accent={accent} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[3]]}
      tutorParams={[
        { label: k('p.radius'), value: String(b.radius), unit: 'µm' },
        { label: k('p.temp'), value: String(b.temp), unit: '°C' },
        { label: k('m.in10'), value: fmt(in10, 1), unit: 'µm' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(b.series)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ running: b.running, togglePlay: b.togglePlay, reset: b.reset, increase: () => b.setTemp(Math.min(80, b.temp + 5)), decrease: () => b.setTemp(Math.max(5, b.temp - 5)) }}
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
              { id: 'measured', text: k('guide.measured', { T: b.temp, r: b.radius, s: fmt(in10, 1) }) },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}
