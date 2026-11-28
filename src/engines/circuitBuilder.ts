/**
 * General DC steady-state solver for the Circuit Builder, using modified nodal
 * analysis (MNA) with Gaussian elimination.
 *
 * Every component has two terminals, `a` and `b` (for a battery `a` is + and
 * `b` is −). Wires join terminals; all terminals joined by wires form one
 * electrical node.
 *
 *   Resistor, bulb          conductance G = 1/R   (bulb: R = V_rated² / P_rated)
 *   Battery                 ideal EMF source in series with its internal resistance r
 *   Ammeter, closed switch  0 Ω branch: an MNA voltage-source row with 0 V, which
 *                           also yields the branch current exactly
 *   Open switch             no branch at all
 *   Voltmeter               high resistance (VOLTMETER_RESISTANCE)
 *
 * The signed current of a component is the current that enters it at terminal
 * `a` and leaves at `b` (a battery that delivers power has a negative current,
 * because conventional current leaves its + terminal). Its voltage is V_a − V_b
 * and its power is the power it absorbs, V·I (negative for a delivering battery).
 *
 * Each electrically connected part of the network gets its own 0 V reference,
 * so an isolated part never makes the matrix singular. Loops made only of
 * zero-resistance branches are detected before solving, and a battery whose
 * terminals are joined by such a path is reported as a short circuit.
 */

export type ComponentKind = 'battery' | 'bulb' | 'resistor' | 'switch' | 'ammeter' | 'voltmeter'
export type TerminalSide = 'a' | 'b'
/** A terminal reference, `${componentId}:a` or `${componentId}:b`. */
export type TerminalRef = `${string}:${TerminalSide}`

export interface CircuitComponent {
  id: string
  kind: ComponentKind
  /** Battery EMF, volts. */
  emf?: number
  /** Battery internal resistance, ohms. */
  internalResistance?: number
  /** Resistor resistance, ohms. */
  resistance?: number
  /** Bulb rating: voltage, volts. */
  ratedVoltage?: number
  /** Bulb rating: power, watts. */
  ratedPower?: number
  /** Switch state. */
  closed?: boolean
}

export interface CircuitWire {
  id: string
  from: TerminalRef
  to: TerminalRef
}

export interface ComponentResult {
  /** Current entering at terminal a and leaving at b, amperes. */
  current: number
  /** V_a − V_b, volts. */
  voltage: number
  /** Power absorbed (V·I), watts; negative for a battery delivering energy. */
  power: number
  /** Bulb only: power as a fraction of its rated power (0 = dark, 1 = full brightness). */
  brightness?: number
  /** True when the current cannot be determined (a 0 Ω branch inside a loop of 0 Ω branches). */
  indeterminate?: boolean
}

export type CircuitWarning =
  | { kind: 'short'; ids: string[] }
  | { kind: 'unconnected'; ids: string[] }
  | { kind: 'zeroLoop'; ids: string[] }
  | { kind: 'overload'; ids: string[] }
  | { kind: 'noBattery' }
  | { kind: 'noCurrent' }
  | { kind: 'singular' }

export interface CircuitSolution {
  /** False when the network could not be solved; every reading is then 0. */
  ok: boolean
  /** Potential of every terminal relative to its part's reference, volts. */
  terminalVoltage: Record<string, number>
  /** Results per component id. */
  components: Record<string, ComponentResult>
  /**
   * Current in each wire from its `from` terminal to its `to` terminal, amperes;
   * null where wires form a closed loop among themselves and the split is undefined.
   */
  wires: Record<string, number | null>
  warnings: CircuitWarning[]
}

/** An ideal voltmeter draws (almost) no current; 10 MΩ keeps the matrix well conditioned. */
export const VOLTMETER_RESISTANCE = 1e7
/** Below this a current is shown and treated as zero. */
export const CURRENT_EPSILON = 1e-9
/** A bulb running above this fraction of its rated power is reported as overloaded. */
export const OVERLOAD_FRACTION = 1.5

export const DEFAULTS = {
  battery: { emf: 6, internalResistance: 0.5 },
  bulb: { ratedVoltage: 6, ratedPower: 3 },
  resistor: { resistance: 10 },
} as const

export const LIMITS = {
  emf: { min: 1.5, max: 12 },
  internalResistance: { min: 0.1, max: 2 },
  resistance: { min: 1, max: 100 },
  ratedVoltage: { min: 1.5, max: 12 },
  ratedPower: { min: 0.5, max: 12 },
} as const

