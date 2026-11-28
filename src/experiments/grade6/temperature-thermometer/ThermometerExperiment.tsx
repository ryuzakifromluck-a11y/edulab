import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, Toggle, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { ClipboardCheck } from 'lucide-react'
import { Button } from '../../../components/ui/primitives'
import { columnFraction, MIX_STAGES, MIX_VOLUME, ROOM, THERMOMETERS, type MixStage, type ThermometerType } from '../../../engines/grade6/thermometer'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, bool, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { ThermometerScene, thermoLabels } from './ThermometerScene'
import { PRESETS, SPEEDS, useThermometer, type ThermoTask } from './useThermometer'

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
  const mixing = d.task === 'mixing'
  const tk = (st: MixStage) => (d.taken[st] !== undefined ? fmt(d.taken[st]!, digits) : '—')
  const avg = d.taken.cold !== undefined && d.taken.hot !== undefined ? (d.taken.cold + d.taken.hot) / 2 : null
  const mixRows: Measurement[] = [
    { id: 'reading', label: k('m.reading'), value: fmt(d.shown, digits), unit: '°C', tone: d.over ? 'warn' : 'accent', sub: `${k(`stages.${d.stage}`)} · ${status}` },
    { id: 't0', label: k('m.t0'), value: tk('air'), unit: d.taken.air !== undefined ? '°C' : undefined, sub: k('m.t0Sub') },
    { id: 't1', label: k('m.t1'), value: tk('cold'), unit: d.taken.cold !== undefined ? '°C' : undefined, sub: k('m.t1Sub', { v: MIX_VOLUME }) },
    { id: 't2', label: k('m.t2'), value: tk('hot'), unit: d.taken.hot !== undefined ? '°C' : undefined, sub: k('m.t2Sub', { v: MIX_VOLUME }) },
    {
      id: 't3',
      label: k('m.t3'),
      value: tk('mixed'),
      unit: d.taken.mixed !== undefined ? '°C' : undefined,
      tone: d.taken.mixed !== undefined ? 'accent' : 'default',
      sub: avg !== null ? k('m.t3Sub', { avg: fmt(avg, 1) }) : k('m.t3Wait'),
    },
  ]
  const heatRows: Measurement[] = [
    { id: 'reading', label: k('m.reading'), value: fmt(d.shown, digits), unit: '°C', tone: d.over ? 'warn' : 'accent', sub: status },
    { id: 'water', label: k('m.water'), value: fmt(d.water, 1), unit: '°C', sub: d.heater ? k('m.heating') : k('m.cooling') },
    { id: 'division', label: k('m.division'), value: fmt(d.division, 0), unit: '°C', sub: k('m.divisionSub', { min: d.th.min, max: d.th.max }) },
    { id: 'column', label: k('m.column'), value: fmtInt(columnFraction(d.theta, d.th) * SCALE_MM), unit: 'mm', sub: k('m.columnSub') },
    { id: 'time', label: k('m.time'), value: fmt(d.time, 0), unit: 's', sub: k('m.timeSub') },
  ]
  const measurements = mixing ? mixRows : heatRows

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
  const mixData = d.mixRecords.map((r, i) => ({ name: `${i + 1}: ${fmt(r.t1, 0)} + ${fmt(r.t2, 0)} °C`, t3: r.t3, avg: (r.t1 + r.t2) / 2 }))
  const mixChart: ChartDef<any> = {
    id: 'mix',
    title: k('chart.mix'),
    data: mixData,
    caption: k('chart.mixCaption'),
    render: (data: typeof mixData) =>
      data.length ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="name" {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.temp'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 1)} °C`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Bar dataKey="t3" name={k('chart.mixMeasured')} fill={accent} isAnimationActive={false} />
            <Bar dataKey="avg" name={k('chart.mixAverage')} fill={c.accent2} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{k('chart.mixEmpty')}</p>
      ),
    csv: () => ({ filename: 'edulab-mixing', headers: ['t1_C', 't2_C', 't3_C', 'average_C'], rows: d.mixRecords.map((r) => [r.t1, r.t2, r.t3, (r.t1 + r.t2) / 2]) }),
  }
  const shownCharts = mixing ? [mixChart, charts[0]] : charts

  // Reading the scale: the numbered mark just below the column top, plus whole divisions above it.
  const mark = Math.floor((d.shown - d.th.min) / d.th.labelStep) * d.th.labelStep + d.th.min
  const steps = Math.round((d.shown - mark) / d.division)
  const mixFormula: Formula = {
    id: 'mix',
    title: k('f.mixTitle'),
    expression: (
      <>
        <V>t</V>
        <Sub>3</Sub> ≈ <Frac n={<><V>t</V><Sub>1</Sub> + <V>t</V><Sub>2</Sub></>} d="2" />
      </>
    ),
    substituted:
      avg !== null ? (
        <>
          ({tk('cold')} + {tk('hot')}) / 2 = <b>{fmt(avg, 1)} °C</b>
          {d.taken.mixed !== undefined && <> · {k('f.mixMeasured', { t3: tk('mixed') })}</>}
        </>
      ) : (
        <>{k('f.mixWait')}</>
      ),
    variables: [
      { symbol: <><V>t</V><Sub>1</Sub></>, name: k('f.t1'), unit: '°C', value: tk('cold') },
      { symbol: <><V>t</V><Sub>2</Sub></>, name: k('f.t2'), unit: '°C', value: tk('hot') },
      { symbol: <><V>t</V><Sub>3</Sub></>, name: k('f.t3'), unit: '°C', value: tk('mixed') },
    ],
    explanation: k('f.mixExplain'),
  }
  const formulas: Formula[] = [
    ...(mixing ? [mixFormula] : []),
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
  const hint = mixing
    ? d.settled
      ? k(`hintMix.${d.stage}Done`, { value: fmt(d.shown, digits) })
      : k(`hintMix.${d.stage}`)
    : d.over
      ? k('hintOver')
      : !d.inWater
        ? k('hintOut')
        : d.settled
          ? k('hintRead', { value: fmt(d.shown, digits) })
          : k('hintWait')
  const taskOptions = (['heating', 'mixing'] as ThermoTask[]).map((x) => ({ value: x, label: k(`tasks.${x}`) }))
  const stageOptions = MIX_STAGES.map((st, i) => ({ value: st, label: `${i + 1}. ${k(`stages.${st}`)}` }))
  const canRecord = d.taken.cold !== undefined && d.taken.hot !== undefined && d.taken.mixed !== undefined

  const mixControls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.stage')}</span>
        <Segmented label={k('p.stage')} value={d.stage} onChange={(v: MixStage) => d.setStage(v)} options={stageOptions} />
      </div>
      <ParamSlider label={k('p.cold')} value={d.cold} min={5} max={25} step={1} unit="°C" onChange={d.setCold} accent={accent} hint={k('p.coldHint')} />
      <ParamSlider label={k('p.hot')} value={d.hot} min={40} max={85} step={1} unit="°C" onChange={d.setHot} accent={accent} hint={k('p.hotHint')} />
      <Button variant="primary" size="sm" className="self-start" onClick={d.recordMix} disabled={!canRecord}>
        <ClipboardCheck className="h-4 w-4" aria-hidden />
        {k('p.recordMix')}
      </Button>
    </>
  )
  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.task')}</span>
        <Segmented label={k('p.task')} value={d.task} onChange={(v: ThermoTask) => d.setTask(v)} options={taskOptions} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.type')}</span>
        <Segmented label={k('p.type')} value={d.thId} onChange={(v) => d.setTh(v as ThermometerType['id'])} options={thOptions} />
      </div>
      {mixing ? (
        mixControls
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <ParamSlider label={k('p.water')} value={d.waterStart} min={0} max={90} step={1} unit="°C" onChange={d.setWaterStart} accent={accent} hint={k('p.waterHint')} />
            <Segmented label={k('p.presets')} value={PRESETS.find((p) => p.t === d.waterStart)?.t ?? -1} onChange={(v) => d.setWaterStart(v)} options={presetOptions} />
          </div>
          <Toggle label={k('p.heater')} checked={d.heater} onChange={d.setHeater} description={k('p.heaterHint')} />
          <Toggle label={k('p.inWater')} checked={d.inWater} onChange={d.setInWater} description={k('p.inWaterHint')} />
        </>
      )}
      <Hint tone={d.over ? 'warn' : d.settled && (d.inWater || mixing) ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0.4, 1.7, 2.9], target: [0, 1.25, 0] }}
      scene={<ThermometerScene run={d.run} th={d.th} heater={d.heater} inWater={d.inWater} label={`${fmt(d.shown, digits)} °C`} mix={mixing ? d.stage : undefined} />}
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
          task: choice(d.task, ['heating', 'mixing'] as ThermoTask[], d.setTask),
          cold: num(d.cold, 5, 25, d.setCold),
          hot: num(d.hot, 40, 85, d.setHot),
          waterTemp: num(d.waterStart, 0, 90, d.setWaterStart),
          thermometer: choice(d.thId, THERMOMETERS.map((x) => x.id), d.setTh),
          heater: bool(d.heater, d.setHeater),
          inWater: bool(d.inWater, d.setInWater),
        })
      }
      progressSettings={{ task: d.task, cold: d.cold, hot: d.hot, waterTemp: d.waterStart, thermometer: d.thId, heater: d.heater, inWater: d.inWater }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.task')} value={d.task} onChange={(v: ThermoTask) => d.setTask(v)} options={taskOptions} size="lg" />
          {mixing ? (
            <Segmented label={k('p.stage')} value={d.stage} onChange={(v: MixStage) => d.setStage(v)} options={stageOptions} size="lg" />
          ) : (
            <>
              <Segmented label={k('p.presets')} value={PRESETS.find((p) => p.t === d.waterStart)?.t ?? -1} onChange={(v) => d.setWaterStart(v)} options={presetOptions} size="lg" />
              <div className="min-w-[220px]">
                <Toggle label={k('p.heater')} checked={d.heater} onChange={d.setHeater} />
              </div>
            </>
          )}
        </>
      }
      measurements={measurements}
      presenterMeasurements={mixing ? [measurements[0], measurements[2], measurements[3], measurements[4]] : [measurements[0], measurements[1], measurements[2], measurements[4]]}
      tutorParams={[
        { label: k('p.type'), value: k(`types.${d.thId}`), unit: '' },
        { label: k('m.reading'), value: fmt(d.shown, digits), unit: '°C' },
        { label: k('m.water'), value: fmt(d.water, 1), unit: '°C' },
        { label: k('p.heater'), value: d.heater ? '1' : '0', unit: '' },
      ]}
      charts={<ChartTabs key={d.task} charts={shownCharts} />}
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
        instructions: [1, 2, 3, 4, 5, 6, 7].map((i) => k(`guide.step${i}`)),
        science: (
          <>
            <p>{k('guide.science1')}</p>
            <p>{k('guide.science2')}</p>
            <p>{k('guide.science3')}</p>
            <p>{k('guide.science4', { room: ROOM })}</p>
          </>
        ),
        conclusions: (
          <ConclusionList
            items={[
              { id: 'happened', text: k('guide.happened') },
              { id: 'observed', text: k('guide.observed') },
              {
                id: 'measured',
                text: d.mixRecords.length
                  ? k('guide.measuredMix', {
                      t1: fmt(d.mixRecords[d.mixRecords.length - 1].t1, digits),
                      t2: fmt(d.mixRecords[d.mixRecords.length - 1].t2, digits),
                      t3: fmt(d.mixRecords[d.mixRecords.length - 1].t3, digits),
                    })
                  : k('guide.measured', { value: fmt(d.shown, digits), division: fmt(d.division, 0) }),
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
