import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { ALPHA, BALL_D0, ballDiameter, passes, RING_D, ROOM, stepBall, stuckAbove, vibration, type BallPlace } from '../../../engines/grade6/ballRing'
import { fmt, fmtInt } from '../../../lib/format'
import { useAnimationFrame, useTicker } from '../../../lib/hooks'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { BallRingScene } from './BallRingScene'

const ID = 'molecular-motion'
const SPEEDS = [1, 2, 5, 10]
const PLACES: BallPlace[] = ['air', 'flame', 'water']

interface TryRecord {
  T: number
  passed: boolean
}

function useBallRing() {
  const [place, setPlaceState] = useState<BallPlace>('air')
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState(5)
  const [through, setThrough] = useState<'idle' | 'passes' | 'stuck'>('idle')
  const [tries, setTries] = useState<TryRecord[]>([])
  const T = useRef(ROOM)
  const time = useRef(0)
  const log = useRef<{ t: number; T: number }[]>([{ t: 0, T: ROOM }])

  useAnimationFrame((dt) => {
    const h = dt * speed
    T.current = stepBall(T.current, place, h)
    time.current += h
    const last = log.current[log.current.length - 1]
    if (time.current - last.t >= 1) log.current.push({ t: time.current, T: T.current })
    if (log.current.length > 1200) log.current.splice(0, 600)
  }, running)
  useTicker(10, running)

  return {
    place,
    setPlace: (p: BallPlace) => {
      setPlaceState(p)
      setThrough('idle')
    },
    running,
    togglePlay: () => setRunning((r) => !r),
    reset: () => {
      T.current = ROOM
      time.current = 0
      log.current = [{ t: 0, T: ROOM }]
      setPlaceState('air')
      setThrough('idle')
      setRunning(true)
    },
    speed,
    setSpeed,
    /** For loading saved settings: start from this temperature. */
    setTemp: (v: number) => {
      T.current = v
    },
    T: T.current,
    through,
    tryRing: () => {
      setPlaceState('air')
      const ok = passes(T.current)
      setThrough(ok ? 'passes' : 'stuck')
      setTries((r) => [...r, { T: Math.round(T.current), passed: ok }].slice(-12))
    },
    tries,
    series: [...log.current],
  }
}

