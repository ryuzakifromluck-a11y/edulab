import { useCallback, useMemo, useState } from 'react'
import { solveCircuit, type CircuitWire, type ComponentKind, type TerminalRef } from '../../engines/circuitBuilder'
import { clampX, clampY, freeSpot, makePart, MAX_PARTS, newId, parseTerminal, snap, starterCircuit, type BuilderCircuit, type Part } from './model'

export type Selection = { type: 'part'; id: string } | { type: 'wire'; id: string } | null

export function useCircuitBuilder() {
  const [circuit, setCircuit] = useState<BuilderCircuit>(starterCircuit)
  const [selection, setSelection] = useState<Selection>(null)
  /** First terminal of a wire being drawn. */
  const [pending, setPending] = useState<TerminalRef | null>(null)
  const { parts, wires } = circuit

  const solution = useMemo(() => solveCircuit(parts, wires), [parts, wires])

  const addPart = useCallback(
    (kind: ComponentKind, at?: { x: number; y: number }): Part | null => {
      if (parts.length >= MAX_PARTS) return null
      const spot = at ?? freeSpot(parts)
      const added = makePart(kind, spot.x, spot.y, parts)
      setCircuit((c) => ({ ...c, parts: [...c.parts, added] }))
      setSelection({ type: 'part', id: added.id })
      return added
    },
    [parts],
  )

  const updatePart = useCallback((id: string, patch: Partial<Part>) => {
    setCircuit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
  }, [])

  const movePart = useCallback(
    (id: string, x: number, y: number) => updatePart(id, { x: clampX(snap(x)), y: clampY(snap(y)) }),
    [updatePart],
  )

  const rotatePart = useCallback((id: string) => {
    setCircuit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === id ? { ...p, vertical: !p.vertical } : p)) }))
  }, [])

  const toggleSwitch = useCallback((id: string) => {
    setCircuit((c) => ({ ...c, parts: c.parts.map((p) => (p.id === id && p.kind === 'switch' ? { ...p, closed: !p.closed } : p)) }))
  }, [])

  const removePart = useCallback((id: string) => {
    setCircuit((c) => ({
      parts: c.parts.filter((p) => p.id !== id),
      wires: c.wires.filter((w) => parseTerminal(w.from).id !== id && parseTerminal(w.to).id !== id),
    }))
    setSelection((s) => (s?.type === 'part' && s.id === id ? null : s))
    setPending((t) => (t && parseTerminal(t).id === id ? null : t))
  }, [])

  const removeWire = useCallback((id: string) => {
    setCircuit((c) => ({ ...c, wires: c.wires.filter((w) => w.id !== id) }))
    setSelection((s) => (s?.type === 'wire' && s.id === id ? null : s))
  }, [])

  const removeSelected = useCallback(() => {
    if (selection?.type === 'part') removePart(selection.id)
    else if (selection?.type === 'wire') removeWire(selection.id)
  }, [selection, removePart, removeWire])

  /**
   * Click on a terminal: the first click starts a wire, the second finishes it.
   * Returns 'started', 'connected', 'cancelled' or 'duplicate' for announcements.
   */
  const clickTerminal = useCallback(
    (ref: TerminalRef): 'started' | 'connected' | 'cancelled' | 'duplicate' => {
      if (!pending) {
        setPending(ref)
        return 'started'
      }
      if (pending === ref) {
        setPending(null)
        return 'cancelled'
      }
      const exists = wires.some((w) => (w.from === pending && w.to === ref) || (w.from === ref && w.to === pending))
      setPending(null)
      if (exists) return 'duplicate'
      const wire: CircuitWire = { id: newId('w'), from: pending, to: ref }
      setCircuit((c) => ({ ...c, wires: [...c.wires, wire] }))
      setSelection({ type: 'wire', id: wire.id })
      return 'connected'
    },
    [pending, wires],
  )

  const reset = useCallback(() => {
    setCircuit(starterCircuit())
    setSelection(null)
    setPending(null)
  }, [])

  const clear = useCallback(() => {
    setCircuit({ parts: [], wires: [] })
    setSelection(null)
    setPending(null)
  }, [])

  return {
    parts,
    wires,
    solution,
    selection,
    setSelection,
    pending,
    setPending,
    addPart,
    updatePart,
    movePart,
    rotatePart,
    toggleSwitch,
    removePart,
    removeWire,
    removeSelected,
    clickTerminal,
    reset,
    clear,
  }
}

export type CircuitBuilderController = ReturnType<typeof useCircuitBuilder>
