import { ClipboardCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CartesianGrid, ComposedChart, Legend, Line, LineChart, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../../components/lab/chartTheme'
import { ParamSlider, Segmented, type Measurement } from '../../../components/lab/controls'
import { ExperimentShell } from '../../../components/lab/ExperimentShell'
import { Frac, FormulaExplorer, V, type Formula } from '../../../components/lab/FormulaExplorer'
import { SceneViewport } from '../../../components/lab/SceneViewport'
import { Button } from '../../../components/ui/primitives'
import { findExperiment } from '../../../data/experiments'
import { BOARD_LOADS, BOARD_MASS, DYNAMOMETERS, frictionForce, LOAD_MASS, MU_SLIDING, RUBBER_K, type DynamometerType } from '../../../engines/grade6/dynamometer'
import { fmt, fmtInt } from '../../../lib/format'
import { applySharedSettings, choice, num } from '../../../lib/sharedSettings'
import { ConclusionList, Grade6Lesson, Hint } from '../shared/Grade6Lesson'
import { DynamometerScene, scaleLabels } from './DynamometerScene'
import { GRAVITY, MAX_LOADS, MAX_RUBBER_LOADS, SPEEDS, TASKS, useDynamometer, type Place, type Task } from './useDynamometer'

const ID = 'force-dynamometer'

export default function DynamometerExperiment() {
  const { t } = useTranslation()
  const d = useDynamometer()
  const c = useChartTheme()
  const experiment = findExperiment('physics', ID)!
  const accent = c.physics
  const k = (key: string, o?: Record<string, unknown>) => t(`exp.${ID}.${key}`, o)
  const massG = Math.round(d.massKg * 1000)
  const labels = scaleLabels(d.dyn)
  const divisionsBetween = d.dyn.max / (labels.length - 1) / d.dyn.division

  const friction = d.task === 'friction'
  const rubber = d.task === 'rubber'
  const maxLoads = rubber ? MAX_RUBBER_LOADS : MAX_LOADS
  const readingSub = d.over ? k('m.over') : friction ? (d.boardMoving ? (d.settled ? k('m.sliding') : k('m.starting')) : k('m.resting')) : d.settled ? k('m.settled') : k('m.moving')
  const frictionRows: Measurement[] = [
    { id: 'board', label: k('m.board'), value: fmt(d.boardMass, 1), unit: 'kg', sub: k('m.boardSub', { load: fmt(d.boardLoad, 1) }) },
    { id: 'reading', label: k('m.reading'), value: fmt(d.shown, 1), unit: 'N', tone: d.over ? 'warn' : 'accent', sub: readingSub },
    { id: 'friction', label: k('m.friction'), value: d.settled ? fmt(d.shown, 1) : '—', unit: d.settled ? 'N' : undefined, sub: k('m.frictionSub') },
    { id: 'stretch', label: k('m.stretch'), value: fmt(d.stretchCm, 1), unit: 'cm', sub: k('m.stretchSub') },
    { id: 'division', label: k('m.division'), value: fmt(d.dyn.division, 1), unit: 'N', sub: k('m.divisionSub', { max: d.dyn.max }) },
  ]
  const rubberRows: Measurement[] = [
    { id: 'mass', label: k('m.mass'), value: fmtInt(massG), unit: 'g', sub: k('m.loads', { count: d.loads }) },
    { id: 'reading', label: k('m.reading'), value: fmt(d.shown, 1), unit: 'N', tone: d.over ? 'warn' : 'accent', sub: k('m.elasticSub') },
    { id: 'rubberLength', label: k('m.rubberLength'), value: fmt(d.rubberLengthCm, 1), unit: 'cm', sub: d.folded ? k('m.foldedSub') : k('m.rubberSub') },
    { id: 'rubberStretch', label: k('m.rubberStretch'), value: fmt(d.rubberStretchCm, 1), unit: 'cm', sub: k('m.rubberStretchSub') },
    { id: 'division', label: k('m.division'), value: fmt(d.dyn.division, 1), unit: 'N', sub: k('m.divisionSub', { max: d.dyn.max }) },
  ]
  const weightRows: Measurement[] = [
    { id: 'mass', label: k('m.mass'), value: fmtInt(massG), unit: 'g', sub: k('m.loads', { count: d.loads }) },
    { id: 'reading', label: k('m.reading'), value: fmt(d.shown, 1), unit: 'N', tone: d.over ? 'warn' : 'accent', sub: d.over ? k('m.over') : d.settled ? k('m.settled') : k('m.moving') },
    { id: 'stretch', label: k('m.stretch'), value: fmt(d.stretchCm, 1), unit: 'cm', sub: k('m.stretchSub') },
    { id: 'division', label: k('m.division'), value: fmt(d.dyn.division, 1), unit: 'N', sub: k('m.divisionSub', { max: d.dyn.max }) },
    { id: 'weight', label: k('m.weight'), value: fmt(d.trueForce, 2), unit: 'N', sub: k('m.weightSub', { g: fmt(d.g, 2) }) },
  ]
  const measurements = friction ? frictionRows : rubber ? rubberRows : weightRows

  const ttip = tooltipProps(c)
  const lineData = Array.from({ length: MAX_LOADS + 1 }, (_, i) => ({ mass: Math.round(i * LOAD_MASS * 1000), earth: i * LOAD_MASS * GRAVITY.earth, moon: i * LOAD_MASS * GRAVITY.moon }))
  const charts: ChartDef<any>[] = [
    {
      id: 'live',
      title: k('chart.live'),
      data: d.windowData,
      caption: k('chart.liveCaption'),
      render: (data: typeof d.windowData) => (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.time'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} domain={[0, 'auto']} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.force'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} labelFormatter={(v) => `t = ${fmt(Number(v), 2)} s`} formatter={(v) => [`${fmt(Number(v), 2)} N`, k('axis.forceShort')]} />
            <Line dataKey="force" stroke={accent} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-dynamometer-live', headers: ['time_s', 'force_N'], rows: d.windowData.map((r) => [r.t, r.force]) }),
    },
    {
      id: 'forceMass',
      title: k('chart.forceMass'),
      data: d.records,
      caption: k('chart.forceMassCaption'),
      render: (data: typeof d.records) => (
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={lineData} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
            <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
            <XAxis dataKey="mass" type="number" domain={[0, 'dataMax']} label={{ value: k('axis.mass'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
            <YAxis width={52} label={{ value: k('axis.force'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
            <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 2)} N`, n]} labelFormatter={(v) => `${v} g`} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
            <Line dataKey="earth" name={k('chart.earthLine')} stroke={accent} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            <Line dataKey="moon" name={k('chart.moonLine')} stroke={c.accent2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            <Scatter data={data.filter((r) => r.place === 'earth')} dataKey="force" name={k('chart.earthPoints')} fill={accent} isAnimationActive={false} />
            <Scatter data={data.filter((r) => r.place === 'moon')} dataKey="force" name={k('chart.moonPoints')} fill={c.accent2} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      ),
      csv: () => ({ filename: 'edulab-dynamometer-results', headers: ['mass_g', 'reading_N', 'place'], rows: d.records.map((r) => [r.mass, r.force, r.place]) }),
    },
  ]
  const frictionLine = BOARD_LOADS.map((l) => ({ load: l, line: frictionForce(l, d.g) }))
  const frictionChart: ChartDef<any> = {
    id: 'frictionLoad',
    title: k('chart.frictionLoad'),
    data: d.frictionRecords,
    caption: k('chart.frictionLoadCaption'),
    render: (data: typeof d.frictionRecords) => (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={frictionLine} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="load" type="number" domain={[0, 2]} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.load'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
          <YAxis width={52} label={{ value: k('axis.friction'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
          <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 2)} N`, n]} labelFormatter={(v) => `${fmt(Number(v), 1)} kg`} />
          <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
          <Line dataKey="line" name={k('chart.frictionLine')} stroke={accent} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
          <Scatter data={data} dataKey="force" name={k('chart.yourPoints')} fill={c.accent2} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    ),
    csv: () => ({ filename: 'edulab-friction-results', headers: ['load_kg', 'friction_N'], rows: d.frictionRecords.map((r) => [r.load, r.force]) }),
  }
  const rubberLine = Array.from({ length: MAX_RUBBER_LOADS + 1 }, (_, i) => ({ force: i * LOAD_MASS * d.g, single: ((i * LOAD_MASS * d.g) / RUBBER_K) * 100, folded: ((i * LOAD_MASS * d.g) / (4 * RUBBER_K)) * 100 }))
  const rubberChart: ChartDef<any> = {
    id: 'rubberStretch',
    title: k('chart.rubber'),
    data: d.rubberRecords,
    caption: k('chart.rubberCaption'),
    render: (data: typeof d.rubberRecords) => (
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rubberLine} margin={{ top: 8, right: 16, bottom: 20, left: 4 }}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
          <XAxis dataKey="force" type="number" domain={[0, 'dataMax']} tickFormatter={(v) => fmt(v, 1)} label={{ value: k('axis.force'), position: 'insideBottom', offset: -10, fill: c.text, fontSize: 12 }} {...axisProps(c)} />
          <YAxis width={52} label={{ value: k('axis.stretch'), angle: -90, position: 'insideLeft', offset: 12, fill: c.text, fontSize: 12, style: { textAnchor: 'middle' } }} {...axisProps(c)} />
          <Tooltip {...ttip} formatter={(v, n) => [`${fmt(Number(v), 1)} cm`, n]} labelFormatter={(v) => `${fmt(Number(v), 1)} N`} />
          <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12, color: c.text }} />
          <Line dataKey="single" name={k('chart.rubberSingle')} stroke={accent} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
          <Line dataKey="folded" name={k('chart.rubberFolded')} stroke={c.accent2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
          <Scatter data={data.map((r) => ({ force: r.force, single: r.folded ? undefined : r.stretch, folded: r.folded ? r.stretch : undefined }))} dataKey={(r: { single?: number; folded?: number }) => r.single ?? r.folded} name={k('chart.yourPoints')} fill={c.text} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    ),
    csv: () => ({ filename: 'edulab-rubber-results', headers: ['force_N', 'stretch_cm', 'folded'], rows: d.rubberRecords.map((r) => [r.force, r.stretch, r.folded ? 1 : 0]) }),
  }
  const shownCharts = friction ? [charts[0], frictionChart] : rubber ? [charts[0], rubberChart] : charts

  const frictionFormula: Formula = {
    id: 'friction',
    title: k('f.frictionTitle'),
    expression: (
      <>
        <V>F</V> = <V>F</V>
        <sub>{k('f.frSub')}</sub>
      </>
    ),
    substituted: d.settled ? (
      <>
        {k('f.frictionNow')} <b>{fmt(d.shown, 1)} N</b>
      </>
    ) : (
      <>{k('f.frictionWait')}</>
    ),
    variables: [
      { symbol: <V>F</V>, name: k('f.Fpull'), unit: 'N', value: fmt(d.shown, 1) },
      { symbol: <><V>m</V></>, name: k('f.mBoard'), unit: 'kg', value: fmt(d.boardMass, 1) },
    ],
    explanation: k('f.frictionExplain', { mu: fmt(MU_SLIDING, 2), board: fmt(BOARD_MASS, 1) }),
  }
  const formulas: Formula[] = [
    ...(friction ? [frictionFormula] : []),
    {
      id: 'weight',
      title: k('f.weightTitle'),
      expression: (
        <>
          <V>F</V> = <V>m</V> · <V>g</V>
        </>
      ),
      substituted: (
        <>
          {fmt(d.massKg, 3)} kg · {fmt(d.g, 2)} N/kg = <b>{fmt(d.trueForce, 2)} N</b>
        </>
      ),
      variables: [
        { symbol: <V>F</V>, name: k('f.F'), unit: 'N', value: fmt(d.trueForce, 2) },
        { symbol: <V>m</V>, name: k('f.m'), unit: 'kg', value: fmt(d.massKg, 3) },
        { symbol: <V>g</V>, name: k('f.g'), unit: 'N/kg', value: fmt(d.g, 2), effect: k('f.gEffect') },
      ],
      explanation: k('f.weightExplain'),
    },
    {
      id: 'division',
      title: k('f.divisionTitle'),
      expression: (
        <>
          <V>c</V> = <Frac n={<><V>F</V>₂ − <V>F</V>₁</>} d={<V>n</V>} />
        </>
      ),
      substituted: (
        <>
          ({labels[1]} N − 0 N) / {fmtInt(divisionsBetween)} = <b>{fmt(d.dyn.division, 1)} N</b>
        </>
      ),
      variables: [
        { symbol: <V>c</V>, name: k('f.c'), unit: 'N', value: fmt(d.dyn.division, 1) },
        { symbol: <><V>F</V>₁, <V>F</V>₂</>, name: k('f.F12'), unit: 'N', value: `0, ${labels[1]}` },
        { symbol: <V>n</V>, name: k('f.n'), unit: '', value: fmtInt(divisionsBetween) },
      ],
      explanation: k('f.divisionExplain'),
    },
  ]

  const placeOptions = (['earth', 'moon'] as Place[]).map((p) => ({ value: p, label: k(`places.${p}`) }))
  const dynOptions = DYNAMOMETERS.map((x) => ({ value: x.id, label: k(`dyns.${x.id}`) }))
  const taskOptions = TASKS.map((x) => ({ value: x, label: k(`tasks.${x}`) }))
  const loadControl = friction ? (
    <ParamSlider label={k('p.boardLoad')} value={d.boardLoad} min={0} max={2} step={0.5} unit="kg" onChange={d.setBoardLoad} accent={accent} hint={k('p.boardLoadHint')} />
  ) : (
    <ParamSlider label={k('p.loads')} value={d.loads} min={0} max={maxLoads} step={1} onChange={d.setLoads} accent={accent} hint={k(rubber ? 'p.rubberLoadsHint' : 'p.loadsHint')} />
  )
  const hint = d.over
    ? k('hintOver')
    : friction
      ? d.settled
        ? k('hintFriction', { value: fmt(d.shown, 1) })
        : k('hintFrictionWait')
      : d.settled
        ? k(rubber ? 'hintRubber' : 'hintRead', { value: fmt(d.shown, 1), stretch: fmt(d.rubberStretchCm, 1) })
        : k('hintWait')
  const controls = (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.task')}</span>
        <Segmented label={k('p.task')} value={d.task} onChange={(v: Task) => d.setTask(v)} options={taskOptions} />
      </div>
      {loadControl}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">{k('p.dyn')}</span>
        <Segmented label={k('p.dyn')} value={d.dynId} onChange={(v) => d.setDyn(v as DynamometerType['id'])} options={dynOptions} />
      </div>
      {d.task === 'weight' && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink">{k('p.place')}</span>
          <Segmented label={k('p.place')} value={d.place} onChange={(v) => d.setPlace(v)} options={placeOptions} />
        </div>
      )}
      {rubber && (
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={d.folded} onChange={(e) => d.setFolded(e.target.checked)} className="h-4 w-4 accent-current" />
          {k('p.folded')}
        </label>
      )}
      <Button variant="primary" size="sm" className="self-start" onClick={d.record} disabled={!d.settled || d.over}>
        <ClipboardCheck className="h-4 w-4" aria-hidden />
        {k('p.record')}
      </Button>
      <Hint tone={d.over ? 'warn' : d.settled ? 'ok' : 'info'}>{hint}</Hint>
    </>
  )

  const viewport = (large: boolean) => (
    <SceneViewport
      key={friction ? 'friction' : 'stand'}
      large={large}
      className={large ? 'h-full' : 'h-[420px] sm:h-[480px]'}
      camera={friction ? { position: [-0.2, 1.3, 2.6], target: [-0.3, 0.2, 0] } : { position: [0.3, 2.3, 4.3], target: [0, 1.75, 0] }}
      scene={
        <DynamometerScene
          key={friction ? 'friction' : 'stand'}
          spring={d.spring}
          pull={d.pull}
          dyn={d.dyn}
          loads={d.loads}
          label={`${fmt(d.shown, 1)} N`}
          place={friction ? k('tasks.friction') : rubber ? k('tasks.rubber') : k(`places.${d.place}`)}
          task={d.task}
          boardLoad={d.boardLoad}
          folded={d.folded}
        />
      }
      fallback2D={<Dynamometer2D fraction={d.fraction} labels={labels} loads={friction ? 0 : d.loads} reading={`${fmt(d.shown, 1)} N`} />}
      controls={{ running: d.running, onTogglePlay: d.togglePlay, onReset: d.reset, speed: d.speed, speeds: SPEEDS, onSpeed: d.setSpeed }}
    />
  )

  const earth = d.records.filter((r) => r.place === 'earth')
  return (
    <ExperimentShell
      experiment={experiment}
      lesson={<Grade6Lesson experimentId={ID} equipment={['dynamometer', 'spring']} />}
      applySettings={(s) =>
        applySharedSettings(s, {
          task: choice(d.task, TASKS, d.setTask),
          loads: num(d.loads, 0, MAX_LOADS, d.setLoads),
          boardLoad: num(d.boardLoad, 0, 2, d.setBoardLoad),
          dyn: choice(d.dynId, DYNAMOMETERS.map((x) => x.id), d.setDyn),
          place: choice(d.place, ['earth', 'moon'] as Place[], d.setPlace),
        })
      }
      progressSettings={{ task: d.task, loads: d.loads, boardLoad: d.boardLoad, dyn: d.dynId, place: d.place }}
      viewport={viewport}
      controls={controls}
      presenterControls={
        <>
          <Segmented label={k('p.task')} value={d.task} onChange={(v: Task) => d.setTask(v)} options={taskOptions} size="lg" />
          <div className="min-w-[260px] flex-1">
            {friction ? (
              <ParamSlider large label={k('p.boardLoad')} value={d.boardLoad} min={0} max={2} step={0.5} unit="kg" onChange={d.setBoardLoad} accent={accent} />
            ) : (
              <ParamSlider large label={k('p.loads')} value={d.loads} min={0} max={maxLoads} step={1} onChange={d.setLoads} accent={accent} />
            )}
          </div>
        </>
      }
      measurements={measurements}
      presenterMeasurements={measurements.slice(0, 4)}
      tutorParams={[
        { label: k('p.task'), value: k(`tasks.${d.task}`), unit: '' },
        friction ? { label: k('p.boardLoad'), value: fmt(d.boardLoad, 1), unit: 'kg' } : { label: k('p.loads'), value: String(d.loads), unit: '' },
        { label: k('m.reading'), value: fmt(d.shown, 1), unit: 'N' },
        { label: k('p.place'), value: k(`places.${d.place}`), unit: '' },
      ]}
      charts={<ChartTabs key={d.task} charts={shownCharts} />}
      presenterChart={charts[0].render(d.windowData)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{
        running: d.running,
        togglePlay: d.togglePlay,
        reset: d.reset,
        increase: () => (friction ? d.setBoardLoad(d.boardLoad + 0.5) : d.setLoads(d.loads + 1)),
        decrease: () => (friction ? d.setBoardLoad(d.boardLoad - 0.5) : d.setLoads(d.loads - 1)),
      }}
      guide={{
        instructions: [1, 2, 3, 4, 5, 6, 7].map((i) => k(`guide.step${i}`)),
        science: (
          <>
            <p>{k('guide.science1')}</p>
            <p>{k('guide.science2')}</p>
            <p>{k('guide.science3')}</p>
            <p>{k('guide.science4')}</p>
          </>
        ),
        conclusions: (
          <ConclusionList
            items={[
              { id: 'happened', text: k('guide.happened') },
              { id: 'observed', text: k('guide.observed') },
              {
                id: 'measured',
                text:
                  d.frictionRecords.length >= 2
                    ? k('guide.measuredFriction', { count: d.frictionRecords.length, first: fmt(d.frictionRecords[0].force, 1), last: fmt(d.frictionRecords[d.frictionRecords.length - 1].force, 1) })
                    : earth.length >= 2
                      ? k('guide.measured', { count: earth.length, last: fmt(earth[earth.length - 1].force, 1), mass: earth[earth.length - 1].mass })
                      : k('guide.measuredNone'),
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

function Dynamometer2D({ fraction, labels, loads, reading }: { fraction: number; labels: string[]; loads: number; reading: string }) {
  const top = 50
  const len = 200
  const py = top + Math.min(1.05, fraction) * len
  return (
    <svg viewBox="0 0 300 400" className="h-full max-h-[420px] w-full text-ink" role="img" aria-label={reading}>
      <rect x={110} y={30} width={80} height={250} rx={6} fill="currentColor" opacity={0.15} />
      {labels.map((l, i) => {
        const y = top + (i / (labels.length - 1)) * len
        return (
          <g key={l}>
            <line x1={160} x2={185} y1={y} y2={y} stroke="currentColor" strokeWidth={2} />
            <text x={195} y={y + 5} fontSize={14} fill="currentColor">
              {l}
            </text>
          </g>
        )
      })}
      <path d={`M150 30 ${Array.from({ length: 12 }, (_, i) => `L${i % 2 ? 140 : 160} ${30 + ((py - 30) * (i + 1)) / 12}`).join(' ')}`} fill="none" stroke="currentColor" strokeWidth={2} />
      <rect x={135} y={py - 3} width={40} height={6} fill="#e5484d" />
      <line x1={150} x2={150} y1={py} y2={py + 60} stroke="currentColor" strokeWidth={2} />
      {Array.from({ length: loads }, (_, i) => (
        <rect key={i} x={135} y={py + 60 + i * 16} width={30} height={14} rx={2} fill="#4361ee" />
      ))}
      <text x={20} y={60} fontSize={20} fill="currentColor">
        {reading}
      </text>
    </svg>
  )
}
