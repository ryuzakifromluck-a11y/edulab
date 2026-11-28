import { DEFAULTS, terminal, type CircuitComponent, type CircuitWire, type ComponentKind, type TerminalRef, type TerminalSide } from '../../engines/circuitBuilder'

/** A component placed on the canvas. Terminal `a` is left (or top when vertical). */
export interface Part extends CircuitComponent {
  x: number
  y: number
  vertical: boolean
  label: string
}

export interface BuilderCircuit {
  parts: Part[]
  wires: CircuitWire[]
}

export const GRID = 20
/** Distance from a part's centre to each terminal. */
export const LEAD = 40
export const CANVAS = { width: 800, height: 480 } as const
export const MAX_PARTS = 24

export const KINDS: ComponentKind[] = ['battery', 'bulb', 'resistor', 'switch', 'ammeter', 'voltmeter']
const PREFIX: Record<ComponentKind, string> = { battery: 'B', bulb: 'L', resistor: 'R', switch: 'S', ammeter: 'A', voltmeter: 'V' }

export const snap = (v: number) => Math.round(v / GRID) * GRID
export const clampX = (x: number) => Math.min(CANVAS.width - LEAD - GRID, Math.max(LEAD + GRID, x))
export const clampY = (y: number) => Math.min(CANVAS.height - LEAD - GRID, Math.max(LEAD + GRID, y))

export function terminalPos(p: Pick<Part, 'x' | 'y' | 'vertical'>, side: TerminalSide) {
  const d = side === 'a' ? -LEAD : LEAD
  return p.vertical ? { x: p.x, y: p.y + d } : { x: p.x + d, y: p.y }
}

export function parseTerminal(ref: TerminalRef): { id: string; side: TerminalSide } {
  const i = ref.lastIndexOf(':')
  return { id: ref.slice(0, i), side: ref.slice(i + 1) as TerminalSide }
}

/** Orthogonal wire path; it leaves a vertical part vertically and a horizontal one horizontally. */
export function wirePath(from: { x: number; y: number }, to: { x: number; y: number }, verticalFirst: boolean) {
  return verticalFirst ? `M${from.x} ${from.y} V${to.y} H${to.x}` : `M${from.x} ${from.y} H${to.x} V${to.y}`
}

export function nextLabel(kind: ComponentKind, parts: Part[]) {
  const used = new Set(parts.filter((p) => p.kind === kind).map((p) => p.label))
  let n = 1
  while (used.has(`${PREFIX[kind]}${n}`)) n++
  return `${PREFIX[kind]}${n}`
}

let seq = 0
export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${(seq++).toString(36)}`

export function makePart(kind: ComponentKind, x: number, y: number, parts: Part[], vertical = false): Part {
  const base: Part = { id: newId('p'), kind, x: clampX(snap(x)), y: clampY(snap(y)), vertical, label: nextLabel(kind, parts) }
  switch (kind) {
    case 'battery':
      return { ...base, ...DEFAULTS.battery }
    case 'bulb':
      return { ...base, ...DEFAULTS.bulb }
    case 'resistor':
      return { ...base, ...DEFAULTS.resistor }
    case 'switch':
      return { ...base, closed: false }
    default:
      return base
  }
}

/** First grid spot with no part nearby, scanning row by row. */
export function freeSpot(parts: Part[]) {
  // Spaced so that neighbouring terminals never touch and look connected.
  for (let y = 80; y <= CANVAS.height - 80; y += 100) {
    for (let x = 120; x <= CANVAS.width - 120; x += 160) {
      if (parts.every((p) => Math.hypot(p.x - x, p.y - y) >= 70)) return { x, y }
    }
  }
  return { x: CANVAS.width / 2, y: CANVAS.height / 2 }
}

/**
 * The circuit the page opens with: battery, closed switch, bulb and resistor in
 * series, an ammeter in the loop and a voltmeter across the bulb.
 */
export function starterCircuit(): BuilderCircuit {
  const parts: Part[] = [
    { id: 'b1', kind: 'battery', label: 'B1', x: 120, y: 240, vertical: true, ...DEFAULTS.battery },
    { id: 's1', kind: 'switch', label: 'S1', x: 300, y: 100, vertical: false, closed: true },
    { id: 'l1', kind: 'bulb', label: 'L1', x: 480, y: 100, vertical: false, ...DEFAULTS.bulb },
    { id: 'v1', kind: 'voltmeter', label: 'V1', x: 480, y: 200, vertical: false },
    { id: 'a1', kind: 'ammeter', label: 'A1', x: 660, y: 240, vertical: true },
    { id: 'r1', kind: 'resistor', label: 'R1', x: 400, y: 380, vertical: false, ...DEFAULTS.resistor },
  ]
  const w = (id: string, from: TerminalRef, to: TerminalRef): CircuitWire => ({ id, from, to })
  const wires: CircuitWire[] = [
    w('w1', terminal('b1', 'a'), terminal('s1', 'a')),
    w('w2', terminal('s1', 'b'), terminal('l1', 'a')),
    w('w3', terminal('l1', 'b'), terminal('a1', 'a')),
    w('w4', terminal('a1', 'b'), terminal('r1', 'b')),
    w('w5', terminal('r1', 'a'), terminal('b1', 'b')),
    w('w6', terminal('v1', 'a'), terminal('l1', 'a')),
    w('w7', terminal('v1', 'b'), terminal('l1', 'b')),
  ]
  return { parts, wires }
}
