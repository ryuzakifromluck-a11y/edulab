/**
 * Common page layout for Grade 6 experiments: lesson block, 3D viewport, controls, charts,
 * formulas and guide, so each experiment only describes its own physics and picture.
 * Text keys all live under `exp.<id>.*`.
 */
import { useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, Legend, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { findExperiment } from '../../../data/experiments'
import { fmt } from '../../../lib/format'
import { useAnimationFrame } from '../../../lib/hooks'
import type { ProgressSettings } from '../../../lib/progressModel'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from './Grade6Lesson'

/** Translator for one experiment's strings. */
export function useExpText(id: string) {
  const { t } = useTranslation()
  return (key: string, o?: Record<string, unknown>) => t(`exp.${id}.${key}`, o)
}

/**
 * A simulation clock that runs from 0 to `duration` seconds. `restart` goes back to zero;
 * `toggle` starts again from zero once the run has finished.
 */
export function useRunClock(duration: number, speed = 1) {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const running = playing && time < duration
  useAnimationFrame((dt) => setTime((v) => Math.min(duration, v + dt * speed)), running)
  const restart = useCallback(() => {
    setTime(0)
    setPlaying(false)
  }, [])
  const toggle = () => {
    if (running) return setPlaying(false)
    if (time >= duration) setTime(0)
    setPlaying(true)
  }
  return { time: Math.min(time, duration), running, done: time >= duration, toggle, restart }
}

export type G6Param = {
  /** Kept in the saved settings but not shown (a control that belongs to another view). */
  hidden?: boolean
} & (
  | { kind: 'slider'; id: string; value: number; set: (v: number) => void; min: number; max: number; step: number; unit: string }
  | { kind: 'choice'; id: string; value: string; set: (v: string) => void; options: readonly string[] }
)

export const hide = (hidden: boolean, p: G6Param): G6Param => ({ ...p, hidden })

export const slider = (id: string, value: number, set: (v: number) => void, min: number, max: number, step: number, unit: string): G6Param => ({ kind: 'slider', id, value, set, min, max, step, unit })

export const pick = <T extends string>(id: string, value: T, set: (v: T) => void, options: readonly T[]): G6Param => ({
  kind: 'choice',
  id,
  value,
  set: set as (v: string) => void,
  options,
})

export interface LineSeries {
  key: string
  name: string
  color?: string
}

/** A line chart of rows against `x`, with an optional dot showing the present state. */
export function useLineChart() {
  const c = useChartTheme()
  return function lineChart(opts: {
    id: string
    title: string
    caption: string
    data: Record<string, number>[]
    x: string
    xLabel: string
    yLabel: string
    series: LineSeries[]
    dot?: { x: number; y: number }
    filename: string
  }): ChartDef<any> {
    const colors = [c.physics, c.accent2, c.text]
    return {
      id: opts.id,
      title: opts.title,
      caption: opts.caption,
      data: opts.data,
      render: (data: Record<string, number>[]) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey={opts.x} type="number" domain={['dataMin', 'dataMax']} label={{ value: opts.xLabel, position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={60} label={{ value: opts.yLabel, angle: -90, position: 'insideLeft', offset: 8, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...tooltipProps(c)} labelFormatter={(v) => `${opts.xLabel}: ${fmt(Number(v), 1)}`} formatter={(v, n) => [fmt(Number(v), 2), n]} />
            {opts.series.length > 1 && <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />}
            {opts.series.map((s, i) => (
              <Line key={s.key} dataKey={s.key} name={s.name} stroke={s.color ?? colors[i % colors.length]} strokeWidth={2} dot={false} isAnimationActive={false} />
            ))}
            {opts.dot && <ReferenceDot x={opts.dot.x} y={opts.dot.y} r={5} fill={c.accent2} stroke="none" />}
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({
        filename: opts.filename,
        headers: [opts.x, ...opts.series.map((s) => s.key)],
        rows: opts.data.map((r) => [r[opts.x], ...opts.series.map((s) => r[s.key])]),
      }),
    }
  }
}

interface Props {
  id: string
  equipment: string[]
  params: G6Param[]
  measurements: Measurement[]
  charts: ChartDef<any>[]
  formulas: Formula[]
  scene: ReactNode
  camera: { position: [number, number, number]; target: [number, number, number] }
  /** Short text of the current state: the 2D fallback and the screen-reader label. */
  label: string
  hint: ReactNode
  hintTone?: 'info' | 'ok' | 'warn'
  running?: boolean
  onToggle?: () => void
  onReset: () => void
  /** Extra buttons under the sliders (for example "Start"). */
  actions?: ReactNode
  /** Values for the "What do the measurements show?" and "What did you see?" sentences. */
  values?: Record<string, unknown>
}

export function G6Lab({ id, equipment, params, measurements, charts, formulas, scene, camera, label, hint, hintTone, running, onToggle, onReset, actions, values }: Props) {
  const k = useExpText(id)
  const experiment = findExperiment('physics', id)!
  const c = useChartTheme()
  const settings: ProgressSettings = Object.fromEntries(params.map((p) => [p.id, p.value]))
  const shown = params.filter((p) => !p.hidden)
  const first = shown.find((p) => p.kind === 'slider')

  const renderParam = (p: G6Param, large = false) =>
    p.kind === 'slider' ? (
      <ParamSlider
        key={p.id}
        large={large}
        label={k(`p.${p.id}`)}
        value={p.value}
        min={p.min}
        max={p.max}
        step={p.step}
        unit={p.unit}
        onChange={p.set}
        accent={c.physics}
        format={(v) => fmt(v, p.step < 1 ? String(p.step).split('.')[1].length : 0)}
      />
    ) : (
      <div key={p.id} className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k(`p.${p.id}`)}</span>
        <Segmented label={k(`p.${p.id}`)} value={p.value} onChange={p.set} options={p.options.map((o) => ({ value: o, label: k(`opts.${p.id}.${o}`) }))} size={large ? 'lg' : 'md'} />
      </div>
    )

  const step = (dir: 1 | -1) => {
    if (first?.kind !== 'slider') return
    const jump = Math.max(first.step, (first.max - first.min) / 10)
    first.set(Math.min(first.max, Math.max(first.min, first.value + dir * jump)))
  }

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={id} equipment={equipment} />}
      applySettings={(s) =>
        applySharedSettings(s, Object.fromEntries(params.map((p) => [p.id, p.kind === 'slider' ? num(p.value, p.min, p.max, p.set) : choice(p.value, p.options, p.set)])))
      }
      progressSettings={settings}
      viewport={(large) => (
        <SceneViewport
          large={large}
          className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
          camera={camera}
          scene={scene}
          fallback2D={
            <div className="flex h-full min-h-60 items-center justify-center p-6 text-center text-lg font-semibold text-ink" role="img" aria-label={label}>
              {label}
            </div>
          }
          controls={{ running, onTogglePlay: onToggle, onReset }}
        />
      )}
      controls={
        <>
          {shown.map((p) => renderParam(p))}
          {actions}
          <Hint tone={hintTone}>{hint}</Hint>
        </>
      }
      presenterControls={<>{shown.slice(0, 2).map((p) => (p.kind === 'slider' ? <div key={p.id} className="min-w-[240px] flex-1">{renderParam(p, true)}</div> : renderParam(p, true)))}{actions}</>}
      measurements={measurements}
      presenterMeasurements={measurements.slice(0, 4)}
      tutorParams={measurements.slice(0, 5).map((m) => ({ label: String(m.label), value: m.value, unit: m.unit ?? '' }))}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(charts[0].data)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ running, togglePlay: onToggle, reset: onReset, increase: () => step(1), decrease: () => step(-1) }}
      guide={{
        instructions: [1, 2, 3, 4].map((i) => k(`guide.step${i}`)),
        science: (
          <>
            <p>{k('guide.science1')}</p>
            <p>{k('guide.science2')}</p>
          </>
        ),
        conclusions: <ConclusionList items={(['happened', 'observed', 'measured', 'learned'] as const).map((key) => ({ id: key, text: k(`guide.${key}`, values) }))} />,
        model: k('guide.model'),
      }}
    />
  )
}
