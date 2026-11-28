import { ClipboardCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, SelectField, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { DENSITY_TABLE, G6_SOLIDS, type G6SolidId } from '../../../engines/grade6/solidDensity'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { SolidDensityScene } from './SolidDensityScene'
import { SPEEDS, useSolidDensity, type DensityStep } from './useSolidDensity'

const ID = 'solid-density'

export default function SolidDensityExperiment() {
  const { t } = useTranslation()
  const d = useSolidDensity()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const mat = (id: string) => k(`names.${id}`)

  const measurements: Measurement[] = [
    { id: 'mass', label: k('m.mass'), value: fmt(d.mass, 1), unit: 'g', sub: k('m.massSub') },
    { id: 'v1', label: k('m.v1'), value: fmtInt(d.v1), unit: 'mL', sub: k('m.v1Sub') },
    { id: 'v2', label: k('m.v2'), value: d.step === 'immerse' ? fmtInt(d.v2) : '—', unit: d.step === 'immerse' ? 'mL' : undefined, sub: k('m.v2Sub') },
    { id: 'volume', label: k('m.volume'), value: d.rho !== null ? fmtInt(d.volume) : '—', unit: d.rho !== null ? 'cm³' : undefined, sub: k('m.volumeSub') },
    {
      id: 'rho',
      label: k('m.rho'),
      value: d.rho !== null ? fmt(d.rho, 2) : '—',
      unit: d.rho !== null ? 'g/cm³' : undefined,
      tone: d.rho !== null ? 'accent' : 'default',
      sub: d.rho !== null ? k('m.rhoSub', { kg: fmtInt(d.rho * 1000), material: mat(d.guess!) }) : k('m.rhoWait'),
    },
  ]

  const tableData = DENSITY_TABLE.map((m) => ({ id: m.id, name: mat(m.id), rho: m.rho }))
  if (d.rho !== null) tableData.push({ id: 'yours', name: k('chart.yours'), rho: d.rho })
  tableData.sort((a, b) => a.rho - b.rho)

  const ttip = tooltipProps(c)
  const charts: ChartDef<any>[] = [
    {
      id: 'table',
      title: k('chart.table'),
      data: tableData,
      caption: k('chart.tableCaption'),
      render: (data: typeof tableData) => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, bottom: 28, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="name" interval={0} angle={-25} textAnchor="end" height={50} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.rho'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 2)} g/cm³`, k('axis.rho')]} />
            <Bar dataKey="rho" isAnimationActive={false}>
              {data.map((r) => (
                <Cell key={r.id} fill={r.id === 'yours' ? c.accent2 : accent} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-density-table', headers: ['material', 'density_g_per_cm3'], rows: tableData.map((r) => [r.id, r.rho]) }),
    },
    {
      id: 'records',
      title: k('chart.records'),
      data: d.records,
      caption: k('chart.recordsCaption'),
      render: (data: typeof d.records) =>
        data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.map((r) => ({ name: mat(r.material), rho: r.rho }))} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
              <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" {...axisProps(c)} />
              <YAxis width={52} label={{ value: k('axis.rho'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
              <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 2)} g/cm³`, k('axis.rho')]} />
              <Bar dataKey="rho" fill={accent} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{k('chart.recordsEmpty')}</p>
        ),
      csv: () => ({ filename: 'edulab-density-results', headers: ['material', 'density_g_per_cm3'], rows: d.records.map((r) => [r.material, r.rho]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'rho',
      title: k('f.rhoTitle'),
      expression: (
        <>
          <V>ρ</V> = <Frac n={<V>m</V>} d={<V>V</V>} />
        </>
      ),
      substituted: d.rho !== null ? (
        <>
          {fmt(d.mass, 1)} g / {fmtInt(d.volume)} cm³ = <b>{fmt(d.rho, 2)} g/cm³</b>
        </>
      ) : (
        <>{k('f.waiting')}</>
      ),
      variables: [
        { symbol: <V>ρ</V>, name: k('f.rho'), unit: 'g/cm³', value: d.rho !== null ? fmt(d.rho, 2) : '—' },
        { symbol: <V>m</V>, name: k('f.m'), unit: 'g', value: fmt(d.mass, 1) },
        { symbol: <V>V</V>, name: k('f.V'), unit: 'cm³', value: d.rho !== null ? fmtInt(d.volume) : '—' },
      ],
      explanation: k('f.rhoExplain'),
    },
    {
      id: 'volume',
      title: k('f.volumeTitle'),
      expression: (
        <>
          <V>V</V> = <V>V</V><Sub>2</Sub> − <V>V</V><Sub>1</Sub>
        </>
      ),
      substituted: (
        <>
          {fmtInt(d.v2)} mL − {fmtInt(d.v1)} mL = <b>{fmtInt(d.v2 - d.v1)} cm³</b>
        </>
      ),
      variables: [
        { symbol: <><V>V</V><Sub>1</Sub></>, name: k('f.V1'), unit: 'mL', value: fmtInt(d.v1) },
        { symbol: <><V>V</V><Sub>2</Sub></>, name: k('f.V2'), unit: 'mL', value: fmtInt(d.v2) },
      ],
      explanation: k('f.volumeExplain'),
    },
  ]

  const stepOptions: { value: DensityStep; label: string }[] = [
    { value: 'weigh', label: k('steps.weigh') },
    { value: 'immerse', label: k('steps.immerse') },
  ]

  const hint =
    d.rho !== null ? k('hintDone', { rho: fmt(d.rho, 2), material: mat(d.guess!) }) : d.step === 'weigh' ? k('hintWeigh', { mass: fmt(d.mass, 1) }) : k('hintImmerse')

  const controls = (
    <>
      <SelectField label={k('p.body')} value={d.material} onChange={(v) => d.setMaterial(v as G6SolidId)} options={G6_SOLIDS.map((s) => ({ value: s.id as G6SolidId, label: k(`bodies.${s.id}`) }))} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.step')}</span>
        <Segmented label={k('p.step')} value={d.step} onChange={d.setStep} options={stepOptions} />
      </div>
      <ParamSlider label={k('p.v1')} value={d.v1} min={45} max={70} step={1} unit="mL" onChange={d.setV1} accent={accent} hint={k('p.v1Hint')} />
      <ParamSlider
        label={k('p.lower')}
        value={Math.round(d.lowered * 100)}
        min={0}
        max={100}
        step={1}
        unit="%"
        onChange={(v) => d.setLowered(v / 100)}
        accent={accent}
        hint={k('p.lowerHint')}
      />
      <Button variant="primary" size="sm" onClick={d.record} disabled={d.rho === null} className="self-start">
        <ClipboardCheck className="h-4 w-4" aria-hidden />
        {k('p.record')}
      </Button>
      <Hint tone={d.rho !== null ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 1.7, 3.5], target: [0, 0.9, 0] }}
      scene={
        <SolidDensityScene
          solid={d.solid}
          step={d.step}
          lowered={d.lowered}
          level={d.v2}
          massLabel={d.step === 'weigh' ? `${fmt(d.mass, 1)} g` : '0.0 g'}
          levelLabel={`${fmtInt(d.v2)} mL`}
        />
      }
      fallback2D={<Density2D level={d.v2} v1={d.v1} lowered={d.lowered} step={d.step} massLabel={`${fmt(d.mass, 1)} g`} />}
      controls={{ running: d.running, onTogglePlay: d.togglePlay, onReset: d.reset, speed: d.speed, speeds: SPEEDS, onSpeed: d.setSpeed }}
    />
  )

  const last = d.records[d.records.length - 1]
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['electronic-scale', 'measuring-cylinder', 'balance']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          material: choice(d.material, G6_SOLIDS.map((x) => x.id as G6SolidId), d.setMaterial),
          v1: num(d.v1, 45, 70, d.setV1),
          lowered: num(d.lowered * 100, 0, 100, (v) => d.setLowered(v / 100)),
        })
      }
      progressSettings={{ material: d.material, v1: d.v1, lowered: Math.round(d.lowered * 100) }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.step')} value={d.step} onChange={d.setStep} options={stepOptions} size="lg" />
          <div className="min-w-[260px] flex-1">
            <ParamSlider large label={k('p.lower')} value={Math.round(d.lowered * 100)} min={0} max={100} step={1} unit="%" onChange={(v) => d.setLowered(v / 100)} accent={accent} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[2], measurements[3], measurements[4]]}
      tutorParams={[
        { label: k('p.body'), value: k(`bodies.${d.material}`), unit: '' },
        { label: k('m.mass'), value: fmt(d.mass, 1), unit: 'g' },
        { label: k('m.v1'), value: fmtInt(d.v1), unit: 'mL' },
        { label: k('m.v2'), value: fmtInt(d.v2), unit: 'mL' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(tableData)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: d.running,
        togglePlay: d.togglePlay,
        reset: d.reset,
        increase: () => d.setLowered(Math.min(1, d.lowered + 0.1)),
        decrease: () => d.setLowered(Math.max(0, d.lowered - 0.1)),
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
              { id: 'measured', text: last ? k('guide.measured', { body: k(`bodies.${last.material}`), rho: fmt(last.rho, 2) }) : k('guide.measuredNone') },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}

/** Side view: scale on the left, measuring cylinder on the right (2D mode). */
function Density2D({ level, v1, lowered, step, massLabel }: { level: number; v1: number; lowered: number; step: DensityStep; massLabel: string }) {
  const y = (ml: number) => 270 - ml * 2.2
  return (
    <svg viewBox="0 0 400 300" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={`${massLabel}, ${level} mL`}>
      <rect x={30} y={240} width={120} height={30} rx={6} fill="currentColor" opacity={0.25} />
      <text x={90} y={262} textAnchor="middle" fontSize={16} fill="currentColor">
        {step === 'weigh' ? massLabel : '0.0 g'}
      </text>
      {step === 'weigh' && <rect x={70} y={200} width={40} height={40} rx={4} fill="#9aa3b8" />}
      <rect x={240} y={y(100)} width={60} height={y(0) - y(100)} fill="none" stroke="currentColor" opacity={0.5} />
      <rect x={241} y={y(level)} width={58} height={y(0) - y(level)} fill="#0e9f8a" opacity={0.4} />
      <line x1={232} x2={308} y1={y(v1)} y2={y(v1)} stroke="currentColor" strokeDasharray="4 3" opacity={0.6} />
      {step === 'immerse' && <rect x={255} y={y(level) - 40 + lowered * 40} width={30} height={40} rx={3} fill="#9aa3b8" />}
      <text x={315} y={y(level) + 4} fontSize={14} fill="currentColor">
        {level} mL
      </text>
    </svg>
  )
}
