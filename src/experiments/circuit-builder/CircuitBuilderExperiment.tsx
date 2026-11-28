import { clsx } from 'clsx'
import { AlertTriangle, CheckCircle2, Eraser, Maximize2, Minimize2, RotateCcw, RotateCw, Trash2 } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTabs, type ChartDef } from '../../components/lab/ChartTabs'
import { axisProps, tooltipProps, useChartTheme } from '../../components/lab/chartTheme'
import { ParamSlider, Toggle, type Measurement } from '../../components/lab/controls'
import { ExperimentShell } from '../../components/lab/ExperimentShell'
import { FormulaExplorer, Sub, V, type Formula } from '../../components/lab/FormulaExplorer'
import { Button, IconButton } from '../../components/ui/primitives'
import { findExperiment } from '../../data/experiments'
import { bulbResistance, DEFAULTS, LIMITS, type CircuitWarning, type ComponentKind } from '../../engines/circuitBuilder'
import { announce } from '../../lib/announce'
import { fmt, fmtSig } from '../../lib/format'
import { useFullscreen } from '../../lib/hooks'
import { CHART_MARGIN, axisLabels } from '../shared/lab'
import { CircuitCanvas, PaletteIcon } from './CircuitCanvas'
import { PART_MIME, partReading, partValue, useTerminalName } from './labels'
import { KINDS, MAX_PARTS, type Part } from './model'
import { useCircuitBuilder, type CircuitBuilderController } from './useCircuitBuilder'

const P = 'exp.circuitBuilder'

