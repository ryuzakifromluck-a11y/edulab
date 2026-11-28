import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, Toggle, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { columnFraction, THERMOMETERS, type ThermometerType } from '../../../engines/grade6/thermometer'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, bool, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { ThermometerScene, thermoLabels } from './ThermometerScene'
import { PRESETS, SPEEDS, useThermometer } from './useThermometer'

const ID = 'temperature-thermometer'
/** Length of the scale on the drawn thermometer, mm (for the column chart). */
const SCALE_MM = 150

export default function ThermometerExperiment() {
  const { t } = useTranslation()
  const d = useThermometer()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const labels = thermoLabels(d.th)
  const digits = d.division < 1 ? 1 : 0

  const status = d.over ? k('m.over') : d.settled ? k('m.settled') : k('m.moving')
  const measurements: Measurement[] = [
    { id: 'reading', label: k('m.reading'), value: fmt(d.shown, digits), unit: '°C', tone: d.over ? 'warn' : 'accent', sub: status },
    { id: 'water', label: k('m.water'), value: fmt(d.water, 1), unit: '°C', sub: d.heater ? k('m.heating') : k('m.cooling') },
    { id: 'division', label: k('m.division'), value: fmt(d.division, 0), unit: '°C', sub: k('m.divisionSub', { min: d.th.min, max: d.th.max }) },
    { id: 'column', label: k('m.column'), value: fmtInt(columnFraction(d.theta, d.th) * SCALE_MM), unit: 'mm', sub: k('m.columnSub') },
    { id: 'time', label: k('m.time'), value: fmt(d.time, 0), unit: 's', sub: k('m.timeSub') },
  ]

  const columnLine = useMemo(
    () => Array.from({ length: 41 }, (_, i) => {
      const temp = d.th.min + ((d.th.max - d.th.min) * i) / 40
      return { temp, mm: columnFraction(temp, d.th) * SCALE_MM }
    }),
    [d.th],
  )

  const ttip = tooltipProps(c)
  const charts: ChartDef<any>[] = [
    {
      id: 'time',
      title: k('chart.time'),
      data: d.series,
      caption: k('chart.timeCaption'),
      render: (data: typeof d.series) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.time'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.temp'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `t = ${fmt(Number(v), 0)} s`} formatter={(v, n) => [`${fmt(Number(v), 1)} °C`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="water" name={k('chart.water')} stroke={c.accent2} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="reading" name={k('chart.reading')} stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-thermometer', headers: ['time_s', 'water_C', 'thermometer_C'], rows: d.series.map((r) => [r.t, r.water, r.reading]) }),
    },
    {
      id: 'column',
      title: k('chart.column'),
      data: columnLine,
      caption: k('chart.columnCaption'),
      render: (data: typeof columnLine) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="temp" type="number" domain={[d.th.min, d.th.max]} label={{ value: k('axis.temp'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.column'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${fmt(Number(v), 0)} °C`} formatter={(v) => [`${fmt(Number(v), 0)} mm`, k('axis.columnShort')]} />
            <Line dataKey="mm" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <ReferenceDot x={Math.min(d.th.max, Math.max(d.th.min, d.theta))} y={columnFraction(d.theta, d.th) * SCALE_MM} r={6} fill={accent} stroke={c.marker} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-thermometer-column', headers: ['temperature_C', 'column_mm'], rows: columnLine.map((r) => [r.temp, r.mm]) }),
    },
  ]

  // Reading the scale: the numbered mark just below the column top, plus whole divisions above it.
  const mark = Math.floor((d.shown - d.th.min) / d.th.labelStep) * d.th.labelStep + d.th.min
  const steps = Math.round((d.shown - mark) / d.division)
  const formulas: Formula[] = [
    {
      id: 'division',
      title: k('f.divisionTitle'),
      expression: (
        <>
          <V>c</V> = <Frac n={<><V>t</V><Sub>2</Sub> − <V>t</V><Sub>1</Sub></>} d={<V>n</V>} />
        </>
      ),
      substituted: (
        <>
          ({labels[2]} − {labels[1]}) / {d.th.divisionsPerLabel} = <b>{fmt(d.division, 0)} °C</b>
        </>
      ),
      variables: [
        { symbol: <V>c</V>, name: k('f.c'), unit: '°C', value: fmt(d.division, 0) },
        { symbol: <><V>t</V><Sub>1</Sub>, <V>t</V><Sub>2</Sub></>, name: k('f.t12'), unit: '°C', value: `${labels[1]}, ${labels[2]}` },
        { symbol: <V>n</V>, name: k('f.n'), unit: '', value: String(d.th.divisionsPerLabel) },
      ],
      explanation: k('f.divisionExplain'),
    },
    {
      id: 'read',
      title: k('f.readTitle'),
      expression: (
        <>
          <V>t</V> = <V>t</V><Sub>mark</Sub> + <V>k</V> · <V>c</V>
        </>
      ),
      substituted: (
        <>
          {mark} + {steps} · {fmt(d.division, 0)} = <b>{fmt(d.shown, digits)} °C</b>
        </>
      ),
      variables: [
        { symbol: <><V>t</V><Sub>mark</Sub></>, name: k('f.mark'), unit: '°C', value: String(mark) },
        { symbol: <V>k</V>, name: k('f.k'), unit: '', value: String(steps) },
        { symbol: <V>c</V>, name: k('f.c'), unit: '°C', value: fmt(d.division, 0) },
      ],
      explanation: k('f.readExplain'),
    },
  ]

  const thOptions = THERMOMETERS.map((x) => ({ value: x.id, label: k(`types.${x.id}`) }))
  const presetOptions = PRESETS.map((p) => ({ value: p.t, label: k(`presets.${p.id}`) }))
  const hint = d.over ? k('hintOver') : !d.inWater ? k('hintOut') : d.settled ? k('hintRead', { value: fmt(d.shown, digits) }) : k('hintWait')

  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.type')}</span>
        <Segmented label={k('p.type')} value={d.thId} onChange={(v) => d.setTh(v as ThermometerType['id'])} options={thOptions} />
      </div>
      <div className="flex flex-col gap-2">
        <ParamSlider label={k('p.water')} value={d.waterStart} min={0} max={90} step={1} unit="°C" onChange={d.setWaterStart} accent={accent} hint={k('p.waterHint')} />
        <Segmented label={k('p.presets')} value={PRESETS.find((p) => p.t === d.waterStart)?.t ?? -1} onChange={(v) => d.setWaterStart(v)} options={presetOptions} />
      </div>
      <Toggle label={k('p.heater')} checked={d.heater} onChange={d.setHeater} description={k('p.heaterHint')} />
      <Toggle label={k('p.inWater')} checked={d.inWater} onChange={d.setInWater} description={k('p.inWaterHint')} />
      <Hint tone={d.over ? 'warn' : d.settled && d.inWater ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0.4, 1.7, 2.9], target: [0, 1.25, 0] }}
      scene={<ThermometerScene run={d.run} th={d.th} heater={d.heater} inWater={d.inWater} label={`${fmt(d.shown, digits)} °C`} />}
      fallback2D={<Thermometer2D fraction={columnFraction(d.theta, d.th)} labels={labels} reading={`${fmt(d.shown, digits)} °C`} />}
      controls={{ running: d.running, onTogglePlay: d.togglePlay, onReset: d.reset, speed: d.speed, speeds: SPEEDS, onSpeed: d.setSpeed }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['thermometer', 'beaker', 'calorimeter']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          waterTemp: num(d.waterStart, 0, 90, d.setWaterStart),
          thermometer: choice(d.thId, THERMOMETERS.map((x) => x.id), d.setTh),
          heater: bool(d.heater, d.setHeater),
          inWater: bool(d.inWater, d.setInWater),
        })
      }
      progressSettings={{ waterTemp: d.waterStart, thermometer: d.thId, heater: d.heater, inWater: d.inWater }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.presets')} value={PRESETS.find((p) => p.t === d.waterStart)?.t ?? -1} onChange={(v) => d.setWaterStart(v)} options={presetOptions} size="lg" />
          <div className="min-w-[220px]">
            <Toggle label={k('p.heater')} checked={d.heater} onChange={d.setHeater} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[4]]}
      tutorParams={[
        { label: k('p.type'), value: k(`types.${d.thId}`), unit: '' },
        { label: k('m.reading'), value: fmt(d.shown, digits), unit: '°C' },
        { label: k('m.water'), value: fmt(d.water, 1), unit: '°C' },
        { label: k('p.heater'), value: d.heater ? '1' : '0', unit: '' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(d.series)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: d.running,
        togglePlay: d.togglePlay,
        reset: d.reset,
        increase: () => d.setWaterStart(Math.min(90, d.waterStart + 5)),
        decrease: () => d.setWaterStart(Math.max(0, d.waterStart - 5)),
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
              { id: 'measured', text: k('guide.measured', { value: fmt(d.shown, digits), division: fmt(d.division, 0) }) },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}

function Thermometer2D({ fraction, labels, reading }: { fraction: number; labels: string[]; reading: string }) {
  const top = 30
  const bottom = 300
  const y = bottom - fraction * (bottom - top)
  return (
    <svg viewBox="0 0 300 360" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={reading}>
      <rect x={135} y={top - 10} width={20} height={bottom - top + 20} rx={10} fill="none" stroke="currentColor" opacity={0.5} />
      <rect x={140} y={y} width={10} height={bottom - y + 10} fill="#c2410c" />
      <circle cx={145} cy={bottom + 25} r={18} fill="#c2410c" />
      {labels.map((l, i) => {
        const ly = bottom - (i / (labels.length - 1)) * (bottom - top)
        return (
          <g key={l}>
            <line x1={158} x2={172} y1={ly} y2={ly} stroke="currentColor" />
            <text x={176} y={ly + 4} fontSize={11} fill="currentColor">
              {l}
            </text>
          </g>
        )
      })}
      <text x={20} y={50} fontSize={20} fill="currentColor">
        {reading}
      </text>
    </svg>
  )
}
