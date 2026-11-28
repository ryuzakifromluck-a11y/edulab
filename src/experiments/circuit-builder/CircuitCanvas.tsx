import { clsx } from 'clsx'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { CURRENT_EPSILON, terminal, type ComponentKind, type ComponentResult, type TerminalRef } from '../../engines/circuitBuilder'
import { announce } from '../../lib/announce'
import { fmtSig } from '../../lib/format'
import { PART_MIME, partReading, partValue, useTerminalName } from './labels'
import { CANVAS, GRID, KINDS, LEAD, parseTerminal, terminalPos, wirePath, type Part } from './model'
import type { CircuitBuilderController } from './useCircuitBuilder'

const STROKE = 'var(--text)'
const SELECT = 'var(--brand)'
const FLOW = 'var(--physics)'
const GLOW = '#ffc53d'

/** Schematic symbol drawn horizontally around (0, 0), terminals at (±LEAD, 0). */
function PartSymbol({ part, result, shorted }: { part: Part; result?: ComponentResult; shorted: boolean }) {
  const s = shorted ? 'var(--danger)' : STROKE
  const lead = (inner: number) => (
    <>
      <line x1={-LEAD} y1={0} x2={-inner} y2={0} stroke={s} strokeWidth={2} />
      <line x1={inner} y1={0} x2={LEAD} y2={0} stroke={s} strokeWidth={2} />
    </>
  )
  switch (part.kind) {
    case 'battery':
      return (
        <>
          {lead(6)}
          <line x1={-6} y1={-18} x2={-6} y2={18} stroke={s} strokeWidth={2.5} />
          <line x1={6} y1={-9} x2={6} y2={9} stroke={s} strokeWidth={5} />
        </>
      )
    case 'resistor':
      return (
        <>
          {lead(22)}
          <rect x={-22} y={-8} width={44} height={16} rx={2} fill="var(--canvas-bg)" stroke={s} strokeWidth={2} />
        </>
      )
    case 'bulb': {
      const b = result?.brightness ?? 0
      return (
        <>
          {lead(16)}
          {b > 0.01 && <circle r={16 + 16 * b} fill={GLOW} opacity={0.18 + 0.3 * b} />}
          <circle r={16} fill={GLOW} fillOpacity={b} stroke={s} strokeWidth={2} />
          <path d="M-11 -11 L11 11 M-11 11 L11 -11" stroke={s} strokeWidth={1.5} />
        </>
      )
    }
    case 'switch':
      return (
        <>
          {lead(18)}
          <circle cx={-18} cy={0} r={3.5} fill={s} />
          <circle cx={18} cy={0} r={3.5} fill={s} />
          <line x1={-18} y1={0} x2={part.closed ? 18 : 12} y2={part.closed ? 0 : -18} stroke={s} strokeWidth={2.5} strokeLinecap="round" />
        </>
      )
    case 'ammeter':
    case 'voltmeter':
      return (
        <>
          {lead(16)}
          <circle r={16} fill="var(--canvas-bg)" stroke={s} strokeWidth={2} />
        </>
      )
  }
}

/** Small symbol used on palette buttons. */
export function PaletteIcon({ kind }: { kind: ComponentKind }) {
  const part: Part = { id: 'icon', kind, x: 0, y: 0, vertical: false, label: '', closed: true }
  return (
    <svg viewBox="-44 -22 88 44" className="h-5 w-10 shrink-0" aria-hidden>
      <PartSymbol part={part} result={kind === 'bulb' ? { current: 0, voltage: 0, power: 0, brightness: 0.6 } : undefined} shorted={false} />
      {(kind === 'ammeter' || kind === 'voltmeter') && (
        <text y={6} textAnchor="middle" fontSize={16} fontWeight={700} fill={STROKE}>
          {kind === 'ammeter' ? 'A' : 'V'}
        </text>
      )}
    </svg>
  )
}

