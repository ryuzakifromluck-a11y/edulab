import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { BULK, extraPressure, FILLINGS, P_ATM, spacing, squeezedVolume, squeezePercent, SYRINGE_V0, waterState, type Filling, type State } from '../../../engines/grade6/statesOfMatter'
import { fmt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { StatesScene, type Vessel } from './StatesScene'

const ID = 'states-of-matter'
type Part = 'water' | 'squeeze'
const PARTS: Part[] = ['water', 'squeeze']
const VESSELS: Vessel[] = ['tall', 'wide']
const STATES: State[] = ['solid', 'liquid', 'gas']

export default function StatesExperiment() {
  const { t } = useTranslation()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const [part, setPart] = useState<Part>('water')
  const [temp, setTempState] = useState(20)
  const [vessel, setVessel] = useState<Vessel>('tall')
  const [filling, setFilling] = useState<Filling>('air')
  const [force, setForceState] = useState(0)
  const [running, setRunning] = useState(true)
  const setTemp = (v: number) => setTempState(Math.round(v))
  const setForce = (v: number) => setForceState(Math.round(v))

  const state = waterState(temp)
  const volume = squeezedVolume(filling, force)
  const pct = squeezePercent(filling, force)
  const yesNo = (b: boolean) => (b ? k('yes') : k('no'))

  const measurements: Measurement[] =
    part === 'water'
      ? [
          { id: 'temp', label: k('m.temp'), value: String(temp), unit: '°C', sub: k('m.tempSub') },
          { id: 'state', label: k('m.state'), value: k(`states.${state}`), tone: 'accent', sub: k(`names.${state}`) },
          { id: 'shape', label: k('m.shape'), value: yesNo(state === 'solid'), sub: k('m.shapeSub') },
          { id: 'volume', label: k('m.volume'), value: yesNo(state !== 'gas'), sub: k('m.volumeSub') },
          { id: 'spacing', label: k('m.spacing'), value: `≈ ${fmt(spacing[state], 0)}`, unit: '×', sub: k('m.spacingSub') },
        ]
      : [
          { id: 'force', label: k('m.force'), value: String(force), unit: 'N', sub: k('m.forceSub') },
          { id: 'pressure', label: k('m.pressure'), value: fmt(extraPressure(force) / 1000, 0), unit: 'kPa', sub: k('m.pressureSub') },
          { id: 'vol', label: k('m.vol'), value: fmt(volume, filling === 'air' ? 1 : 4), unit: 'cm³', tone: 'accent', sub: k('m.volSub', { v0: SYRINGE_V0 }) },
          { id: 'pct', label: k('m.pct'), value: fmt(pct, pct < 0.1 ? 3 : 1), unit: '%', sub: k(`fillings.${filling}`) },
        ]

  const ttip = tooltipProps(c)
  const forceLine = Array.from({ length: 21 }, (_, i) => {
    const F = i * 5
    return { F, air: squeezedVolume('air', F), water: squeezedVolume('water', F), solid: squeezedVolume('solid', F) }
  })
  const spacingData = STATES.map((s) => ({ id: s, name: k(`states.${s}`), spacing: spacing[s] }))
  const fillColor: Record<Filling, string> = { air: accent, water: c.accent2, solid: c.text }
  const squeezeChart: ChartDef<any> = {
    id: 'squeeze',
    title: k('chart.squeeze'),
    data: forceLine,
    caption: k('chart.squeezeCaption'),
    render: (data: typeof forceLine) => (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="F" type="number" domain={[0, 100]} label={{ value: k('axis.force'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
          <YAxis width={52} domain={[0, 22]} label={{ value: k('axis.volume'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
          <Tooltip {...ttip} labelFormatter={(v) => `${v} N`} formatter={(v, n) => [`${fmt(Number(v), 2)} cm³`, n]} />
          <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
          {FILLINGS.map((f) => (
            <Line key={f} dataKey={f} name={k(`fillings.${f}`)} stroke={fillColor[f]} strokeWidth={f === filling ? 3 : 1.5} dot={false} isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    ),
    csv: () => ({ filename: 'edulab-squeeze', headers: ['force_N', 'air_cm3', 'water_cm3', 'solid_cm3'], rows: forceLine.map((r) => [r.F, r.air, r.water, r.solid]) }),
  }
  const spacingChart: ChartDef<any> = {
    id: 'spacing',
    title: k('chart.spacing'),
    data: spacingData,
    caption: k('chart.spacingCaption'),
    render: (data: typeof spacingData) => (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="name" {...axisProps(c)} />
          <YAxis width={52} label={{ value: k('axis.spacing'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
          <Tooltip {...ttip} formatter={(v) => [`≈ ${v} ×`, k('axis.spacing')]} />
          <Bar dataKey="spacing" isAnimationActive={false}>
            {data.map((r) => (
              <Cell key={r.id} fill={r.id === state ? c.accent2 : accent} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    ),
    csv: () => ({ filename: 'edulab-particle-spacing', headers: ['state', 'spacing_in_molecule_sizes'], rows: spacingData.map((r) => [r.id, r.spacing]) }),
  }
  const charts = part === 'water' ? [spacingChart, squeezeChart] : [squeezeChart, spacingChart]

  const formulas: Formula[] = [
    {
      id: 'boyle',
      title: k('f.boyleTitle'),
      expression: (
        <>
          <V>V</V> = <V>V</V>
          <Sub>0</Sub> · <Frac n={<V>p</V>} d={<><V>p</V> + Δ<V>p</V></>} />
        </>
      ),
      substituted: (
        <>
          20 cm³ · {fmt(P_ATM / 1000, 0)} / ({fmt(P_ATM / 1000, 0)} + {fmt(extraPressure(force) / 1000, 0)}) = <b>{fmt(squeezedVolume('air', force), 1)} cm³</b>
        </>
      ),
      variables: [
        { symbol: <><V>V</V><Sub>0</Sub></>, name: k('f.V0'), unit: 'cm³', value: String(SYRINGE_V0) },
        { symbol: <V>p</V>, name: k('f.p'), unit: 'kPa', value: fmt(P_ATM / 1000, 0) },
        { symbol: <>Δ<V>p</V></>, name: k('f.dp'), unit: 'kPa', value: fmt(extraPressure(force) / 1000, 0) },
      ],
      explanation: k('f.boyleExplain'),
    },
    {
      id: 'liquid',
      title: k('f.liquidTitle'),
      expression: (
        <>
          Δ<V>V</V> = <V>V</V>
          <Sub>0</Sub> · <Frac n={<>Δ<V>p</V></>} d={<V>K</V>} />
        </>
      ),
      substituted: (
        <>
          20 cm³ · {fmt(extraPressure(force) / 1e6, 2)} MPa / 2200 MPa = <b>{fmt(SYRINGE_V0 - squeezedVolume('water', force), 4)} cm³</b>
        </>
      ),
      variables: [
        { symbol: <V>K</V>, name: k('f.K'), unit: 'MPa', value: fmt(BULK.water / 1e6, 0) },
        { symbol: <>Δ<V>p</V></>, name: k('f.dp'), unit: 'MPa', value: fmt(extraPressure(force) / 1e6, 2) },
      ],
      explanation: k('f.liquidExplain'),
    },
  ]

  const partOptions = PARTS.map((p) => ({ value: p, label: k(`parts.${p}`) }))
  const vesselOptions = VESSELS.map((v) => ({ value: v, label: k(`vessels.${v}`) }))
  const fillingOptions = FILLINGS.map((f) => ({ value: f, label: k(`fillings.${f}`) }))
  const hint = part === 'water' ? k(`hint.${state}`) : k(`hintFill.${filling}`, { pct: fmt(pct, pct < 0.1 ? 3 : 0) })

  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.part')}</span>
        <Segmented label={k('p.part')} value={part} onChange={(v: Part) => setPart(v)} options={partOptions} />
      </div>
      {part === 'water' ? (
        <>
          <ParamSlider label={k('p.temp')} value={temp} min={-20} max={120} step={1} unit="°C" onChange={setTemp} accent={accent} hint={k('p.tempHint')} />
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-ink">{k('p.vessel')}</span>
            <Segmented label={k('p.vessel')} value={vessel} onChange={(v: Vessel) => setVessel(v)} options={vesselOptions} />
            <span className="text-xs text-muted">{k('p.vesselHint')}</span>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-ink">{k('p.filling')}</span>
            <Segmented label={k('p.filling')} value={filling} onChange={(v: Filling) => setFilling(v)} options={fillingOptions} />
          </div>
          <ParamSlider label={k('p.force')} value={force} min={0} max={100} step={1} unit="N" onChange={setForce} accent={accent} hint={k('p.forceHint')} />
        </>
      )}
      <Hint tone="info">{hint}</Hint>
    </>
  )

  const label = part === 'water' ? `${temp} °C · ${k(`states.${state}`)}` : `${fmt(volume, filling === 'air' ? 1 : 3)} cm³`
  const viewport = (large: boolean) => (
    <SceneViewport
      key={part}
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={part === 'water' ? { position: [0.4, 1.3, 2.4], target: [0, 0.45, 0] } : { position: [0.2, 1.0, 2.2], target: [0.2, 0.35, 0] }}
      scene={<StatesScene part={part} state={state} vessel={vessel} filling={filling} volume={volume} label={label} />}
      fallback2D={
        <svg viewBox="0 0 300 200" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={label}>
          <text x={20} y={100} fontSize={22} fill="currentColor">
            {label}
          </text>
        </svg>
      }
      controls={{ running, onTogglePlay: () => setRunning((r) => !r), onReset: () => (setTempState(20), setForceState(0)), speed: 1, speeds: [1], onSpeed: () => {} }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['beaker', 'thermometer']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          part: choice(part, PARTS, setPart),
          temp: num(temp, -20, 120, setTemp),
          vessel: choice(vessel, VESSELS, setVessel),
          filling: choice(filling, FILLINGS, setFilling),
          force: num(force, 0, 100, setForce),
        })
      }
      progressSettings={{ part, temp, vessel, filling, force }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        part === 'water' ? (
          <div className="min-w-[260px] flex-1">
            <ParamSlider large label={k('p.temp')} value={temp} min={-20} max={120} step={1} unit="°C" onChange={setTemp} accent={accent} />
          </div>
        ) : (
          <>
            <Segmented label={k('p.filling')} value={filling} onChange={(v: Filling) => setFilling(v)} options={fillingOptions} size="lg" />
            <div className="min-w-[240px] flex-1">
              <ParamSlider large label={k('p.force')} value={force} min={0} max={100} step={1} unit="N" onChange={setForce} accent={accent} />
            </div>
          </>
        )
      }
      measurements={measurements}
      presenterMeasurements={measurements.slice(0, 4)}
      tutorParams={
        part === 'water'
          ? [
              { label: k('m.temp'), value: String(temp), unit: '°C' },
              { label: k('m.state'), value: k(`states.${state}`), unit: '' },
            ]
          : [
              { label: k('p.filling'), value: k(`fillings.${filling}`), unit: '' },
              { label: k('m.force'), value: String(force), unit: 'N' },
              { label: k('m.vol'), value: fmt(volume, 3), unit: 'cm³' },
            ]
      }
      charts={<ChartTabs key={part} charts={charts} />}
      presenterChart={charts[0].render(charts[0].data)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running,
        togglePlay: () => setRunning((r) => !r),
        reset: () => (setTempState(20), setForceState(0)),
        increase: () => (part === 'water' ? setTemp(Math.min(120, temp + 10)) : setForce(Math.min(100, force + 10))),
        decrease: () => (part === 'water' ? setTemp(Math.max(-20, temp - 10)) : setForce(Math.max(0, force - 10))),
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
              { id: 'measured', text: k('guide.measured', { air: fmt(squeezePercent('air', 100), 0), water: fmt(squeezePercent('water', 100), 3) }) },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}
