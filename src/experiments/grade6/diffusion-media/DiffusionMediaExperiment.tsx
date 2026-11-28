import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Sqrt, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { humanTime, MEDIA, mediumD, spreadDistance, TIME_LAPSE, timeToReach, type Medium, type TimeLapse } from '../../../engines/grade6/diffusionMedia'
import { fmt } from '../../../lib/format'
import { useAnimationFrame, useTicker } from '../../../lib/hooks'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { DiffusionMediaScene, SCALE } from './DiffusionMediaScene'

const ID = 'diffusion-media'
const LAPSES = Object.keys(TIME_LAPSE) as TimeLapse[]
const SPEEDS = [1]

function useDiffusionMedia() {
  const [temp, setTempState] = useState(20)
  const [lapse, setLapse] = useState<TimeLapse>('minute')
  const [running, setRunning] = useState(true)
  const time = useRef(0)

  useAnimationFrame((dt) => {
    time.current += dt * TIME_LAPSE[lapse]
  }, running)
  useTicker(15, running)

  return {
    temp,
    setTemp: (v: number) => {
      setTempState(Math.round(v))
      time.current = 0
    },
    lapse,
    setLapse,
    running,
    togglePlay: () => setRunning((r) => !r),
    reset: () => {
      time.current = 0
      setRunning(true)
    },
    time: time.current,
  }
}

