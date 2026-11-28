import { describe, expect, it } from 'vitest'
import { bulbResistance, gaussianSolve, solveCircuit, type CircuitComponent, type CircuitWire, type TerminalRef } from './circuitBuilder'

let wireId = 0
const w = (from: TerminalRef, to: TerminalRef): CircuitWire => ({ id: `w${++wireId}`, from, to })
const battery = (id: string, emf: number, internalResistance = 0.5): CircuitComponent => ({ id, kind: 'battery', emf, internalResistance })
const resistor = (id: string, resistance: number): CircuitComponent => ({ id, kind: 'resistor', resistance })
const kinds = (s: ReturnType<typeof solveCircuit>) => s.warnings.map((x) => x.kind)

describe('circuit builder solver (MNA)', () => {
  it('one battery and one resistor: I = E / (R + r)', () => {
    const s = solveCircuit([battery('B', 6), resistor('R', 10)], [w('B:a', 'R:a'), w('R:b', 'B:b')])
    expect(s.ok).toBe(true)
    expect(s.components.R.current).toBeCloseTo(6 / 10.5, 9)
    expect(s.components.R.voltage).toBeCloseTo((6 * 10) / 10.5, 9)
    // The battery delivers the same current out of its + terminal.
    expect(s.components.B.current).toBeCloseTo(-6 / 10.5, 9)
    expect(s.components.B.voltage).toBeCloseTo((6 * 10) / 10.5, 9)
    expect(kinds(s)).toEqual([])
  })

  it('two resistors in series share the current and split the voltage', () => {
    const s = solveCircuit(
      [battery('B', 12, 0), resistor('R1', 10), resistor('R2', 30), { id: 'A', kind: 'ammeter' }],
      [w('B:a', 'A:a'), w('A:b', 'R1:a'), w('R1:b', 'R2:a'), w('R2:b', 'B:b')],
    )
    expect(s.components.R1.current).toBeCloseTo(0.3, 9)
    expect(s.components.R2.current).toBeCloseTo(0.3, 9)
    expect(s.components.A.current).toBeCloseTo(0.3, 9)
    expect(s.components.A.voltage).toBeCloseTo(0, 9)
    expect(s.components.R1.voltage).toBeCloseTo(3, 9)
    expect(s.components.R2.voltage).toBeCloseTo(9, 9)
  })

  it('two resistors in parallel: currents add up and each sees the full voltage', () => {
    const s = solveCircuit(
      [battery('B', 12, 0), resistor('R1', 10), resistor('R2', 30), { id: 'V', kind: 'voltmeter' }],
      [w('B:a', 'R1:a'), w('B:a', 'R2:a'), w('R1:b', 'B:b'), w('R2:b', 'B:b'), w('V:a', 'R2:a'), w('V:b', 'R2:b')],
    )
    expect(s.components.R1.current).toBeCloseTo(1.2, 6)
    expect(s.components.R2.current).toBeCloseTo(0.4, 6)
    // The ideal voltmeter draws (practically) no current.
    expect(Math.abs(s.components.B.current)).toBeCloseTo(1.6, 5)
    expect(s.components.V.voltage).toBeCloseTo(12, 6)
    expect(s.components.V.current).toBe(0)
  })

  it('parallel branches with internal resistance match the equivalent resistance', () => {
    const s = solveCircuit(
      [battery('B', 9, 0.5), resistor('R1', 20), resistor('R2', 20)],
      [w('B:a', 'R1:a'), w('R1:a', 'R2:a'), w('R1:b', 'R2:b'), w('R2:b', 'B:b')],
    )
    const I = 9 / (10 + 0.5)
    expect(Math.abs(s.components.B.current)).toBeCloseTo(I, 9)
    expect(s.components.R1.current).toBeCloseTo(I / 2, 9)
    expect(s.components.R2.current).toBeCloseTo(I / 2, 9)
  })

  it('an open switch stops the current; a closed one lets it flow', () => {
    const parts = (closed: boolean): CircuitComponent[] => [battery('B', 6), resistor('R', 10), { id: 'S', kind: 'switch', closed }]
    const wires = [w('B:a', 'S:a'), w('S:b', 'R:a'), w('R:b', 'B:b')]
    const open = solveCircuit(parts(false), wires)
    expect(open.ok).toBe(true)
    expect(open.components.R.current).toBe(0)
    expect(open.components.B.current).toBe(0)
    expect(open.components.R.voltage).toBe(0)
    // The whole EMF appears across the open switch.
    expect(open.components.S.voltage).toBeCloseTo(6, 9)
    expect(kinds(open)).toContain('noCurrent')
    for (const id of Object.keys(open.wires)) expect(open.wires[id]).toBe(0)

    const closed = solveCircuit(parts(true), wires)
    expect(closed.components.R.current).toBeCloseTo(6 / 10.5, 9)
    expect(closed.components.S.current).toBeCloseTo(6 / 10.5, 9)
  })

  it('warns about a short circuit and keeps every number finite', () => {
    const s = solveCircuit([battery('B', 6, 0.5), resistor('R', 10)], [w('B:a', 'R:a'), w('R:b', 'B:b'), w('B:a', 'B:b')])
    expect(s.ok).toBe(true)
    expect(s.warnings).toContainEqual({ kind: 'short', ids: ['B'] })
    expect(s.components.R.current).toBe(0)
    expect(Math.abs(s.components.B.current)).toBeCloseTo(12, 9)
    for (const r of Object.values(s.components)) {
      expect(Number.isFinite(r.current)).toBe(true)
      expect(Number.isFinite(r.voltage)).toBe(true)
    }
  })

  it('a short through an ammeter is still a short', () => {
    const s = solveCircuit([battery('B', 3, 0.5), { id: 'A', kind: 'ammeter' }], [w('B:a', 'A:a'), w('A:b', 'B:b')])
    expect(kinds(s)).toContain('short')
    expect(s.components.A.current).toBeCloseTo(6, 9)
  })

  it('an ideal battery shorted out is reported instead of producing NaN or Infinity', () => {
    const s = solveCircuit([battery('B', 6, 0)], [w('B:a', 'B:b')])
    expect(s.ok).toBe(false)
    expect(kinds(s)).toEqual(expect.arrayContaining(['short', 'singular']))
    expect(s.components.B.current).toBe(0)
  })

  it('battery + bulb: power and brightness follow P = V·I', () => {
    const bulb: CircuitComponent = { id: 'L', kind: 'bulb', ratedVoltage: 6, ratedPower: 3 }
    const R = bulbResistance(6, 3)
    expect(R).toBe(12)
    const s = solveCircuit([battery('B', 6, 0), bulb], [w('B:a', 'L:a'), w('L:b', 'B:b')])
    expect(s.components.L.current).toBeCloseTo(0.5, 9)
    expect(s.components.L.power).toBeCloseTo(3, 9)
    expect(s.components.L.brightness).toBeCloseTo(1, 9)

    const dim = solveCircuit([battery('B', 3, 0), bulb], [w('B:a', 'L:a'), w('L:b', 'B:b')])
    expect(dim.components.L.power).toBeCloseTo(0.75, 9)
    expect(dim.components.L.brightness).toBeCloseTo(0.25, 9)

    const hot = solveCircuit([battery('B', 12, 0), bulb], [w('B:a', 'L:a'), w('L:b', 'B:b')])
    expect(kinds(hot)).toContain('overload')
  })

  it('flags components with a loose terminal and a circuit without a battery', () => {
    const s = solveCircuit([resistor('R', 10), resistor('Q', 5)], [w('R:a', 'Q:a')])
    expect(s.ok).toBe(true)
    expect(s.warnings).toContainEqual({ kind: 'unconnected', ids: ['R', 'Q'] })
    expect(kinds(s)).toContain('noBattery')
    expect(s.components.R.current).toBe(0)
  })

  it('a separate, unpowered part of the network does not break the solution', () => {
    const s = solveCircuit(
      [battery('B', 6, 0), resistor('R', 6), resistor('X', 5), resistor('Y', 5)],
      [w('B:a', 'R:a'), w('R:b', 'B:b'), w('X:a', 'Y:a'), w('X:b', 'Y:b')],
    )
    expect(s.ok).toBe(true)
    expect(s.components.R.current).toBeCloseTo(1, 9)
    expect(s.components.X.current).toBe(0)
  })

  it('two ammeters in a loop of 0 Ω branches are marked indeterminate, not NaN', () => {
    const s = solveCircuit(
      [battery('B', 6, 0), resistor('R', 6), { id: 'A1', kind: 'ammeter' }, { id: 'A2', kind: 'ammeter' }],
      [w('B:a', 'A1:a'), w('B:a', 'A2:a'), w('A1:b', 'R:a'), w('A2:b', 'R:a'), w('R:b', 'B:b')],
    )
    expect(s.ok).toBe(true)
    expect(kinds(s)).toContain('zeroLoop')
    expect(s.components.R.current).toBeCloseTo(1, 9)
    expect(s.components.A2.indeterminate).toBe(true)
  })

  it('wire currents satisfy KCL along a series loop', () => {
    const wires = [w('B:a', 'R:a'), w('R:b', 'B:b')]
    const s = solveCircuit([battery('B', 6, 0), resistor('R', 3)], wires)
    // Current leaves the + terminal through the first wire and returns through the second.
    expect(s.wires[wires[0].id]).toBeCloseTo(2, 9)
    expect(s.wires[wires[1].id]).toBeCloseTo(2, 9)
  })

  it('gaussianSolve solves a small system and rejects a singular one', () => {
    expect(gaussianSolve([[2, 1], [1, 3]], [3, 5])!.map((v) => +v.toFixed(9))).toEqual([0.8, 1.4])
    expect(gaussianSolve([[1, 2], [2, 4]], [1, 2])).toBeNull()
  })
})