export const terminal = (id: string, side: TerminalSide): TerminalRef => `${id}:${side}`

/** Bulb filament resistance from its rating (treated as ohmic). */
export function bulbResistance(ratedVoltage: number, ratedPower: number): number {
  return (ratedVoltage * ratedVoltage) / ratedPower
}

class UnionFind {
  private parent = new Map<string, string>()
  add(x: string) {
    if (!this.parent.has(x)) this.parent.set(x, x)
  }
  find(x: string): string {
    this.add(x)
    let root = x
    while (this.parent.get(root) !== root) root = this.parent.get(root)!
    let cur = x
    while (cur !== root) {
      const next = this.parent.get(cur)!
      this.parent.set(cur, root)
      cur = next
    }
    return root
  }
  union(a: string, b: string): boolean {
    const ra = this.find(a)
    const rb = this.find(b)
    if (ra === rb) return false
    this.parent.set(ra, rb)
    return true
  }
}

/**
 * Solves A·x = z in place with partial pivoting. Returns null if the matrix is singular.
 */
export function gaussianSolve(A: number[][], z: number[]): number[] | null {
  const n = z.length
  const M = A.map((row, i) => [...row, z[i]])
  let scale = 0
  for (const row of A) for (const v of row) scale = Math.max(scale, Math.abs(v))
  const tol = Math.max(scale, 1) * 1e-12
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r
    if (Math.abs(M[pivot][col]) < tol) return null
    if (pivot !== col) [M[pivot], M[col]] = [M[col], M[pivot]]
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / M[col][col]
      if (f === 0) continue
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c]
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n]
    for (let c = r + 1; c < n; c++) s -= M[r][c] * x[c]
    x[r] = s / M[r][r]
  }
  return x.every(Number.isFinite) ? x : null
}

type Branch =
  | { type: 'G'; comp: string; p: string; n: string; g: number }
  | { type: 'V'; comp: string; p: string; n: string; v: number; role: 'emf' | 'zero' }

const clean = (v: number) => (Math.abs(v) < CURRENT_EPSILON ? 0 : v)

