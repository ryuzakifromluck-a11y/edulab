import { Scale } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { Panel, ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { BEAKER, DYES, diffusionCoefficient, mixingTime, type Dye } from '../../../engines/grade6/diffusion'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { Diffusion2D } from './Diffusion2D'
import { DiffusionScene } from './DiffusionScene'
import { BASE_LAPSE, SPEEDS, useDiffusion } from './useDiffusion'

const ID = 'diffusion-liquids'
const TEMPS = Array.from({ length: 19 }, (_, i) => i * 5)
const TABLE_TEMPS = [5, 20, 40, 70]

export default function DiffusionExperiment() {
  const { t } = useTranslation()
  const d = useDiffusion()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const hUnit = t('g6.units.h')
  const ratio = d.dHot / d.dCold

  const speedCurve = useMemo(() => {
    const d20 = diffusionCoefficient(d.dye, 20)
    return TEMPS.map((temp) => ({ temp, ratio: diffusionCoefficient(d.dye, temp) / d20 }))
  }, [d.dye])

  const measurements: Measurement[] = [
    { id: 'time', label: k('m.time'), value: fmt(d.hours, 1), unit: hUnit, sub: k('m.lapse', { min: fmtInt((BASE_LAPSE * d.speed) / 60) }) },
    { id: 'cold', label: k('m.cold'), value: fmt(d.coldSpread, 2), unit: 'cm', sub: k('m.mixed', { value: fmtInt(d.coldMixed) }) },
    { id: 'hot', label: k('m.hot'), value: fmt(d.hotSpread, 2), unit: 'cm', tone: 'accent', sub: k('m.mixed', { value: fmtInt(d.hotMixed) }) },
    { id: 'faster', label: k('m.faster'), value: fmt(ratio, 1), unit: '×', sub: k('m.fasterSub') },
    { id: 'mixTime', label: k('m.mixTime'), value: `${fmt(d.mixHoursHot, 0)} / ${fmt(d.mixHoursCold, 0)}`, unit: hUnit, sub: k('m.mixTimeSub') },
  ]

  const ttip = tooltipProps(c)
  const charts: ChartDef<any>[] = [
    {
      id: 'spread',
      title: k('chart.spread'),
      data: d.series,
      caption: k('chart.spreadCaption'),
      render: (data: typeof d.series) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="h" type="number" domain={[0, 'dataMax']} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.hours'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.cm'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${fmt(Number(v), 1)} ${hUnit}`} formatter={(v, n) => [`${fmt(Number(v), 2)} cm`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="hot" name={k('chart.hot')} stroke={c.accent2} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="cold" name={k('chart.cold')} stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="hotTheory" name={k('chart.hotTheory')} stroke={c.accent2} strokeDasharray="4 4" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            <Line dataKey="coldTheory" name={k('chart.coldTheory')} stroke={accent} strokeDasharray="4 4" strokeWidth={1.5} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({
        filename: 'edulab-diffusion-spread',
        headers: ['time_h', 'cold_cm', 'hot_cm', 'cold_theory_cm', 'hot_theory_cm'],
        rows: d.series.map((r) => [r.h, r.cold, r.hot, r.coldTheory, r.hotTheory]),
      }),
    },
    {
      id: 'speed',
      title: k('chart.speed'),
      data: speedCurve,
      caption: k('chart.speedCaption'),
      render: (data: typeof speedCurve) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="temp" type="number" domain={[0, 90]} label={{ value: k('axis.temp'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.speed'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${v} °C`} formatter={(v) => [`${fmt(Number(v), 2)} ×`, k('axis.speedShort')]} />
            <Line dataKey="ratio" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
            <ReferenceDot x={d.tempCold} y={diffusionCoefficient(d.dye, d.tempCold) / diffusionCoefficient(d.dye, 20)} r={6} fill={accent} stroke={c.marker} strokeWidth={2} />
            <ReferenceDot x={d.tempHot} y={diffusionCoefficient(d.dye, d.tempHot) / diffusionCoefficient(d.dye, 20)} r={6} fill={c.accent2} stroke={c.marker} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-diffusion-speed', headers: ['temperature_C', 'speed_vs_20C'], rows: speedCurve.map((r) => [r.temp, r.ratio]) }),
    },
  ]

  // For Grade 6 there is no formula to learn here; the panel shows the rule with numbers from the model.
  const rule = (
    <Panel title={k('rule.title')} icon={<Scale className="h-4 w-4" />}>
      <p className="text-sm leading-relaxed text-ink">{k('rule.text')}</p>
      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="py-1.5 font-medium">{k('rule.temp')}</th>
            <th className="py-1.5 font-medium">{k('rule.time')}</th>
          </tr>
        </thead>
        <tbody>
          {TABLE_TEMPS.map((temp) => (
            <tr key={temp} className="border-t border-line">
              <td className="tabular py-1.5 text-ink">{temp} °C</td>
              <td className="tabular py-1.5 text-ink">
                {fmt(mixingTime(diffusionCoefficient(d.dye, temp), BEAKER.radius, BEAKER.height) / 3600, 0)} {hUnit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs leading-relaxed text-muted">{k('rule.note')}</p>
    </Panel>
  )

  const dyeOptions = DYES.map((x) => ({ value: x.id, label: k(`dyes.${x.id}`) }))
  const controls = (
    <>
      <ParamSlider label={k('p.tempCold')} value={d.tempCold} min={2} max={35} step={1} unit="°C" onChange={d.setTempCold} accent={accent} />
      <ParamSlider label={k('p.tempHot')} value={d.tempHot} min={40} max={90} step={1} unit="°C" onChange={d.setTempHot} accent={accent} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.dye')}</span>
        <Segmented label={k('p.dye')} value={d.dyeId} onChange={(v) => d.setDye(v as Dye['id'])} options={dyeOptions} />
      </div>
      <Hint tone={d.allMixed ? 'ok' : 'info'}>{d.allMixed ? k('done') : d.hours === 0 ? k('hintStart') : k('hintRunning')}</Hint>
    </>
  )

  const presenterControls = (
    <>
      <div className="min-w-[240px] flex-1">
        <ParamSlider large label={k('p.tempCold')} value={d.tempCold} min={2} max={35} step={1} unit="°C" onChange={d.setTempCold} accent={accent} />
      </div>
      <div className="min-w-[240px] flex-1">
        <ParamSlider large label={k('p.tempHot')} value={d.tempHot} min={40} max={90} step={1} unit="°C" onChange={d.setTempHot} accent={accent} />
      </div>
    </>
  )

  const labels = { cold: k('labels.cold'), hot: k('labels.hot') }
  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 1.9, 3.6], target: [0, 0.6, 0] }}
      scene={<DiffusionScene cold={d.clouds.cold} hot={d.clouds.hot} tempCold={d.tempCold} tempHot={d.tempHot} dyeColor={d.dye.color} labels={labels} />}
      fallback2D={<Diffusion2D cold={d.clouds.cold} hot={d.clouds.hot} color={d.dye.color} labels={labels} />}
      controls={{ running: d.running, onTogglePlay: d.togglePlay, onReset: d.reset, speed: d.speed, speeds: SPEEDS, onSpeed: d.setSpeed }}
    />
  )

  const faster = d.mixHoursCold / d.mixHoursHot
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['beaker', 'thermometer']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          tempCold: num(d.tempCold, 2, 35, d.setTempCold),
          tempHot: num(d.tempHot, 40, 90, d.setTempHot),
          dye: choice(d.dyeId, DYES.map((x) => x.id), d.setDye),
        })
      }
      progressSettings={{ tempCold: d.tempCold, tempHot: d.tempHot, dye: d.dyeId }}
      viewport={viewport}
      controls={controls}
      presenterControls={presenterControls}
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[3]]}
      tutorParams={[
        { label: k('p.tempCold'), value: fmt(d.tempCold, 0), unit: '°C' },
        { label: k('p.tempHot'), value: fmt(d.tempHot, 0), unit: '°C' },
        { label: k('p.dye'), value: k(`dyes.${d.dyeId}`), unit: '' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(d.series)}
      formula={rule}
      keys={{
        running: d.running,
        togglePlay: d.togglePlay,
        reset: d.reset,
        increase: () => d.setTempHot(Math.min(90, d.tempHot + 5)),
        decrease: () => d.setTempHot(Math.max(40, d.tempHot - 5)),
      }}
      guide={{
        instructions: [1, 2, 3, 4].map((i) => k(`guide.step${i}`)),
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
              { id: 'observed', text: k('guide.observed', { hot: d.tempHot, cold: d.tempCold }) },
              { id: 'measured', text: k('guide.measured', { hot: fmt(d.mixHoursHot, 0), cold: fmt(d.mixHoursCold, 0), times: fmt(faster, 1) }) },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}