export default function MolecularMotionExperiment() {
  const { t } = useTranslation()
  const b = useBallRing()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const D = ballDiameter(b.T)
  const fits = passes(b.T)
  const limit = stuckAbove()

  const measurements: Measurement[] = [
    { id: 'temp', label: k('m.temp'), value: fmtInt(b.T), unit: '°C', tone: 'accent', sub: k(`places.${b.place}`) },
    { id: 'ball', label: k('m.ball'), value: fmt(D, 3), unit: 'mm', sub: k('m.ballSub', { d0: fmt(BALL_D0, 2) }) },
    { id: 'ring', label: k('m.ring'), value: fmt(RING_D, 3), unit: 'mm', sub: k('m.ringSub') },
    { id: 'gap', label: k('m.gap'), value: fmt((RING_D - D) * 1000, 0), unit: 'µm', tone: fits ? 'default' : 'warn', sub: fits ? k('m.fits') : k('m.tooBig') },
    { id: 'vib', label: k('m.vib'), value: fmt(vibration(b.T), 2), unit: '×', sub: k('m.vibSub') },
  ]

  const ttip = tooltipProps(c)
  const dLine = Array.from({ length: 21 }, (_, i) => {
    const T = i * 25
    return { T, ball: ballDiameter(T), ring: RING_D }
  })
  const charts: ChartDef<any>[] = [
    {
      id: 'temp',
      title: k('chart.temp'),
      data: b.series,
      caption: k('chart.tempCaption'),
      render: (data: typeof b.series) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.time'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.temp'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `t = ${fmt(Number(v), 0)} s`} formatter={(v) => [`${fmt(Number(v), 0)} °C`, k('axis.temp')]} />
            <ReferenceLine y={limit} stroke={c.accent2} strokeDasharray="5 4" label={{ value: k('chart.limit'), fill: c.text, fontSize: 11, position: 'insideTopRight' }} />
            <Line dataKey="T" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-ball-temperature', headers: ['time_s', 'temperature_C'], rows: b.series.map((r) => [r.t, r.T]) }),
    },
    {
      id: 'size',
      title: k('chart.size'),
      data: dLine,
      caption: k('chart.sizeCaption'),
      render: (data: typeof dLine) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 12 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="T" type="number" domain={[0, 500]} label={{ value: k('axis.temp'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={60} domain={['auto', 'auto']} tickFormatter={(v) => fmt(v, 2)} label={{ value: k('axis.diameter'), angle: -90, position: 'insideLeft', offset: 4, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${v} °C`} formatter={(v, n) => [`${fmt(Number(v), 3)} mm`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="ball" name={k('chart.ball')} stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="ring" name={k('chart.ring')} stroke={c.accent2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-ball-size', headers: ['temperature_C', 'ball_mm', 'ring_mm'], rows: dLine.map((r) => [r.T, r.ball, r.ring]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'expand',
      title: k('f.title'),
      expression: (
        <>
          <V>D</V> = <V>D</V>
          <Sub>0</Sub> · (1 + <V>α</V> · Δ<V>t</V>)
        </>
      ),
      substituted: (
        <>
          {fmt(BALL_D0, 2)} mm · (1 + 0,000012 · {fmtInt(b.T - ROOM)}) = <b>{fmt(D, 3)} mm</b>
        </>
      ),
      variables: [
        { symbol: <V>D</V>, name: k('f.D'), unit: 'mm', value: fmt(D, 3) },
        { symbol: <><V>D</V><Sub>0</Sub></>, name: k('f.D0'), unit: 'mm', value: fmt(BALL_D0, 2) },
        { symbol: <V>α</V>, name: k('f.alpha'), unit: '1/°C', value: String(ALPHA) },
        { symbol: <>Δ<V>t</V></>, name: k('f.dt'), unit: '°C', value: fmtInt(b.T - ROOM) },
      ],
      explanation: k('f.explain', { limit: fmtInt(limit) }),
    },
  ]

  const placeOptions = PLACES.map((p) => ({ value: p, label: k(`places.${p}`) }))
  const hint = b.through === 'passes' ? k('hintPassed', { T: fmtInt(b.T) }) : b.through === 'stuck' ? k('hintStuck', { T: fmtInt(b.T) }) : b.place === 'flame' ? k('hintFlame') : b.place === 'water' ? k('hintWater') : k('hintAir')

  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.place')}</span>
        <Segmented label={k('p.place')} value={b.place} onChange={(v: BallPlace) => b.setPlace(v)} options={placeOptions} />
      </div>
      <Button variant="primary" size="sm" className="self-start" onClick={b.tryRing}>
        {k('p.try')}
      </Button>
      {b.tries.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 text-xs">
          {b.tries.map((x, i) => (
            <li key={i} className={x.passed ? 'rounded-lg bg-chemistry-soft px-2 py-1 text-chemistry-ink' : 'rounded-lg bg-warn-soft px-2 py-1 text-warn'}>
              {x.T} °C: {x.passed ? k('p.yes') : k('p.no')}
            </li>
          ))}
        </ul>
      )}
      <Hint tone={b.through === 'stuck' ? 'warn' : b.through === 'passes' ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0.3, 1.6, 3.2], target: [0.1, 0.9, 0] }}
      scene={<BallRingScene T={b.T} place={b.place} through={b.through} label={`${fmtInt(b.T)} °C · ${fmt(D, 3)} mm`} zoomLabel={k('zoom')} />}
      fallback2D={
        <svg viewBox="0 0 300 260" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={`${fmtInt(b.T)} °C`}>
          <ellipse cx={150} cy={150} rx={62} ry={12} fill="none" stroke="#c9a24a" strokeWidth={6} />
          <circle cx={150} cy={b.through === 'passes' ? 200 : 110} r={60 * (D / RING_D)} fill={b.T > 420 ? '#a8382a' : '#8a93a8'} />
          <text x={10} y={30} fontSize={18} fill="currentColor">
            {fmtInt(b.T)} °C
          </text>
        </svg>
      }
      controls={{ running: b.running, onTogglePlay: b.togglePlay, onReset: b.reset, speed: b.speed, speeds: SPEEDS, onSpeed: b.setSpeed }}
    />
  )

  const passedHot = b.tries.filter((x) => !x.passed).length
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['thermometer']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          place: choice(b.place, PLACES, b.setPlace),
          temp: num(Math.round(b.T), ROOM, 500, b.setTemp),
        })
      }
      progressSettings={{ place: b.place, temp: Math.round(b.T) }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.place')} value={b.place} onChange={(v: BallPlace) => b.setPlace(v)} options={placeOptions} size="lg" />
          <Button variant="primary" onClick={b.tryRing}>
            {k('p.try')}
          </Button>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[3]]}
      tutorParams={[
        { label: k('m.temp'), value: fmtInt(b.T), unit: '°C' },
        { label: k('m.ball'), value: fmt(D, 3), unit: 'mm' },
        { label: k('m.ring'), value: fmt(RING_D, 3), unit: 'mm' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(b.series)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ running: b.running, togglePlay: b.togglePlay, reset: b.reset, increase: () => b.setPlace('flame'), decrease: () => b.setPlace('water') }}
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
              { id: 'measured', text: b.tries.length ? k('guide.measured', { count: b.tries.length, stuck: passedHot, limit: fmtInt(limit) }) : k('guide.measuredNone') },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}