export function solveCircuit(components: CircuitComponent[], wires: CircuitWire[]): CircuitSolution {
  const byId = new Map(components.map((c) => [c.id, c]))
  const valid = (t: string) => {
    const [id, side] = t.split(':')
    return byId.has(id) && (side === 'a' || side === 'b')
  }
  const liveWires = wires.filter((w) => valid(w.from) && valid(w.to) && w.from !== w.to)
  const warnings: CircuitWarning[] = []

  // 1. Wires merge terminals into electrical nodes.
  const nodes = new UnionFind()
  for (const c of components) {
    nodes.add(terminal(c.id, 'a'))
    nodes.add(terminal(c.id, 'b'))
  }
  for (const w of liveWires) nodes.union(w.from, w.to)
  const node = (t: string) => nodes.find(t)

  // A component with a terminal that no wire touches cannot be part of any circuit.
  const wired = new Set<string>()
  for (const w of liveWires) {
    wired.add(w.from)
    wired.add(w.to)
  }
  const unconnected = components.filter((c) => !wired.has(terminal(c.id, 'a')) || !wired.has(terminal(c.id, 'b'))).map((c) => c.id)
  if (unconnected.length) warnings.push({ kind: 'unconnected', ids: unconnected })

  // 2. Branches.
  const branches: Branch[] = []
  for (const c of components) {
    const a = node(terminal(c.id, 'a'))
    const b = node(terminal(c.id, 'b'))
    switch (c.kind) {
      case 'resistor':
        branches.push({ type: 'G', comp: c.id, p: a, n: b, g: 1 / Math.max(1e-6, c.resistance ?? DEFAULTS.resistor.resistance) })
        break
      case 'bulb': {
        const R = bulbResistance(c.ratedVoltage ?? DEFAULTS.bulb.ratedVoltage, c.ratedPower ?? DEFAULTS.bulb.ratedPower)
        branches.push({ type: 'G', comp: c.id, p: a, n: b, g: 1 / Math.max(1e-6, R) })
        break
      }
      case 'voltmeter':
        branches.push({ type: 'G', comp: c.id, p: a, n: b, g: 1 / VOLTMETER_RESISTANCE })
        break
      case 'ammeter':
        branches.push({ type: 'V', comp: c.id, p: a, n: b, v: 0, role: 'zero' })
        break
      case 'switch':
        if (c.closed) branches.push({ type: 'V', comp: c.id, p: a, n: b, v: 0, role: 'zero' })
        break
      case 'battery': {
        const emf = c.emf ?? DEFAULTS.battery.emf
        const r = Math.max(0, c.internalResistance ?? DEFAULTS.battery.internalResistance)
        if (r > 0) {
          // + terminal —[r]— internal node —(EMF)— − terminal
          const mid = `${c.id}:int`
          branches.push({ type: 'G', comp: c.id, p: a, n: mid, g: 1 / r })
          branches.push({ type: 'V', comp: c.id, p: mid, n: b, v: emf, role: 'emf' })
        } else {
          branches.push({ type: 'V', comp: c.id, p: a, n: b, v: emf, role: 'emf' })
        }
        break
      }
    }
  }

  // 3. Loops of 0 Ω branches (and ideal sources) make MNA singular: find them first.
  const zero = new UnionFind()
  const zeroLoop: string[] = []
  const active: Branch[] = []
  for (const br of branches) {
    if (br.type === 'V' && br.role === 'zero') {
      if (!zero.union(br.p, br.n)) {
        zeroLoop.push(br.comp)
        continue
      }
    }
    active.push(br)
  }
  // Short circuit: a battery's terminals joined by wires / closed switches / ammeters only.
  const batteries = components.filter((c) => c.kind === 'battery')
  const shorted = batteries.filter((c) => zero.find(node(terminal(c.id, 'a'))) === zero.find(node(terminal(c.id, 'b')))).map((c) => c.id)
  if (shorted.length) warnings.push({ kind: 'short', ids: shorted })
  // Ideal (r = 0) sources must not sit across a 0 Ω path either.
  const finalBranches: Branch[] = []
  let singular = false
  for (const br of active) {
    if (br.type === 'V' && br.role === 'emf') {
      if (!zero.union(br.p, br.n)) {
        singular = true
        continue
      }
    }
    finalBranches.push(br)
  }
  if (zeroLoop.length) warnings.push({ kind: 'zeroLoop', ids: zeroLoop })

  // 4. One reference node per connected part (prefer a battery's − terminal).
  const parts = new UnionFind()
  const allNodes = new Set<string>()
  for (const br of finalBranches) {
    allNodes.add(br.p)
    allNodes.add(br.n)
    parts.union(br.p, br.n)
  }
  for (const c of components) {
    allNodes.add(node(terminal(c.id, 'a')))
    allNodes.add(node(terminal(c.id, 'b')))
  }
  const ground = new Set<string>()
  const groundedPart = new Set<string>()
  const pick = (n: string) => {
    const part = parts.find(n)
    if (groundedPart.has(part)) return
    groundedPart.add(part)
    ground.add(n)
  }
  for (const c of batteries) pick(node(terminal(c.id, 'b')))
  for (const n of allNodes) pick(n)

  const unknown = [...allNodes].filter((n) => !ground.has(n))
  const index = new Map(unknown.map((n, i) => [n, i]))
  const sources = finalBranches.filter((b): b is Extract<Branch, { type: 'V' }> => b.type === 'V')
  const size = unknown.length + sources.length

  const A = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  const z = new Array<number>(size).fill(0)
  for (const br of finalBranches) {
    const p = index.get(br.p)
    const n = index.get(br.n)
    if (br.type === 'G') {
      if (p !== undefined) A[p][p] += br.g
      if (n !== undefined) A[n][n] += br.g
      if (p !== undefined && n !== undefined) {
        A[p][n] -= br.g
        A[n][p] -= br.g
      }
    }
  }
  sources.forEach((s, k) => {
    const row = unknown.length + k
    const p = index.get(s.p)
    const n = index.get(s.n)
    // Source current flows from p through the source to n.
    if (p !== undefined) {
      A[p][row] += 1
      A[row][p] += 1
    }
    if (n !== undefined) {
      A[n][row] -= 1
      A[row][n] -= 1
    }
    z[row] = s.v
  })

  const x = size === 0 ? [] : gaussianSolve(A, z)
  if (!x || singular) {
    warnings.push({ kind: 'singular' })
    return emptySolution(components, liveWires, warnings)
  }

  const potential = (n: string) => {
    const i = index.get(n)
    return i === undefined ? 0 : x[i]
  }
  const sourceCurrent = new Map<Branch, number>()
  sources.forEach((s, k) => sourceCurrent.set(s, x[unknown.length + k]))

  const terminalVoltage: Record<string, number> = {}
  const results: Record<string, ComponentResult> = {}
  for (const c of components) {
    const ta = terminal(c.id, 'a')
    const tb = terminal(c.id, 'b')
    terminalVoltage[ta] = potential(node(ta))
    terminalVoltage[tb] = potential(node(tb))
    const voltage = clean(terminalVoltage[ta] - terminalVoltage[tb])
    let current = 0
    const own = finalBranches.filter((br) => br.comp === c.id)
    if (c.kind === 'battery') {
      const src = own.find((br) => br.type === 'V')
      current = src ? sourceCurrent.get(src)! : 0
    } else if (own.length) {
      const br = own[0]
      current = br.type === 'G' ? (potential(br.p) - potential(br.n)) * br.g : sourceCurrent.get(br)!
    }
    // Voltmeter current is real but negligible; report it as zero like an ideal meter.
    if (c.kind === 'voltmeter') current = 0
    current = clean(current)
    const res: ComponentResult = { current, voltage, power: clean(voltage * current) }
    if (c.kind === 'bulb') {
      const rated = c.ratedPower ?? DEFAULTS.bulb.ratedPower
      res.brightness = Math.min(1, Math.max(0, res.power / rated))
    }
    if (zeroLoop.includes(c.id)) res.indeterminate = true
    results[c.id] = res
  }

  const overloaded = components
    .filter((c) => c.kind === 'bulb' && results[c.id].power > OVERLOAD_FRACTION * (c.ratedPower ?? DEFAULTS.bulb.ratedPower))
    .map((c) => c.id)
  if (overloaded.length) warnings.push({ kind: 'overload', ids: overloaded })
  if (!batteries.length) warnings.push({ kind: 'noBattery' })
  else if (batteries.every((b) => results[b.id].current === 0)) warnings.push({ kind: 'noCurrent' })

  return { ok: true, terminalVoltage, components: results, wires: wireCurrents(components, liveWires, results), warnings }
}

