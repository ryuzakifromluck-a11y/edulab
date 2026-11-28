import { ClipboardCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { FormulaExplorer, Sub, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { armLength, HOLES, MAX_LOADS, moment, sideForce } from '../../../engines/grade6/lever'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { LeverScene } from './LeverScene'
import { SPEEDS, useLever } from './useLever'

const ID = 'lever-equilibrium'
const cm = (m: number) => fmtInt(m * 100)

export default function LeverExperiment() {
  const { t } = useTranslation()
  const L = useLever()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)

  const state = L.balanced ? k('m.balanced') : L.M1 > L.M2 ? k('m.leftDown') : k('m.rightDown')
  const measurements: Measurement[] = [
    { id: 'M1', label: k('m.M1'), value: fmt(L.M1, 2), unit: 'N·m', sub: k('m.side', { F: L.F1, l: cm(L.l1) }) },
    { id: 'M2', label: k('m.M2'), value: fmt(L.M2, 2), unit: 'N·m', sub: k('m.side', { F: L.F2, l: cm(L.l2) }) },
    { id: 'state', label: k('m.state'), value: state, tone: L.balanced ? 'accent' : 'default' },
    {
      id: 'ratio',
      label: k('m.ratio'),
      value: L.F2 > 0 && L.l1 > 0 ? `${fmt(L.F1 / L.F2, 2)} / ${fmt(L.l2 / L.l1, 2)}` : '—',
      sub: k('m.ratioSub'),
    },
    { id: 'records', label: k('m.records'), value: String(L.records.length), sub: k('m.recordsSub') },
  ]

  const ttip = tooltipProps(c)
  const momentsData = [
    { id: 'left', name: k('chart.left'), M: L.M1 },
    { id: 'right', name: k('chart.right'), M: L.M2 },
  ]
  const recordsData = L.records.map((r, i) => ({ name: `${i + 1}`, M1: moment(r.left), M2: moment(r.right) }))
  const charts: ChartDef<any>[] = [
    {
      id: 'moments',
      title: k('chart.moments'),
      data: momentsData,
      caption: k('chart.momentsCaption'),
      render: (data: typeof momentsData) => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="name" {...axisProps(c)} />
            <YAxis width={52} domain={[0, 'auto']} tickFormatter={(v) => fmt(v, 2)} label={{ value: k('axis.moment'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v) => [`${fmt(Number(v), 2)} N·m`, k('axis.momentShort')]} />
            <Bar dataKey="M" isAnimationActive={false}>
              {data.map((d) => (
                <Cell key={d.id} fill={d.id === 'left' ? accent : c.accent2} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-lever-moments', headers: ['side', 'moment_Nm'], rows: momentsData.map((d) => [d.id, d.M]) }),
    },
    {
      id: 'records',
      title: k('chart.records'),
      data: recordsData,
      caption: k('chart.recordsCaption'),
      render: (data: typeof recordsData) =>
        data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
              <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" label={{ value: k('axis.try'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
              <YAxis width={52} tickFormatter={(v) => fmt(v, 2)} label={{ value: k('axis.moment'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
              <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 2)} N·m`, n]} />
              <Bar dataKey="M1" name={k('chart.left')} fill={accent} isAnimationActive={false} />
              <Bar dataKey="M2" name={k('chart.right')} fill={c.accent2} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted">{k('chart.recordsEmpty')}</p>
        ),
      csv: () => ({
        filename: 'edulab-lever-results',
        headers: ['F1_N', 'l1_m', 'F2_N', 'l2_m', 'M1_Nm', 'M2_Nm'],
        rows: L.records.map((r) => [sideForce(r.left), armLength(r.left.hole), sideForce(r.right), armLength(r.right.hole), moment(r.left), moment(r.right)]),
      }),
    },
  ]

  const formulas: Formula[] = [
    {
      id: 'rule',
      title: k('f.ruleTitle'),
      expression: (
        <>
          <V>F</V><Sub>1</Sub> · <V>l</V><Sub>1</Sub> = <V>F</V><Sub>2</Sub> · <V>l</V><Sub>2</Sub>
        </>
      ),
      substituted: (
        <>
          {L.F1} N · {fmt(L.l1, 2)} m {L.balanced ? '=' : L.M1 > L.M2 ? '>' : '<'} {L.F2} N · {fmt(L.l2, 2)} m
        </>
      ),
      variables: [
        { symbol: <><V>F</V><Sub>1</Sub></>, name: k('f.F1'), unit: 'N', value: String(L.F1) },
        { symbol: <><V>l</V><Sub>1</Sub></>, name: k('f.l1'), unit: 'm', value: fmt(L.l1, 2) },
        { symbol: <><V>F</V><Sub>2</Sub></>, name: k('f.F2'), unit: 'N', value: String(L.F2) },
        { symbol: <><V>l</V><Sub>2</Sub></>, name: k('f.l2'), unit: 'm', value: fmt(L.l2, 2) },
      ],
      explanation: k('f.ruleExplain'),
    },
    {
      id: 'moment',
      title: k('f.momentTitle'),
      expression: (
        <>
          <V>M</V> = <V>F</V> · <V>l</V>
        </>
      ),
      substituted: (
        <>
          {L.F1} N · {fmt(L.l1, 2)} m = <b>{fmt(L.M1, 2)} N·m</b>
        </>
      ),
      variables: [
        { symbol: <V>M</V>, name: k('f.M'), unit: 'N·m', value: fmt(L.M1, 2) },
        { symbol: <V>F</V>, name: k('f.F'), unit: 'N', value: String(L.F1) },
        { symbol: <V>l</V>, name: k('f.l'), unit: 'm', value: fmt(L.l1, 2), effect: k('f.lEffect') },
      ],
      explanation: k('f.momentExplain'),
    },
  ]

  const sliders = (large = false) => (
    <>
      <ParamSlider large={large} label={k('p.leftLoads')} value={L.left.loads} min={0} max={MAX_LOADS} step={1} unit="N" onChange={(v) => L.setLeft({ loads: v })} accent={accent} />
      <ParamSlider large={large} label={k('p.leftHole')} value={L.left.hole} min={1} max={HOLES} step={1} onChange={(v) => L.setLeft({ hole: v })} accent={accent} hint={large ? undefined : k('p.holeHint', { cm: cm(L.l1) })} />
      <ParamSlider large={large} label={k('p.rightLoads')} value={L.right.loads} min={0} max={MAX_LOADS} step={1} unit="N" onChange={(v) => L.setRight({ loads: v })} accent={c.accent2} />
      <ParamSlider large={large} label={k('p.rightHole')} value={L.right.hole} min={1} max={HOLES} step={1} onChange={(v) => L.setRight({ hole: v })} accent={c.accent2} hint={large ? undefined : k('p.holeHint', { cm: cm(L.l2) })} />
    </>
  )

  const hint = L.balanced ? k('hintBalanced', { m: fmt(L.M1, 2) }) : L.M1 > L.M2 ? k('hintLeft') : k('hintRight')
  const controls = (
    <>
      {sliders()}
      <Button variant="primary" size="sm" className="self-start" onClick={L.record} disabled={!L.canRecord}>
        <ClipboardCheck className="h-4 w-4" aria-hidden />
        {k('p.record')}
      </Button>
      <Hint tone={L.balanced ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={{ position: [0, 1.7, 3.6], target: [0, 1.3, 0] }}
      scene={<LeverScene motion={L.motion} left={L.left} right={L.right} labels={{ left: `${fmt(L.M1, 2)} N·m`, right: `${fmt(L.M2, 2)} N·m` }} />}
      fallback2D={<Lever2D tilt={L.tilt} left={L.left} right={L.right} />}
      controls={{ running: L.running, onTogglePlay: L.togglePlay, onReset: L.reset, speed: L.speed, speeds: SPEEDS, onSpeed: L.setSpeed }}
    />
  )

  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['lever', 'dynamometer', 'pulley']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          leftLoads: num(L.left.loads, 0, MAX_LOADS, (v) => L.setLeft({ loads: Math.round(v) })),
          leftHole: num(L.left.hole, 1, HOLES, (v) => L.setLeft({ hole: Math.round(v) })),
          rightLoads: num(L.right.loads, 0, MAX_LOADS, (v) => L.setRight({ loads: Math.round(v) })),
          rightHole: num(L.right.hole, 1, HOLES, (v) => L.setRight({ hole: Math.round(v) })),
        })
      }
      progressSettings={{ leftLoads: L.left.loads, leftHole: L.left.hole, rightLoads: L.right.loads, rightHole: L.right.hole }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <div className="min-w-[200px] flex-1">
            <ParamSlider large label={k('p.rightLoads')} value={L.right.loads} min={0} max={MAX_LOADS} step={1} unit="N" onChange={(v) => L.setRight({ loads: v })} accent={c.accent2} />
          </div>
          <div className="min-w-[200px] flex-1">
            <ParamSlider large label={k('p.rightHole')} value={L.right.hole} min={1} max={HOLES} step={1} onChange={(v) => L.setRight({ hole: v })} accent={c.accent2} />
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={[measurements[0], measurements[1], measurements[2], measurements[3]]}
      tutorParams={[
        { label: k('p.leftLoads'), value: String(L.left.loads), unit: 'N' },
        { label: k('p.leftHole'), value: String(L.left.hole), unit: '' },
        { label: k('p.rightLoads'), value: String(L.right.loads), unit: 'N' },
        { label: k('p.rightHole'), value: String(L.right.hole), unit: '' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(momentsData)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: L.running,
        togglePlay: L.togglePlay,
        reset: L.reset,
        increase: () => L.setRight({ hole: Math.min(HOLES, L.right.hole + 1) }),
        decrease: () => L.setRight({ hole: Math.max(1, L.right.hole - 1) }),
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
              { id: 'measured', text: L.records.length ? k('guide.measured', { count: L.records.length }) : k('guide.measuredNone') },
              { id: 'learned', text: k('guide.learned') },
            ]}
          />
        ),
        model: k('guide.model'),
      }}
    />
  )
}

function Lever2D({ tilt, left, right }: { tilt: number; left: { loads: number; hole: number }; right: { loads: number; hole: number } }) {
  const a = (tilt * Math.PI) / 180
  const step = 20
  const at = (side: -1 | 1, n: number) => [200 + side * n * step * Math.cos(a), 100 + side * n * step * Math.sin(a) * -1] as const
  const [lx, ly] = at(-1, HOLES + 0.6)
  const [rx, ry] = at(1, HOLES + 0.6)
  const stack = (side: -1 | 1, s: { loads: number; hole: number }, color: string) => {
    if (!s.loads) return null
    const [x, y] = at(side, s.hole)
    return (
      <g>
        <line x1={x} y1={y} x2={x} y2={y + 14} stroke="currentColor" />
        {Array.from({ length: s.loads }, (_, i) => (
          <rect key={i} x={x - 7} y={y + 14 + i * 13} width={14} height={11} rx={2} fill={color} />
        ))}
      </g>
    )
  }
  return (
    <svg viewBox="0 0 400 260" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={`${left.loads} N · ${left.hole} | ${right.loads} N · ${right.hole}`}>
      <rect x={196} y={100} width={8} height={150} fill="currentColor" opacity={0.4} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="currentColor" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
      <circle cx={200} cy={100} r={5} fill="#e5484d" />
      {stack(-1, left, '#4361ee')}
      {stack(1, right, '#b45309')}
    </svg>
  )
}