export default function CircuitBuilderExperiment() {
  const { t } = useTranslation()
  const ctl = useCircuitBuilder()
  const c = useChartTheme()
  const experiment = findExperiment('physics', 'circuit-builder')!
  const accent = c.physics
  const L = axisLabels(c)
  const ttip = tooltipProps(c)
  const { solution, parts } = ctl

  const batteries = parts.filter((p) => p.kind === 'battery')
  const meters = parts.filter((p) => p.kind === 'ammeter' || p.kind === 'voltmeter')
  const battery = batteries[0]
  const batteryRes = battery ? solution.components[battery.id] : undefined
  // A battery delivering energy has a negative signed current (it leaves the + terminal).
  const sourceCurrent = batteryRes ? Math.abs(batteryRes.current) : 0
  const deliveredPower = batteries.reduce((s, b) => s + Math.max(0, -(solution.components[b.id]?.power ?? 0)), 0)
  const problems = solution.warnings.filter((w) => w.kind !== 'noCurrent')
  const status = statusText(t, solution.warnings, solution.ok)

  const measurements: Measurement[] = [
    {
      id: 'current',
      label: t(`${P}.m.current`),
      value: battery && solution.ok ? fmtSig(sourceCurrent, 3) : '—',
      unit: 'A',
      tone: 'accent',
      sub: battery ? (sourceCurrent > 0 ? `${fmt(sourceCurrent * 1000, 0)} mA` : t(`${P}.m.noCurrent`)) : t(`${P}.m.noBattery`),
    },
    {
      id: 'terminal',
      label: t(`${P}.m.terminal`),
      value: battery && solution.ok ? fmt(Math.abs(batteryRes?.voltage ?? 0), 2) : '—',
      unit: 'V',
      sub: battery ? t(`${P}.m.emf`, { value: fmt(battery.emf ?? 0, 1) }) : undefined,
    },
    { id: 'power', label: t(`${P}.m.power`), value: solution.ok ? fmtSig(deliveredPower, 3) : '—', unit: 'W' },
    { id: 'parts', label: t(`${P}.m.parts`), value: String(parts.length), sub: t(`${P}.m.wires`, { count: ctl.wires.length }) },
    { id: 'status', label: t(`${P}.m.status`), value: status.short, tone: problems.length ? 'warn' : 'default' },
    ...meters.map<Measurement>((m) => {
      const r = solution.components[m.id]
      const amm = m.kind === 'ammeter'
      return {
        id: m.id,
        label: t(amm ? `${P}.m.ammeter` : `${P}.m.voltmeter`, { name: m.label }),
        value: !r || !solution.ok ? '—' : r.indeterminate ? '?' : amm ? fmtSig(Math.abs(r.current), 3) : fmt(Math.abs(r.voltage), 2),
        unit: amm ? 'A' : 'V',
      }
    }),
  ]

  const bars = useMemo(
    () =>
      parts
        .filter((p) => p.kind !== 'voltmeter')
        .map((p) => {
          const r = solution.components[p.id]
          return { name: p.label, current: Math.abs(r?.current ?? 0), voltage: Math.abs(r?.voltage ?? 0), power: Math.abs(r?.power ?? 0) }
        }),
    [parts, solution],
  )

  const barChart = (key: 'current' | 'voltage', unit: string, axis: string, color: string) => (d: typeof bars) => (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={d} margin={CHART_MARGIN}>
        <CartesianGrid stroke={c.grid} strokeDasharray="3 3" />
        <XAxis dataKey="name" interval={0} {...axisProps(c)} />
        <YAxis width={56} tickFormatter={(v) => fmtSig(Number(v), 2)} label={L.y(axis)} {...axisProps(c)} />
        <Tooltip {...ttip} formatter={(v) => [`${fmtSig(Number(v), 3)} ${unit}`, axis]} />
        <Bar dataKey={key} fill={color} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )

  const charts: ChartDef<typeof bars>[] = [
    {
      id: 'current',
      title: t(`${P}.chart.current`),
      data: bars,
      caption: t(`${P}.chart.currentCaption`),
      render: barChart('current', 'A', t(`${P}.axis.current`), accent),
      csv: () => ({ filename: 'edulab-circuit-builder', headers: ['component', 'current_A', 'voltage_V', 'power_W'], rows: bars.map((b) => [b.name, b.current, b.voltage, b.power]) }),
    },
    {
      id: 'voltage',
      title: t(`${P}.chart.voltage`),
      data: bars,
      caption: t(`${P}.chart.voltageCaption`),
      render: barChart('voltage', 'V', t(`${P}.axis.voltage`), c.accent2),
      csv: () => ({ filename: 'edulab-circuit-builder', headers: ['component', 'current_A', 'voltage_V', 'power_W'], rows: bars.map((b) => [b.name, b.current, b.voltage, b.power]) }),
    },
  ]

  // Formulas use the selected resistor or bulb (else the first one) and the first battery.
  const sel = ctl.selection?.type === 'part' ? parts.find((p) => p.id === ctl.selection!.id) : undefined
  const load = sel && (sel.kind === 'resistor' || sel.kind === 'bulb') ? sel : parts.find((p) => p.kind === 'resistor' || p.kind === 'bulb')
  const loadRes = load ? solution.components[load.id] : undefined
  const loadR = load ? (load.kind === 'bulb' ? bulbResistance(load.ratedVoltage ?? 0, load.ratedPower ?? 1) : load.resistance ?? 0) : 0
  const lI = Math.abs(loadRes?.current ?? 0)
  const lV = Math.abs(loadRes?.voltage ?? 0)
  const emf = battery?.emf ?? 0
  const rInt = battery?.internalResistance ?? 0
  const none = t(`${P}.f.none`)

  const formulas: Formula[] = [
    {
      id: 'ohm',
      title: 'I = V / R',
      expression: (
        <>
          <V>I</V> = <V>V</V> / <V>R</V>
        </>
      ),
      substituted: load ? (
        <>
          {load.label}: {fmt(lV, 2)} V / {fmtSig(loadR, 3)} Ω = <b>{fmtSig(lI, 3)} A</b>
        </>
      ) : (
        <>{none}</>
      ),
      variables: [
        { symbol: <V>I</V>, name: t(`${P}.f.I`), unit: 'A', value: fmtSig(lI, 3) },
        { symbol: <V>V</V>, name: t(`${P}.f.V`), unit: 'V', value: fmt(lV, 2) },
        { symbol: <V>R</V>, name: t(`${P}.f.R`), unit: 'Ω', value: fmtSig(loadR, 3) },
      ],
      explanation: t(`${P}.f.ohmExplain`),
    },
    {
      id: 'power',
      title: 'P = V I',
      expression: (
        <>
          <V>P</V> = <V>V</V> · <V>I</V>
        </>
      ),
      substituted: load ? (
        <>
          {load.label}: {fmt(lV, 2)} V × {fmtSig(lI, 3)} A = <b>{fmtSig(lV * lI, 3)} W</b>
        </>
      ) : (
        <>{none}</>
      ),
      variables: [
        { symbol: <V>P</V>, name: t(`${P}.f.P`), unit: 'W', value: fmtSig(Math.abs(loadRes?.power ?? 0), 3) },
        { symbol: <V>V</V>, name: t(`${P}.f.V`), unit: 'V', value: fmt(lV, 2) },
        { symbol: <V>I</V>, name: t(`${P}.f.I`), unit: 'A', value: fmtSig(lI, 3) },
      ],
      explanation: t(`${P}.f.powerExplain`),
    },
    {
      id: 'terminal',
      title: 'U = ℰ − I r',
      expression: (
        <>
          <V>U</V> = ℰ − <V>I</V> · <V>r</V>
        </>
      ),
      substituted: battery ? (
        <>
          {fmt(emf, 1)} V − {fmtSig(sourceCurrent, 3)} A × {fmt(rInt, 1)} Ω = <b>{fmt(emf - sourceCurrent * rInt, 2)} V</b>
        </>
      ) : (
        <>{none}</>
      ),
      variables: [
        { symbol: <V>U</V>, name: t(`${P}.f.U`), unit: 'V', value: fmt(Math.abs(batteryRes?.voltage ?? 0), 2) },
        { symbol: <>ℰ</>, name: t(`${P}.f.emf`), unit: 'V', value: fmt(emf, 1) },
        {
          symbol: (
            <>
              <V>r</V>
              <Sub>int</Sub>
            </>
          ),
          name: t(`${P}.f.r`),
          unit: 'Ω',
          value: fmt(rInt, 1),
        },
      ],
      explanation: t(`${P}.f.terminalExplain`),
    },
  ]

  const controls = <Inspector ctl={ctl} />

  const presenterControls = (
    <>
      {parts
        .filter((p) => p.kind === 'switch')
        .map((p) => (
          <Button key={p.id} size="lg" variant={p.closed ? 'primary' : 'secondary'} aria-pressed={!!p.closed} onClick={() => ctl.toggleSwitch(p.id)}>
            {p.label}: {p.closed ? t(`${P}.closed`) : t(`${P}.open`)}
          </Button>
        ))}
      <Button size="lg" variant="secondary" onClick={ctl.reset}>
        <RotateCcw className="h-5 w-5" aria-hidden />
        {t(`${P}.resetBoard`)}
      </Button>
    </>
  )

  const viewport = (large: boolean) => <Board ctl={ctl} large={large} problems={problems} />

  return (
    <ExperimentShell
      experiment={experiment}
      progressSettings={{ parts: parts.length, wires: ctl.wires.length }}
      viewport={viewport}
      controls={controls}
      presenterControls={presenterControls}
      measurements={measurements}
      presenterMeasurements={measurements.slice(0, 4)}
      tutorParams={[
        { label: 'Components', value: parts.map((p) => `${p.label} ${p.kind}${partValue(p) ? ` (${partValue(p)})` : ''}${p.kind === 'switch' ? (p.closed ? ' closed' : ' open') : ''}`).join('; ') || 'none' },
        { label: 'Readings', value: parts.map((p) => `${p.label}: ${partReading(p, solution.components[p.id])}`).join('; ') || 'none' },
        { label: 'Warnings', value: solution.warnings.map((w) => w.kind).join(', ') || 'none' },
      ]}
      charts={<ChartTabs charts={charts} />}
      presenterChart={charts[0].render(charts[0].data)}
      formula={<FormulaExplorer formulas={formulas} />}
      keys={{ reset: ctl.reset }}
      guide={{
        instructions: [1, 2, 3, 4, 5].map((i) => t(`${P}.guide.step${i}`)),
        science: (
          <>
            <p>{t(`${P}.guide.science1`)}</p>
            <p>{t(`${P}.guide.science2`)}</p>
            <p>
              <Trans i18nKey={`${P}.guide.science3`} components={{ b: <b className="text-ink" /> }} />
            </p>
          </>
        ),
        conclusions: (
          <>
            <p>{t(`${P}.guide.conclusion1`)}</p>
            <p>{t(`${P}.guide.conclusion2`)}</p>
            <p>{t(`${P}.guide.conclusion3`)}</p>
          </>
        ),
        model: t(`${P}.guide.model`),
      }}
    />
  )

}

