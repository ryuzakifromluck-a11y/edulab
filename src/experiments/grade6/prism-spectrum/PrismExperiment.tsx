import { ClipboardCheck, Crosshair } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, SelectField, Toggle, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Frac, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { COLORS, GLASSES, prismGeometry, PRISMS, refractiveIndex, throughPrism, type GlassId, type PrismId, type V2 } from '../../../engines/grade6/prism'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, bool, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { FAN_EXAGGERATION, PrismScene } from './PrismScene'
import { FILTERS, usePrismSpectrum, type Filter } from './usePrismSpectrum'

const ID = 'prism-spectrum'
const SPEEDS = [1]

export default function PrismExperiment() {
  const { t } = useTranslation()
  const d = usePrismSpectrum()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const col = (id: string) => k(`colors.${id}`)

  const width = d.full.width
  const blocked = d.full.blocked && width === null
  const order = COLORS.map((x) => col(x.id)).join(' → ')
  const measurements: Measurement[] = [
    {
      id: 'width',
      label: k('m.width'),
      value: blocked ? '—' : d.secondPrism ? fmt(0, 1) : d.only ? fmt(0, 1) : fmt(width ?? 0, 1),
      unit: blocked ? undefined : 'cm',
      tone: blocked ? 'warn' : 'accent',
      sub: blocked ? k('m.blocked') : d.secondPrism ? k('m.white') : d.only ? k('m.oneColor', { color: col(d.only) }) : k('m.widthSub', { L: fmt(d.screen, 1) }),
    },
    { id: 'red', label: k('m.red'), value: d.full.deviationRed !== null ? fmt(d.full.deviationRed, 1) : '—', unit: d.full.deviationRed !== null ? '°' : undefined, sub: k('m.redSub') },
    { id: 'violet', label: k('m.violet'), value: d.full.deviationViolet !== null ? fmt(d.full.deviationViolet, 1) : '—', unit: d.full.deviationViolet !== null ? '°' : undefined, sub: k('m.violetSub') },
    { id: 'spread', label: k('m.spread'), value: d.full.spread !== null ? fmt(d.full.spread, 2) : '—', unit: d.full.spread !== null ? '°' : undefined, sub: k('m.spreadSub') },
    { id: 'base', label: k('m.base'), value: fmt(d.base, 1), unit: 'cm', sub: k('m.baseSub', { apex: d.prism.apex }) },
  ]

  // Deviation for every wavelength, for each glass, with the chosen prism and angle.
  const deviationData = useMemo(() => {
    const rows: Record<string, number | null>[] = []
    for (let lambda = 400; lambda <= 700; lambda += 10) {
      const row: Record<string, number | null> = { lambda }
      for (const g of GLASSES) row[g.id] = throughPrism(refractiveIndex(g, lambda), d.prism.apex, d.incidence)?.deviation ?? null
      rows.push(row)
    }
    return rows
  }, [d.prism.apex, d.incidence])

  const recordData = d.records.map((r) => ({ name: `${k(`glasses.${r.glass}`)}, ${k(`prisms.${r.prism}`)}${r.screen !== 1 ? ` · ${fmt(r.screen, 1)} m` : ''}`, width: r.width, glass: r.glass }))
  const ttip = tooltipProps(c)
  const glassColor: Record<GlassId, string> = { crown: accent, flint: c.accent2, denseFlint: c.text }
  const charts: ChartDef<any>[] = [
    {
      id: 'deviation',
      title: k('chart.deviation'),
      data: deviationData,
      caption: k('chart.deviationCaption'),
      render: (data: typeof deviationData) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="lambda" type="number" domain={[400, 700]} reversed label={{ value: k('axis.lambda'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} domain={['auto', 'auto']} tickFormatter={(v) => fmt(v, 0)} label={{ value: k('axis.deviation'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `${v} nm`} formatter={(v, n) => [`${fmt(Number(v), 2)}°`, n]} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            {GLASSES.map((g) => (
              <Line key={g.id} dataKey={g.id} name={k(`glasses.${g.id}`)} stroke={glassColor[g.id]} strokeWidth={g.id === d.glassId ? 3 : 1.5} dot={false} connectNulls={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-prism-deviation', headers: ['wavelength_nm', ...GLASSES.map((g) => `${g.id}_deg`)], rows: deviationData.map((r) => [r.lambda ?? 0, ...GLASSES.map((g) => r[g.id] ?? "")]) }),
    },
    {
      id: 'records',
      title: k('chart.records'),
      data: recordData,
      caption: k('chart.recordsCaption'),
      render: (data: typeof recordData) =>
        data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, bottom: 36, left: 4 }}>
              <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" interval={0} angle={-20} textAnchor="end" height={60} {...axisProps(c)} />
              <YAxis width={52} label={{ value: k('axis.width'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
              <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 1)} cm`, k('axis.width')]} />
              <Bar dataKey="width" isAnimationActive={false}>
                {data.map((r, i) => (
                  <Cell key={i} fill={glassColor[r.glass as GlassId]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{k('chart.recordsEmpty')}</p>
        ),
      csv: () => ({ filename: 'edulab-prism-results', headers: ['glass', 'prism', 'screen_m', 'width_cm'], rows: d.records.map((r) => [r.glass, r.prism, r.screen, r.width]) }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'speed',
      title: k('f.speedTitle'),
      expression: (
        <>
          <V>v</V> = <Frac n={<V>c</V>} d={<V>n</V>} />
        </>
      ),
      substituted: (
        <>
          {k('colors.red')}: 300 000 / {fmt(d.nRed, 3)} = <b>{fmtInt(d.vRed)} km/s</b> · {k('colors.violet')}: 300 000 / {fmt(d.nViolet, 3)} = <b>{fmtInt(d.vViolet)} km/s</b>
        </>
      ),
      variables: [
        { symbol: <V>v</V>, name: k('f.v'), unit: 'km/s', value: `${fmtInt(d.vRed)} … ${fmtInt(d.vViolet)}` },
        { symbol: <V>c</V>, name: k('f.c'), unit: 'km/s', value: '300 000' },
        { symbol: <V>n</V>, name: k('f.n'), unit: '', value: `${fmt(d.nRed, 3)} … ${fmt(d.nViolet, 3)}`, effect: k('f.nEffect') },
      ],
      explanation: k('f.speedExplain'),
    },
    {
      id: 'width',
      title: k('f.widthTitle'),
      expression: (
        <>
          <V>s</V> ≈ <V>L</V> · (<V>δ</V>
          <Sub>{k('f.vSub')}</Sub> − <V>δ</V>
          <Sub>{k('f.rSub')}</Sub>)
        </>
      ),
      substituted:
        width !== null && d.full.spread !== null ? (
          <>
            {fmt(d.screen * 100, 0)} cm · {fmt(d.full.spread, 2)}° · π/180 = <b>{fmt(width, 1)} cm</b>
          </>
        ) : (
          <>{k('f.blocked')}</>
        ),
      variables: [
        { symbol: <V>s</V>, name: k('f.s'), unit: 'cm', value: width !== null ? fmt(width, 1) : '—' },
        { symbol: <V>L</V>, name: k('f.L'), unit: 'm', value: fmt(d.screen, 1) },
        { symbol: <><V>δ</V><Sub>{k('f.vSub')}</Sub> − <V>δ</V><Sub>{k('f.rSub')}</Sub></>, name: k('f.spread'), unit: '°', value: d.full.spread !== null ? fmt(d.full.spread, 2) : '—' },
      ],
      explanation: k('f.widthExplain'),
    },
  ]

  const hint = !d.lampOn
    ? k('hintOff')
    : blocked
      ? k('hintBlocked')
      : d.secondPrism
        ? k('hintSecond')
        : d.only
          ? k('hintFilter', { color: col(d.only) })
          : k('hintSpectrum', { width: fmt(width ?? 0, 1), order })

  const glassOptions = GLASSES.map((g) => ({ value: g.id, label: k(`glasses.${g.id}`) }))
  const prismOptions = PRISMS.map((p) => ({ value: p.id, label: k(`prisms.${p.id}`) }))
  const filterOptions = FILTERS.map((f) => ({ value: f, label: k(`filters.${f}`) }))

  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.prism')}</span>
        <Segmented label={k('p.prism')} value={d.prismId} onChange={(v: PrismId) => d.setPrismId(v)} options={prismOptions} />
      </div>
      <SelectField label={k('p.glass')} value={d.glassId} onChange={(v) => d.setGlassId(v as GlassId)} options={glassOptions} />
      <ParamSlider label={k('p.incidence')} value={d.incidence} min={20} max={80} step={1} unit="°" onChange={d.setIncidence} accent={accent} hint={k('p.incidenceHint')} />
      <Button variant="secondary" size="sm" className="self-start" onClick={d.bestAngle}>
        <Crosshair className="h-4 w-4" aria-hidden />
        {k('p.best')}
      </Button>
      <ParamSlider label={k('p.screen')} value={d.screen} min={0.5} max={2} step={0.1} unit="m" onChange={d.setScreen} accent={accent} hint={k('p.screenHint')} />
      <SelectField label={k('p.filter')} value={d.filter} onChange={(v) => d.setFilter(v as Filter)} options={filterOptions} />
      <Toggle label={k('p.second')} checked={d.secondPrism} onChange={d.setSecondPrism} description={k('p.secondHint')} />
      <Button variant="primary" size="sm" className="self-start" onClick={d.record} disabled={!d.canRecord}>
        <ClipboardCheck className="h-4 w-4" aria-hidden />
        {k('p.record')}
      </Button>
      <Hint tone={blocked ? 'warn' : d.lampOn ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0.9, 1.5, 2.4], target: [0.5, 0.35, -0.6] }}
      scene={
        <PrismScene
          glass={d.glass}
          apex={d.prism.apex}
          incidence={d.incidence}
          screen={d.screen}
          only={d.only}
          secondPrism={d.secondPrism}
          on={d.lampOn}
          widthLabel={blocked ? k('m.blocked') : d.secondPrism ? k('m.white') : `${k('m.width')}: ${fmt(d.only ? 0 : width ?? 0, 1)} cm`}
        />
      }
      fallback2D={<Prism2D apex={d.prism.apex} incidence={d.incidence} glass={d.glass} only={d.only} on={d.lampOn} label={`${fmt(width ?? 0, 1)} cm`} />}
      controls={{ running: d.running, onTogglePlay: d.togglePlay, onReset: d.reset, speed: 1, speeds: SPEEDS, onSpeed: () => {} }}
    />
  )

  const last = d.records[d.records.length - 1]
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['glass-prism', 'convex-lens']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          prism: choice(d.prismId, PRISMS.map((p) => p.id), d.setPrismId),
          glass: choice(d.glassId, GLASSES.map((g) => g.id), d.setGlassId),
          incidence: num(d.incidence, 20, 80, d.setIncidence),
          screen: num(d.screen, 0.5, 2, d.setScreen),
          filter: choice(d.filter, FILTERS, d.setFilter),
          second: bool(d.secondPrism, d.setSecondPrism),
        })
      }
      progressSettings={{ prism: d.prismId, glass: d.glassId, incidence: d.incidence, screen: d.screen, filter: d.filter, second: d.secondPrism }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.prism')} value={d.prismId} onChange={(v: PrismId) => d.setPrismId(v)} options={prismOptions} size="lg" />
          <div className="min-w-[260px] flex-1">
            <ParamSlider large label={k('p.incidence')} value={d.incidence} min={20} max={80} step={1} unit="°" onChange={d.setIncidence} accent={accent} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[4]]}
      tutorParams={[
        { label: k('p.prism'), value: k(`prisms.${d.prismId}`), unit: '' },
        { label: k('p.glass'), value: k(`glasses.${d.glassId}`), unit: '' },
        { label: k('p.incidence'), value: String(d.incidence), unit: '°' },
        { label: k('m.width'), value: width !== null ? fmt(width, 1) : '—', unit: 'cm' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(deviationData)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: d.running,
        togglePlay: d.togglePlay,
        reset: d.reset,
        increase: () => d.setIncidence(d.incidence + 2),
        decrease: () => d.setIncidence(d.incidence - 2),
      }}
      guide={{
        instructions: [1, 2, 3, 4, 5, 6].map((i) => k(`guide.step${i}`)),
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
              { id: 'observed', text: k('guide.observed', { order }) },
              { id: 'measured', text: last ? k('guide.measured', { count: d.records.length, glass: k(`glasses.${last.glass}`), prism: k(`prisms.${last.prism}`), width: fmt(last.width, 1) }) : k('guide.measuredNone') },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model', { times: FAN_EXAGGERATION }),
      }}
    />
  )
}

/** Top view of the prism with the colours fanning out (2D mode). */
function Prism2D({ apex, incidence, glass, only, on, label }: { apex: number; incidence: number; glass: { a: number; b: number }; only?: (typeof COLORS)[number]['id']; on: boolean; label: string }) {
  const geo = prismGeometry(glass, apex, incidence, 90, only)
  const P = (p: V2) => `${160 + p[0]},${150 - p[1]}`
  const rays = geo.rays.filter((r): r is NonNullable<typeof r> => r !== null)
  return (
    <svg viewBox="0 0 400 300" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={label}>
      <polygon points={geo.corners.map(P).join(' ')} fill="#9fd8e0" fillOpacity={0.35} stroke="currentColor" strokeOpacity={0.5} />
      {on && (
        <>
          <line x1={10} y1={150 - geo.entry[1]} x2={160 + geo.entry[0]} y2={150 - geo.entry[1]} stroke="currentColor" strokeWidth={3} />
          {rays.map((r) => {
            const a = Math.atan2(r.dir[1], r.dir[0])
            const mean = Math.atan2(rays[Math.floor(rays.length / 2)].dir[1], rays[Math.floor(rays.length / 2)].dir[0])
            const b = mean + (a - mean) * FAN_EXAGGERATION
            const end: V2 = [r.exit[0] + Math.cos(b) * 260, r.exit[1] + Math.sin(b) * 260]
            return (
              <g key={r.id}>
                <line x1={160 + geo.entry[0]} y1={150 - geo.entry[1]} x2={160 + r.exit[0]} y2={150 - r.exit[1]} stroke={r.rgb} strokeOpacity={0.6} />
                <line x1={160 + r.exit[0]} y1={150 - r.exit[1]} x2={160 + end[0]} y2={150 - end[1]} stroke={r.rgb} strokeWidth={2} />
              </g>
            )
          })}
        </>
      )}
      <text x={20} y={30} fontSize={16} fill="currentColor">
        {label}
      </text>
    </svg>
  )
}