export default function DiffusionMediaExperiment() {
  const { t } = useTranslation()
  const d = useDiffusionMedia()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const ht = (s: number) => {
    const h = humanTime(s)
    return `${fmt(h.value, h.value < 10 ? 1 : 0)} ${k(`units.${h.unit}`)}`
  }
  const D: Record<Medium, number> = { gas: mediumD('gas', d.temp), liquid: mediumD('liquid', d.temp), solid: mediumD('solid', d.temp) }
  const x: Record<Medium, number> = { gas: spreadDistance(D.gas, d.time), liquid: spreadDistance(D.liquid, d.time), solid: spreadDistance(D.solid, d.time) }
  const reach = { gas: Math.min(1, x.gas / SCALE.gas), liquid: Math.min(1, x.liquid / SCALE.liquid), solid: Math.min(1, x.solid / SCALE.solid) }
  const dist = (m: number) => (m >= 0.01 ? `${fmt(m * 100, 1)} cm` : m >= 1e-4 ? `${fmt(m * 1000, 2)} mm` : `${fmt(m * 1e6, 1)} µm`)

  const measurements: Measurement[] = [
    { id: 'time', label: k('m.time'), value: ht(d.time), tone: 'accent', sub: k(`lapses.${d.lapse}`) },
    { id: 'gas', label: k('m.gas'), value: reach.gas >= 1 ? '≥ 1 m' : dist(x.gas), sub: reach.gas >= 1 ? k('m.full') : k('m.gasSub') },
    { id: 'liquid', label: k('m.liquid'), value: dist(x.liquid), sub: reach.liquid >= 1 ? k('m.full') : k('m.liquidSub') },
    { id: 'solid', label: k('m.solid'), value: dist(x.solid), sub: reach.solid >= 1 ? k('m.full') : k('m.solidSub') },
    { id: 'temp', label: k('m.temp'), value: String(d.temp), unit: '°C', sub: k('m.tempSub') },
  ]

  const ttip = tooltipProps(c)
  const colors: Record<Medium, string> = { gas: accent, liquid: c.accent2, solid: c.text }
  const reachData = MEDIA.map((m) => ({ id: m, name: k(`media.${m}`), t: timeToReach(D[m], 0.01) }))
  const growth = Array.from({ length: 41 }, (_, i) => {
    const tt = 10 ** (i / 4) // 1 s … 10¹⁰ s
    return { t: tt, gas: spreadDistance(D.gas, tt) * 1000, liquid: spreadDistance(D.liquid, tt) * 1000, solid: spreadDistance(D.solid, tt) * 1000 }
  })
  const charts: ChartDef<any>[] = [
    {
      id: 'reach',
      title: k('chart.reach'),
      data: reachData,
      caption: k('chart.reachCaption'),
      render: (data: typeof reachData) => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 12 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="name" {...axisProps(c)} />
            <YAxis width={60} scale="log" domain={[1, 'auto']} allowDataOverflow tickFormatter={(v) => humanTime(Number(v)).unit === 's' ? `${fmt(Number(v), 0)} s` : ht(Number(v))} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v) => [ht(Number(v)), k('chart.reachShort')]} />
            <Bar dataKey="t" isAnimationActive={false}>
              {data.map((r) => (
                <Cell key={r.id} fill={colors[r.id as Medium]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-diffusion-1cm', headers: ['medium', 'seconds_to_1cm'], rows: reachData.map((r) => [r.id, r.t]) }),
    },
    {
      id: 'growth',
      title: k('chart.growth'),
      data: growth,
      caption: k('chart.growthCaption'),
      render: (data: typeof growth) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 12 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="t" type="number" scale="log" domain={[1, 1e10]} tickFormatter={(v) => ht(Number(v))} label={{ value: k('axis.time'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={60} scale="log" domain={[1e-3, 1e4]} allowDataOverflow tickFormatter={(v) => dist(Number(v) / 1000)} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => ht(Number(v))} formatter={(v, n) => [dist(Number(v) / 1000), n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            {MEDIA.map((m) => (
              <Line key={m} dataKey={m} name={k(`media.${m}`)} stroke={colors[m]} strokeWidth={2} dot={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-diffusion-growth', headers: ['time_s', 'gas_mm', 'liquid_mm', 'solid_mm'], rows: growth.map((r) => [r.t, r.gas, r.liquid, r.solid]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'spread',
      title: k('f.title'),
      expression: (
        <>
          <V>x</V> ≈ <Sqrt>2 · <V>D</V> · <V>t</V></Sqrt>
        </>
      ),
      substituted: (
        <>
          {k('media.liquid')}: √(2 · {D.liquid.toExponential(1)} m²/s · {fmt(d.time, 0)} s) = <b>{dist(x.liquid)}</b>
        </>
      ),
      variables: [
        { symbol: <V>x</V>, name: k('f.x'), unit: '', value: dist(x.liquid) },
        { symbol: <V>D</V>, name: k('f.D'), unit: 'm²/s', value: `${D.gas.toExponential(0)} · ${D.liquid.toExponential(0)} · ${D.solid.toExponential(0)}`, effect: k('f.DEffect') },
        { symbol: <V>t</V>, name: k('f.t'), unit: 's', value: fmt(d.time, 0) },
      ],
      explanation: k('f.explain'),
    },
  ]

  const lapseOptions = LAPSES.map((l) => ({ value: l, label: k(`lapses.${l}`) }))
  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.lapse')}</span>
        <Segmented label={k('p.lapse')} value={d.lapse} onChange={(v: TimeLapse) => d.setLapse(v)} options={lapseOptions} />
        <span className="text-xs text-muted">{k('p.lapseHint')}</span>
      </div>
      <ParamSlider label={k('p.temp')} value={d.temp} min={0} max={60} step={1} unit="°C" onChange={d.setTemp} accent={accent} hint={k('p.tempHint')} />
      <Hint tone={reach.gas >= 1 ? 'ok' : 'info'}>{reach.gas >= 1 ? k('hintDone', { liquid: dist(x.liquid), solid: dist(x.solid) }) : k('hint')}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 1.4, 3.1], target: [0, 0.4, 0] }}
      scene={
        <DiffusionMediaScene
          reach={reach}
          labels={{ gas: `${k('media.gas')}: ${reach.gas >= 1 ? k('m.full') : dist(x.gas)}`, liquid: `${k('media.liquid')}: ${reach.liquid >= 1 ? k('m.full') : dist(x.liquid)}`, solid: `${k('media.solid')}: ${reach.solid >= 1 ? k('m.full') : dist(x.solid)}` }}
        />
      }
      fallback2D={
        <svg viewBox="0 0 330 200" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={ht(d.time)}>
          {MEDIA.map((m, i) => (
            <g key={m} transform={`translate(${10 + i * 110},20)`}>
              <rect width={100} height={150} fill="none" stroke="currentColor" strokeOpacity={0.4} />
              <rect y={150 - reach[m] * 150} width={100} height={reach[m] * 150} fill={['#c86bd6', '#8e2a8f', '#b49a4a'][i]} fillOpacity={0.5} />
              <text x={4} y={170} fontSize={11} fill="currentColor">
                {k(`media.${m}`)}
              </text>
            </g>
          ))}
        </svg>
      }
      controls={{ running: d.running, onTogglePlay: d.togglePlay, onReset: d.reset, speed: 1, speeds: SPEEDS, onSpeed: () => {} }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['beaker', 'thermometer']} />}
      applySettings={(s) => applySharedSettings(s, { temp: num(d.temp, 0, 60, d.setTemp), lapse: choice(d.lapse, LAPSES, d.setLapse) })}
      progressSettings={{ temp: d.temp, lapse: d.lapse }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.lapse')} value={d.lapse} onChange={(v: TimeLapse) => d.setLapse(v)} options={lapseOptions} size="lg" />
          <div className="min-w-[220px] flex-1">
            <ParamSlider large label={k('p.temp')} value={d.temp} min={0} max={60} step={1} unit="°C" onChange={d.setTemp} accent={accent} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={measurements.slice(0, 4)}
      tutorParams={[
        { label: k('m.time'), value: ht(d.time), unit: '' },
        { label: k('m.temp'), value: String(d.temp), unit: '°C' },
        { label: k('m.gas'), value: dist(x.gas), unit: '' },
        { label: k('m.liquid'), value: dist(x.liquid), unit: '' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(reachData)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ running: d.running, togglePlay: d.togglePlay, reset: d.reset, increase: () => d.setTemp(Math.min(60, d.temp + 5)), decrease: () => d.setTemp(Math.max(0, d.temp - 5)) }}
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
              { id: 'measured', text: k('guide.measured', { gas: ht(reachData[0].t), liquid: ht(reachData[1].t), solid: ht(reachData[2].t) }) },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}