function Board({ ctl, large, problems }: { ctl: CircuitBuilderController; large: boolean; problems: CircuitWarning[] }) {
  const { t } = useTranslation()
  const kindName = (k: ComponentKind) => t(`${P}.kinds.${k}`)
  const ref = useRef<HTMLDivElement>(null)
  const { isFullscreen, toggle, supported } = useFullscreen(ref)
  const termName = useTerminalName(ctl.parts)
  const full = ctl.parts.length >= MAX_PARTS
  return (
    <div ref={ref} className={clsx('relative flex flex-col overflow-hidden rounded-2xl border border-line bg-canvas', isFullscreen && 'rounded-none border-0', large && 'h-full')}>
      <div role="toolbar" aria-label={t(`${P}.palette.title`)} className="flex flex-wrap items-center gap-1.5 border-b border-line bg-surface/90 px-2 py-2">
        <span className="px-1 text-xs font-semibold text-muted">{t(`${P}.palette.title`)}</span>
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            draggable={!full}
            disabled={full}
            onDragStart={(e) => {
              e.dataTransfer.setData(PART_MIME, k)
              e.dataTransfer.effectAllowed = 'copy'
            }}
            onClick={() => {
              const added = ctl.addPart(k)
              if (added) announce(t(`${P}.announce.added`, { name: added.label }))
            }}
            aria-label={t(`${P}.palette.add`, { name: kindName(k) })}
            title={t(`${P}.palette.add`, { name: kindName(k) })}
            className="inline-flex h-9 cursor-grab items-center gap-1 rounded-lg border border-line bg-surface px-2 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PaletteIcon kind={k} />
            <span>{kindName(k)}</span>
          </button>
        ))}
      </div>
      <div className={clsx('relative', large && 'min-h-0 flex-1')}>
        <CircuitCanvas ctl={ctl} large={large} />
        <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex flex-col items-start gap-1.5" role="status" aria-live="polite">
          {ctl.pending && (
            <p className="rounded-lg bg-brand-soft px-3 py-1.5 text-xs text-ink ring-1 ring-brand/40">{t(`${P}.pendingHint`, { terminal: termName(ctl.pending) })}</p>
          )}
          {problems.map((w) => (
            <p key={w.kind} className={clsx('flex items-start gap-1.5 rounded-lg px-3 py-1.5 text-xs ring-1', w.kind === 'short' || w.kind === 'singular' ? 'bg-warn-soft text-ink ring-danger/50' : 'bg-warn-soft text-ink ring-warn/40')}>
              <AlertTriangle className={clsx('mt-px h-3.5 w-3.5 shrink-0', w.kind === 'short' || w.kind === 'singular' ? 'text-danger' : 'text-warn')} aria-hidden />
              {warningText(t, w, ctl.parts)}
            </p>
          ))}
          {full && <p className="rounded-lg bg-surface/90 px-3 py-1.5 text-xs text-muted ring-1 ring-line">{t(`${P}.full`, { count: MAX_PARTS })}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 border-t border-line bg-surface/90 px-2 py-1.5" role="toolbar" aria-label={t('lab.simulationControls')}>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            ctl.reset()
            announce(t('lab.announceReset'))
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {t(`${P}.resetBoard`)}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            ctl.clear()
            announce(t(`${P}.announce.cleared`))
          }}
        >
          <Eraser className="h-4 w-4" aria-hidden />
          {t(`${P}.clearBoard`)}
        </Button>
        <span className="ml-1 hidden text-xs text-muted md:inline">{t(`${P}.legend`)}</span>
        {supported && (
          <IconButton className="ml-auto" label={isFullscreen ? t('lab.exitFullscreen') : t('lab.fullscreen')} onClick={toggle}>
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </IconButton>
        )}
      </div>
    </div>
  )
}

