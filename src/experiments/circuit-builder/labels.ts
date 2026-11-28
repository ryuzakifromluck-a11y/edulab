import { useTranslation } from 'react-i18next'
import type { ComponentResult, TerminalRef, TerminalSide } from '../../engines/circuitBuilder'
import { fmt, fmtSig } from '../../lib/format'
import { parseTerminal, type Part } from './model'

export const PART_MIME = 'text/x-edulab-circuit-part'

/** Human-readable name of a terminal, e.g. "B1 +" or "R1 left". */
export function useTerminalName(parts: Part[]) {
  const { t } = useTranslation()
  return (ref: TerminalRef) => {
    const { id, side } = parseTerminal(ref)
    const p = parts.find((x) => x.id === id)
    if (!p) return ref
    return `${p.label} ${sideName(t, p, side)}`
  }
}

function sideName(t: (k: string) => string, p: Part, side: TerminalSide) {
  if (p.kind === 'battery') return side === 'a' ? '+' : '−'
  if (p.vertical) return t(side === 'a' ? 'exp.circuitBuilder.terminal.top' : 'exp.circuitBuilder.terminal.bottom')
  return t(side === 'a' ? 'exp.circuitBuilder.terminal.left' : 'exp.circuitBuilder.terminal.right')
}

/** Reading shown next to a part on the board; every number comes from the solver. */
export function partReading(p: Part, r: ComponentResult | undefined): string {
  if (!r) return ''
  const amps = r.indeterminate ? '? A' : `${fmtSig(Math.abs(r.current), 3)} A`
  switch (p.kind) {
    case 'ammeter':
      return amps
    case 'voltmeter':
      return `${fmt(Math.abs(r.voltage), 2)} V`
    case 'switch':
      return p.closed ? amps : `${fmt(Math.abs(r.voltage), 2)} V`
    case 'battery':
      return `${fmtSig(Math.abs(r.current), 3)} A`
    default:
      return `${fmtSig(Math.abs(r.current), 3)} A · ${fmt(Math.abs(r.voltage), 2)} V`
  }
}

export function partValue(p: Part): string {
  switch (p.kind) {
    case 'battery':
      return `${fmt(p.emf ?? 0, 1)} V`
    case 'resistor':
      return `${fmt(p.resistance ?? 0, 0)} Ω`
    case 'bulb':
      return `${fmt(p.ratedVoltage ?? 0, 1)} V ${fmt(p.ratedPower ?? 0, 1)} W`
    default:
      return ''
  }
}