export function CircuitCanvas({ ctl, large }: { ctl: CircuitBuilderController; large?: boolean }) {
  const { t } = useTranslation()
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number; sx: number; sy: number; moved: boolean } | null>(null)
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const termName = useTerminalName(ctl.parts)
  const { solution, parts, wires, selection, pending } = ctl
  const shorted = new Set(solution.warnings.flatMap((w) => (w.kind === 'short' ? w.ids : [])))
  const byId = new Map(parts.map((p) => [p.id, p]))
  const kindName = (k: ComponentKind) => t(`exp.circuitBuilder.kinds.${k}`)

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const el = svg.current
    const m = el?.getScreenCTM()
    if (!el || !m) return { x: CANVAS.width / 2, y: CANVAS.height / 2 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }

  const activatePart = (p: Part) => {
    ctl.setSelection({ type: 'part', id: p.id })
    if (p.kind === 'switch') {
      ctl.toggleSwitch(p.id)
      announce(t(p.closed ? 'exp.circuitBuilder.announce.switchOpened' : 'exp.circuitBuilder.announce.switchClosed', { name: p.label }))
    }
  }

  const onTerminal = (ref: TerminalRef) => {
    const first = pending
    const result = ctl.clickTerminal(ref)
    if (result === 'started') announce(t('exp.circuitBuilder.announce.wireStarted', { terminal: termName(ref) }))
    else if (result === 'connected' && first) announce(t('exp.circuitBuilder.announce.wireConnected', { from: termName(first), to: termName(ref) }))
    else if (result === 'duplicate') announce(t('exp.circuitBuilder.announce.wireDuplicate'))
    else announce(t('exp.circuitBuilder.announce.wireCancelled'))
  }

  const partDown = (e: PointerEvent<SVGGElement>, p: Part) => {
    if (e.button !== 0) return
    e.stopPropagation()
    const pt = toSvg(e)
    drag.current = { id: p.id, dx: p.x - pt.x, dy: p.y - pt.y, sx: pt.x, sy: pt.y, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const partMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current
    if (!d) return
    const pt = toSvg(e)
    if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 6) d.moved = true
    if (d.moved) ctl.movePart(d.id, pt.x + d.dx, pt.y + d.dy)
  }
  const partUp = (p: Part) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) ctl.setSelection({ type: 'part', id: p.id })
    else activatePart(p)
  }

  const partKey = (e: KeyboardEvent<SVGGElement>, p: Part) => {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-GRID, 0], ArrowRight: [GRID, 0], ArrowUp: [0, -GRID], ArrowDown: [0, GRID] }
    if (moves[e.key]) {
      const [dx, dy] = moves[e.key]
      ctl.movePart(p.id, p.x + dx, p.y + dy)
      ctl.setSelection({ type: 'part', id: p.id })
    } else if (e.key === 'Enter' || e.key === ' ') {
      activatePart(p)
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      ctl.removePart(p.id)
      announce(t('exp.circuitBuilder.announce.removed', { name: p.label }))
    } else if (e.key === 'r' || e.key === 'R') {
      ctl.rotatePart(p.id)
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  const pendingPos = pending ? (() => {
    const { id, side } = parseTerminal(pending)
    const p = byId.get(id)
    return p ? terminalPos(p, side) : null
  })() : null

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
      className={clsx('block w-full touch-none select-none', large ? 'h-full' : 'h-auto')}
      role="group"
      aria-label={t('exp.circuitBuilder.canvasLabel')}
      onPointerMove={(e) => pending && setCursor(toSvg(e))}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes(PART_MIME)) e.preventDefault()
      }}
      onDrop={(e) => {
        const kind = e.dataTransfer.getData(PART_MIME) as ComponentKind
        if (!KINDS.includes(kind)) return
        e.preventDefault()
        const added = ctl.addPart(kind, toSvg(e))
        if (added) announce(t('exp.circuitBuilder.announce.added', { name: added.label }))
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (pending || selection)) {
          ctl.setPending(null)
          ctl.setSelection(null)
          announce(t('exp.circuitBuilder.announce.wireCancelled'))
        }
      }}
    >
      <defs>
        <pattern id="cb-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
          <circle cx={0} cy={0} r={1.1} fill="var(--muted)" opacity={0.35} />
        </pattern>
      </defs>
      <style>{`
        @keyframes cb-flow { to { stroke-dashoffset: -32; } }
        .cb-flow { animation: cb-flow linear infinite; }
        @media (prefers-reduced-motion: reduce) { .cb-flow { animation: none; } }
        .cb-focus:focus { outline: none; }
        .cb-focus:focus-visible .cb-ring { stroke: var(--brand); stroke-width: 2; opacity: 1; }
      `}</style>
      <rect
        width={CANVAS.width}
        height={CANVAS.height}
        fill="url(#cb-grid)"
        onClick={() => {
          ctl.setSelection(null)
          if (pending) {
            ctl.setPending(null)
            announce(t('exp.circuitBuilder.announce.wireCancelled'))
          }
        }}
      />

      {/* Wires */}
      {wires.map((w) => {
        const a = parseTerminal(w.from)
        const b = parseTerminal(w.to)
        const pa = byId.get(a.id)
        const pb = byId.get(b.id)
        if (!pa || !pb) return null
        const from = terminalPos(pa, a.side)
        const to = terminalPos(pb, b.side)
        const d = wirePath(from, to, pa.vertical)
        const I = solution.wires[w.id]
        const flowing = I !== null && I !== undefined && Math.abs(I) > CURRENT_EPSILON
        const selected = selection?.type === 'wire' && selection.id === w.id
        const label = t('exp.circuitBuilder.wireLabel', {
          from: termName(w.from),
          to: termName(w.to),
          current: I === null || I === undefined ? '?' : fmtSig(Math.abs(I), 3),
        })
        return (
          <g
            key={w.id}
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={selected}
            className="cb-focus cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              ctl.setSelection({ type: 'wire', id: w.id })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') ctl.setSelection({ type: 'wire', id: w.id })
              else if (e.key === 'Delete' || e.key === 'Backspace') {
                ctl.removeWire(w.id)
                announce(t('exp.circuitBuilder.announce.wireRemoved'))
              } else return
              e.preventDefault()
              e.stopPropagation()
            }}
          >
            <title>{label}</title>
            <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
            <path className="cb-ring" d={d} fill="none" stroke="transparent" strokeWidth={0} opacity={0} />
            <path d={d} fill="none" stroke={selected ? SELECT : flowing ? FLOW : STROKE} strokeWidth={selected ? 3.5 : 2.5} strokeLinejoin="round" />
            {flowing && (
              <path
                d={d}
                fill="none"
                stroke={GLOW}
                strokeWidth={3}
                strokeDasharray="4 12"
                strokeLinecap="round"
                className="cb-flow"
                style={{ animationDuration: `${Math.min(4, Math.max(0.35, 0.6 / Math.abs(I!)))}s`, animationDirection: I! > 0 ? 'normal' : 'reverse' }}
                pointerEvents="none"
              />
            )}
          </g>
        )
      })}

      {pendingPos && cursor && (
        <line x1={pendingPos.x} y1={pendingPos.y} x2={cursor.x} y2={cursor.y} stroke={SELECT} strokeWidth={2} strokeDasharray="6 5" pointerEvents="none" />
      )}

      {/* Components */}
      {parts.map((p) => {
        const r = solution.components[p.id]
        const selected = selection?.type === 'part' && selection.id === p.id
        const reading = partReading(p, r)
        const value = partValue(p)
        const state = p.kind === 'switch' ? t(p.closed ? 'exp.circuitBuilder.closed' : 'exp.circuitBuilder.open') : ''
        const aria = [p.label, kindName(p.kind), value, state, reading].filter(Boolean).join(', ')
        const textX = p.vertical ? p.x + 26 : p.x
        return (
          <g key={p.id}>
            <g
              role="button"
              tabIndex={0}
              aria-label={aria}
              aria-pressed={selected}
              aria-roledescription={t('exp.circuitBuilder.partRole')}
              className="cb-focus cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => partDown(e, p)}
              onPointerMove={partMove}
              onPointerUp={() => partUp(p)}
              onPointerCancel={() => (drag.current = null)}
              onKeyDown={(e) => partKey(e, p)}
            >
              <title>{aria}</title>
              <rect
                className="cb-ring"
                x={p.x - (p.vertical ? 24 : LEAD - 6)}
                y={p.y - (p.vertical ? LEAD - 6 : 24)}
                width={p.vertical ? 48 : 2 * LEAD - 12}
                height={p.vertical ? 2 * LEAD - 12 : 48}
                rx={8}
                fill={selected ? 'var(--brand-soft)' : 'transparent'}
                fillOpacity={selected ? 0.6 : 0}
                stroke={selected ? SELECT : 'transparent'}
                strokeDasharray={selected ? '5 4' : undefined}
                opacity={1}
              />
              <g transform={`translate(${p.x} ${p.y}) rotate(${p.vertical ? 90 : 0})`}>
                <PartSymbol part={p} result={r} shorted={shorted.has(p.id)} />
              </g>
              {(p.kind === 'ammeter' || p.kind === 'voltmeter') && (
                <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill={STROKE} pointerEvents="none">
                  {p.kind === 'ammeter' ? 'A' : 'V'}
                </text>
              )}
              {p.kind === 'battery' && (
                <text
                  x={p.vertical ? p.x - 14 : p.x - 16}
                  y={p.vertical ? p.y - 12 : p.y - 14}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  fill={STROKE}
                  pointerEvents="none"
                >
                  +
                </text>
              )}
            </g>
            <text
              x={textX}
              y={p.vertical ? p.y - 6 : p.y - 28}
              textAnchor={p.vertical ? 'start' : 'middle'}
              fontSize={12}
              fill="var(--muted)"
              pointerEvents="none"
            >
              <tspan fontWeight={700} fill={STROKE}>
                {p.label}
              </tspan>
              {value && ` ${value}`}
            </text>
            {reading && (
              <text
                x={textX}
                y={p.vertical ? p.y + 12 : p.y + 38}
                textAnchor={p.vertical ? 'start' : 'middle'}
                fontSize={12}
                fontWeight={p.kind === 'ammeter' || p.kind === 'voltmeter' ? 700 : 500}
                fill={p.kind === 'ammeter' || p.kind === 'voltmeter' ? FLOW : 'var(--muted)'}
                pointerEvents="none"
              >
                {reading}
              </text>
            )}
            {(['a', 'b'] as const).map((side) => {
              const ref = terminal(p.id, side)
              const pos = terminalPos(p, side)
              const isPending = pending === ref
              return (
                <g
                  key={side}
                  role="button"
                  tabIndex={0}
                  aria-label={t('exp.circuitBuilder.terminalLabel', { terminal: termName(ref) })}
                  aria-pressed={isPending}
                  className="cb-focus cursor-crosshair"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    onTerminal(ref)
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    e.stopPropagation()
                    onTerminal(ref)
                  }}
                >
                  <circle cx={pos.x} cy={pos.y} r={11} fill="transparent" />
                  <circle className="cb-ring" cx={pos.x} cy={pos.y} r={9} fill="none" stroke="transparent" opacity={0} />
                  <circle cx={pos.x} cy={pos.y} r={isPending ? 6.5 : 4.5} fill={isPending ? SELECT : 'var(--canvas-bg)'} stroke={isPending ? SELECT : STROKE} strokeWidth={2} />
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