function emptySolution(components: CircuitComponent[], wires: CircuitWire[], warnings: CircuitWarning[]): CircuitSolution {
  const terminalVoltage: Record<string, number> = {}
  const results: Record<string, ComponentResult> = {}
  for (const c of components) {
    terminalVoltage[terminal(c.id, 'a')] = 0
    terminalVoltage[terminal(c.id, 'b')] = 0
    results[c.id] = { current: 0, voltage: 0, power: 0, ...(c.kind === 'bulb' ? { brightness: 0 } : {}) }
  }
  return { ok: false, terminalVoltage, components: results, wires: Object.fromEntries(wires.map((w) => [w.id, 0])), warnings }
}

/**
 * Wire currents from Kirchhoff's current law inside each node: every terminal
 * injects the current of its component into the node, and wires that form a
 * tree carry those currents uniquely (found by peeling off leaf terminals).
 * Wires that form a loop among themselves get null.
 */
function wireCurrents(components: CircuitComponent[], wires: CircuitWire[], results: Record<string, ComponentResult>): Record<string, number | null> {
  // Current flowing from a terminal into the wires attached to it.
  const inject = new Map<string, number>()
  for (const c of components) {
    const I = results[c.id].current
    // I enters the component at a (drawn from the wires) and leaves at b (pushed into the wires).
    inject.set(terminal(c.id, 'a'), -I)
    inject.set(terminal(c.id, 'b'), I)
  }
  const adj = new Map<string, Set<CircuitWire>>()
  const link = (t: string, w: CircuitWire) => {
    if (!adj.has(t)) adj.set(t, new Set())
    adj.get(t)!.add(w)
  }
  for (const w of wires) {
    link(w.from, w)
    link(w.to, w)
  }
  const out: Record<string, number | null> = {}
  const queue = [...adj.keys()].filter((t) => adj.get(t)!.size === 1)
  while (queue.length) {
    const t = queue.pop()!
    const set = adj.get(t)!
    if (set.size !== 1) continue
    const w = [...set][0]
    const other = w.from === t ? w.to : w.from
    const flow = inject.get(t) ?? 0
    out[w.id] = clean(w.from === t ? flow : -flow)
    set.delete(w)
    const os = adj.get(other)!
    os.delete(w)
    inject.set(other, (inject.get(other) ?? 0) + flow)
    if (os.size === 1) queue.push(other)
  }
  for (const w of wires) if (!(w.id in out)) out[w.id] = null
  return out
}