type T = (key: string, opts?: Record<string, unknown>) => string

function statusText(t: T, warnings: CircuitWarning[], ok: boolean) {
  const kinds = new Set(warnings.map((w) => w.kind))
  if (!ok) return { short: t(`${P}.state.invalid`) }
  if (kinds.has('short')) return { short: t(`${P}.state.short`) }
  if (kinds.has('noBattery')) return { short: t(`${P}.state.noBattery`) }
  if (kinds.has('noCurrent')) return { short: t(`${P}.state.open`) }
  return { short: t(`${P}.state.ok`) }
}

function warningText(t: T, w: CircuitWarning, parts: Part[]) {
  const names = 'ids' in w ? w.ids.map((id) => parts.find((p) => p.id === id)?.label ?? id).join(', ') : ''
  return t(`${P}.warn.${w.kind}`, { names })
}

function Inspector({ ctl }: { ctl: CircuitBuilderController }) {
  const { t } = useTranslation()
  const termName = useTerminalName(ctl.parts)
  const { selection, solution } = ctl
  const accent = 'var(--physics)'
  const part = selection?.type === 'part' ? ctl.parts.find((p) => p.id === selection.id) : undefined
  const wire = selection?.type === 'wire' ? ctl.wires.find((w) => w.id === selection.id) : undefined
  const ok = solution.warnings.length === 0

  const status = (
    <div className={clsx('flex items-start gap-2 rounded-xl p-3 text-xs leading-relaxed', ok ? 'bg-surface-2 text-muted' : 'bg-warn-soft text-ink')}>
      {ok ? <CheckCircle2 className="mt-px h-4 w-4 shrink-0 text-ok" aria-hidden /> : <AlertTriangle className="mt-px h-4 w-4 shrink-0 text-warn" aria-hidden />}
      <div className="flex flex-col gap-1">
        {ok ? <span>{t(`${P}.warn.ok`)}</span> : solution.warnings.map((w) => <span key={w.kind}>{warningText(t, w, ctl.parts)}</span>)}
      </div>
    </div>
  )

  if (wire) {
    const I = solution.wires[wire.id]
    return (
      <>
        <h3 className="text-sm font-semibold text-ink">{t(`${P}.inspector.wire`)}</h3>
        <p className="text-sm text-muted">{t(`${P}.inspector.wireBetween`, { from: termName(wire.from), to: termName(wire.to) })}</p>
        <Readout label={t(`${P}.inspector.current`)} value={I === null || I === undefined ? t(`${P}.inspector.indeterminate`) : `${fmtSig(Math.abs(I), 3)} A`} />
        <Button
          variant="secondary"
          onClick={() => {
            ctl.removeWire(wire.id)
            announce(t(`${P}.announce.wireRemoved`))
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          {t(`${P}.inspector.deleteWire`)}
        </Button>
        {status}
      </>
    )
  }

  if (!part) {
    return (
      <>
        <p className="text-sm leading-relaxed text-muted">{t(`${P}.inspector.empty`)}</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-xs leading-relaxed text-muted">
          {[1, 2, 3, 4].map((i) => (
            <li key={i}>{t(`${P}.inspector.tip${i}`)}</li>
          ))}
        </ul>
        {status}
      </>
    )
  }

  const r = solution.components[part.id]
  const set = (patch: Partial<Part>) => ctl.updatePart(part.id, patch)
  return (
    <>
      <h3 className="text-sm font-semibold text-ink">
        {part.label} · {t(`${P}.kinds.${part.kind}`)}
      </h3>
      {part.kind === 'battery' && (
        <>
          <ParamSlider label={t(`${P}.inspector.emf`)} value={part.emf ?? DEFAULTS.battery.emf} min={LIMITS.emf.min} max={LIMITS.emf.max} step={0.5} unit="V" onChange={(v) => set({ emf: v })} format={(v) => fmt(v, 1)} accent={accent} />
          <ParamSlider
            label={t(`${P}.inspector.internal`)}
            value={part.internalResistance ?? DEFAULTS.battery.internalResistance}
            min={LIMITS.internalResistance.min}
            max={LIMITS.internalResistance.max}
            step={0.1}
            unit="Ω"
            onChange={(v) => set({ internalResistance: v })}
            format={(v) => fmt(v, 1)}
            accent={accent}
          />
        </>
      )}
      {part.kind === 'resistor' && (
        <ParamSlider label={t(`${P}.inspector.resistance`)} value={part.resistance ?? DEFAULTS.resistor.resistance} min={LIMITS.resistance.min} max={LIMITS.resistance.max} step={1} unit="Ω" onChange={(v) => set({ resistance: v })} accent={accent} />
      )}
      {part.kind === 'bulb' && (
        <>
          <ParamSlider label={t(`${P}.inspector.ratedVoltage`)} value={part.ratedVoltage ?? DEFAULTS.bulb.ratedVoltage} min={LIMITS.ratedVoltage.min} max={LIMITS.ratedVoltage.max} step={0.5} unit="V" onChange={(v) => set({ ratedVoltage: v })} format={(v) => fmt(v, 1)} accent={accent} />
          <ParamSlider label={t(`${P}.inspector.ratedPower`)} value={part.ratedPower ?? DEFAULTS.bulb.ratedPower} min={LIMITS.ratedPower.min} max={LIMITS.ratedPower.max} step={0.5} unit="W" onChange={(v) => set({ ratedPower: v })} format={(v) => fmt(v, 1)} accent={accent} />
          <p className="text-xs text-muted">{t(`${P}.inspector.filament`, { value: fmtSig(bulbResistance(part.ratedVoltage ?? 6, part.ratedPower ?? 3), 3) })}</p>
        </>
      )}
      {part.kind === 'switch' && <Toggle label={t(`${P}.inspector.switchClosed`)} checked={!!part.closed} onChange={() => ctl.toggleSwitch(part.id)} />}
      {(part.kind === 'ammeter' || part.kind === 'voltmeter') && <p className="text-xs leading-relaxed text-muted">{t(`${P}.inspector.${part.kind}Note`)}</p>}

      {r && (
        <dl className="grid grid-cols-2 gap-2">
          <Readout label={t(`${P}.inspector.current`)} value={r.indeterminate ? t(`${P}.inspector.indeterminate`) : `${fmtSig(Math.abs(r.current), 3)} A`} />
          <Readout label={t(`${P}.inspector.voltage`)} value={`${fmt(Math.abs(r.voltage), 2)} V`} />
          {part.kind !== 'ammeter' && part.kind !== 'voltmeter' && part.kind !== 'switch' && (
            <Readout label={part.kind === 'battery' ? t(`${P}.inspector.delivered`) : t(`${P}.inspector.power`)} value={`${fmtSig(Math.abs(r.power), 3)} W`} />
          )}
          {part.kind === 'bulb' && <Readout label={t(`${P}.inspector.brightness`)} value={`${fmt((r.brightness ?? 0) * 100, 0)} %`} />}
        </dl>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => ctl.rotatePart(part.id)}>
          <RotateCw className="h-3.5 w-3.5" aria-hidden />
          {t(`${P}.inspector.rotate`)}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            ctl.removePart(part.id)
            announce(t(`${P}.announce.removed`, { name: part.label }))
          }}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {t(`${P}.inspector.delete`)}
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-muted">{t(`${P}.inspector.keys`)}</p>
      {status}
    </>
  )
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-2 px-3 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="tabular text-sm font-semibold text-ink">{value}</dd>
    </div>
  )
}
