import { RULES, type ReactionRule } from './rules'
import { MOLAR_GAS_VOLUME, SOLUBLE, SPECIES, type ReagentSource, type SpeciesId } from './species'

/**
 * The contents of one Virtual Laboratory vessel and the pure functions that change them: adding
 * reagents, pouring, reacting, heating and testing with a lit splint. Nothing here touches the
 * DOM, so the chemistry is unit-tested on its own (see mixture.test.ts).
 */

export interface Mixture {
  /** Liquid volume in mL (0 for a dry vessel). */
  volume: number
  /** °C */
  temperature: number
  /** mmol of each species. */
  species: Partial<Record<SpeciesId, number>>
}

export interface ReactionEvent {
  ruleId: string
  /** Units of reaction (mmol of the equation as written). */
  extent: number
}

export const ROOM_TEMP = 20
const EPS = 1e-6
/** Specific heat of the solution, J/(g·K), with 1 mL ≈ 1 g. */
const SPECIFIC_HEAT = 4.18

export const emptyMixture = (): Mixture => ({ volume: 0, temperature: ROOM_TEMP, species: {} })

const clone = (m: Mixture): Mixture => ({ volume: m.volume, temperature: m.temperature, species: { ...m.species } })

export const amountOf = (m: Mixture, id: SpeciesId) => m.species[id] ?? 0

function put(m: Mixture, id: SpeciesId, delta: number) {
  const next = (m.species[id] ?? 0) + delta
  if (next > EPS) m.species[id] = next
  else delete m.species[id]
}

export const isEmpty = (m: Mixture) => m.volume <= EPS && Object.keys(m.species).length === 0

/** Mixes two portions; temperature is the heat-capacity weighted mean (solids count a little). */
export function combine(a: Mixture, b: Mixture): Mixture {
  const wa = a.volume + 0.5
  const wb = b.volume + 0.5
  const out = clone(a)
  out.volume = a.volume + b.volume
  out.temperature = isEmpty(a) ? b.temperature : isEmpty(b) ? a.temperature : (a.temperature * wa + b.temperature * wb) / (wa + wb)
  for (const [id, n] of Object.entries(b.species) as [SpeciesId, number][]) put(out, id, n)
  return out
}

/** A portion of a reagent from the catalog: mL of solution, g of solid or mL of gas. */
export function portion(source: ReagentSource, amount: number): Mixture {
  const m = emptyMixture()
  if (source.kind === 'solution') {
    m.volume = amount
    for (const [id, perMl] of Object.entries(source.perMl) as [SpeciesId, number][]) put(m, id, perMl * amount)
  } else if (source.kind === 'solid') {
    put(m, source.species, (amount / source.molarMass) * 1000)
  } else {
    put(m, source.species, amount / MOLAR_GAS_VOLUME)
  }
  return m
}

/**
 * Splits off `ml` of a mixture for pouring. Dissolved species and suspended precipitate go with
 * the liquid in proportion; a dry vessel tips out everything.
 */
export function split(m: Mixture, ml: number): { taken: Mixture; rest: Mixture } {
  const f = m.volume > EPS ? Math.min(1, ml / m.volume) : 1
  const taken: Mixture = { volume: m.volume * f, temperature: m.temperature, species: {} }
  const rest: Mixture = { volume: m.volume - taken.volume, temperature: m.temperature, species: {} }
  for (const [id, n] of Object.entries(m.species) as [SpeciesId, number][]) {
    put(taken, id, n * f)
    put(rest, id, n * (1 - f))
  }
  return { taken, rest }
}

// ---------------------------------------------------------------------------------------------
// Reactions

function applicable(m: Mixture, rule: ReactionRule): boolean {
  if (rule.water === true && m.volume <= EPS) return false
  if (rule.water === false && m.volume > EPS) return false
  if (rule.minTemp !== undefined && m.temperature < rule.minTemp) return false
  if (rule.absent?.some((id) => amountOf(m, id) > EPS)) return false
  if (rule.catalysts?.some((id) => amountOf(m, id) <= EPS)) return false
  return (Object.keys(rule.reactants) as SpeciesId[]).every((id) => amountOf(m, id) > EPS)
}

/** How many units of the rule the vessel's contents allow (limited by the scarcest reactant). */
function maxExtent(m: Mixture, rule: ReactionRule) {
  let extent = Infinity
  for (const [id, coef] of Object.entries(rule.reactants) as [SpeciesId, number][]) extent = Math.min(extent, amountOf(m, id) / coef)
  return extent
}

function apply(m: Mixture, rule: ReactionRule, extent: number) {
  for (const [id, coef] of Object.entries(rule.reactants) as [SpeciesId, number][]) put(m, id, -coef * extent)
  for (const [id, coef] of Object.entries(rule.products ?? {}) as [SpeciesId, number][]) put(m, id, coef * extent)
  if (rule.enthalpy && m.volume > EPS) {
    // q (J) = -ΔH (kJ/mol) × extent (mmol); ΔT = q / (c · m)
    const dT = (-rule.enthalpy * extent) / (SPECIFIC_HEAT * Math.max(m.volume, 2))
    m.temperature = Math.min(boilingPoint(m), m.temperature + dT)
  }
}

const record = (events: Map<string, number>, id: string, extent: number) => events.set(id, (events.get(id) ?? 0) + extent)

const toEvents = (events: Map<string, number>): ReactionEvent[] => [...events].map(([ruleId, extent]) => ({ ruleId, extent }))

/** Soluble solids dissolve as soon as there is water. */
function dissolve(m: Mixture) {
  if (m.volume <= EPS) return false
  let changed = false
  for (const [solid, ions] of Object.entries(SOLUBLE) as [SpeciesId, Partial<Record<SpeciesId, number>>][]) {
    const n = amountOf(m, solid)
    if (n <= EPS) continue
    put(m, solid, -n)
    for (const [ion, k] of Object.entries(ions) as [SpeciesId, number][]) put(m, ion, k * n)
    changed = true
  }
  return changed
}

/** Gases left over in a liquid bubble out of an open vessel. */
function releaseGases(m: Mixture) {
  if (m.volume <= EPS) return
  for (const id of Object.keys(m.species) as SpeciesId[]) if (SPECIES[id].phase === 'g') delete m.species[id]
}

/**
 * Runs every instant reaction (precipitation, neutralisation, gas evolution, displacement…) until
 * nothing more can happen. Heat-driven and lit-splint rules are left to heatStep and ignite.
 */
export function react(input: Mixture): { mixture: Mixture; events: ReactionEvent[] } {
  const m = clone(input)
  const events = new Map<string, number>()
  for (let pass = 0; pass < 40; pass++) {
    let changed = false
    for (const rule of RULES) {
      if (rule.ignite || rule.minTemp !== undefined || !applicable(m, rule)) continue
      if (rule.inert) {
        if (!events.has(rule.id)) record(events, rule.id, 0)
        continue
      }
      const extent = maxExtent(m, rule)
      if (extent <= EPS) continue
      apply(m, rule, extent)
      record(events, rule.id, extent)
      changed = true
    }
    if (dissolve(m)) changed = true
    if (!changed) break
  }
  releaseGases(m)
  return { mixture: m, events: toEvents(events) }
}

/** Adds a portion to a vessel and lets it react. */
export function addTo(m: Mixture, added: Mixture) {
  return react(combine(m, added))
}

/** Brings a lit splint to the vessel: tests for H₂, O₂, CO₂ and lights flammable contents. */
export function ignite(input: Mixture): { mixture: Mixture; events: ReactionEvent[] } {
  const m = clone(input)
  const events = new Map<string, number>()
  for (const rule of RULES) {
    if (!rule.ignite || !applicable(m, rule)) continue
    if (rule.inert) {
      record(events, rule.id, 0)
      continue
    }
    const extent = maxExtent(m, rule)
    apply(m, rule, extent)
    record(events, rule.id, extent)
  }
  return { mixture: m, events: toEvents(events) }
}

// ---------------------------------------------------------------------------------------------
// Heating

/** Ethanol-rich liquids boil lower than water. */
export function boilingPoint(m: Mixture) {
  if (m.volume <= EPS) return Infinity
  const ethanolMl = (amountOf(m, 'C2H5OH') * 46.07) / 789
  return ethanolMl / m.volume > 0.5 ? 78 : 100
}

export interface HeatSource {
  /** Flame temperature reached by a dry solid in the vessel (°C). */
  max: number
  /** 0–1: how well the vessel sits in the flame. */
  strength: number
}

/**
 * Advances the vessel's temperature by `dt` seconds. A heated liquid warms up to its boiling point
 * and then evaporates; once it is dry, solids heat further and heat-driven rules run gradually.
 */
export function heatStep(input: Mixture, dt: number, heat: HeatSource | null): { mixture: Mixture; events: ReactionEvent[]; boiling: boolean } {
  const m = clone(input)
  const events = new Map<string, number>()
  let boiling = false
  if (heat && heat.strength > 0) {
    const k = 0.35 * heat.strength * (25 / (25 + m.volume))
    const target = Math.min(heat.max, boilingPoint(m))
    m.temperature += (target - m.temperature) * (1 - Math.exp(-k * dt))
    if (m.volume > EPS && m.temperature >= boilingPoint(m) - 0.5) {
      boiling = true
      m.temperature = boilingPoint(m)
      const before = m.volume
      m.volume = Math.max(0, m.volume - 0.6 * heat.strength * dt)
      // Ethanol boils off with the liquid; dissolved solids stay behind as crystals.
      const ethanol = amountOf(m, 'C2H5OH')
      if (ethanol > 0) put(m, 'C2H5OH', ethanol * (m.volume / before - 1))
      if (m.volume < 0.05) m.volume = 0
    }
  } else {
    m.temperature += (ROOM_TEMP - m.temperature) * (1 - Math.exp(-0.05 * dt))
  }

  for (const rule of RULES) {
    if (rule.minTemp === undefined || !applicable(m, rule)) continue
    const full = maxExtent(m, rule)
    // Thermal decompositions take a few seconds in the flame rather than happening at once.
    const extent = full < 0.01 ? full : full * (1 - Math.exp(-dt / 1.5))
    apply(m, rule, extent)
    record(events, rule.id, extent)
  }
  if (events.size) {
    const after = react(m)
    for (const e of after.events) record(events, e.ruleId, e.extent)
    return { mixture: after.mixture, events: toEvents(events), boiling }
  }
  return { mixture: m, events: [], boiling }
}

// ---------------------------------------------------------------------------------------------
// Measurements

const molar = (m: Mixture, id: SpeciesId) => amountOf(m, id) / m.volume
const clampPh = (v: number) => Math.min(14, Math.max(0, v))

/**
 * Estimated pH. Strong acid or alkali left over decides it exactly; otherwise the usual school
 * approximations for weak acids, weak bases and buffers are used (pKa/pKb values at 25 °C).
 * Returns null for a dry vessel.
 */
export function phOf(m: Mixture): number | null {
  if (m.volume <= EPS) return null
  const h = molar(m, 'H+')
  const oh = molar(m, 'OH-')
  if (h > 1e-7) return clampPh(-Math.log10(h))
  if (oh > 1e-7) return clampPh(14 + Math.log10(oh))

  const weakAcid = (pKa: number, acid: number, base = 0) => (acid > 1e-9 ? (base > 1e-9 ? pKa + Math.log10(base / acid) : 0.5 * (pKa - Math.log10(acid))) : null)
  const weakBase = (pKb: number, base: number, acid = 0) => (base > 1e-9 ? 14 - (acid > 1e-9 ? pKb + Math.log10(acid / base) : 0.5 * (pKb - Math.log10(base))) : null)

  const acids = [
    weakAcid(4.76, molar(m, 'CH3COOH'), molar(m, 'CH3COO-')),
    weakAcid(6.35, molar(m, 'CO2(aq)')),
    weakAcid(2.2, molar(m, 'Fe3+')),
    weakAcid(5, molar(m, 'Al3+')),
    weakAcid(7.5, molar(m, 'Cu2+')),
  ].filter((v): v is number => v !== null)
  const bases = [
    weakBase(4.75, molar(m, 'NH3'), molar(m, 'NH4+')),
    weakBase(3.67, molar(m, 'CO3 2-')),
  ].filter((v): v is number => v !== null)
  if (bases.length) return clampPh(Math.max(...bases))
  if (acids.length) return clampPh(Math.min(...acids))
  // Salts of a weak partner on their own.
  const ammonium = weakAcid(9.25, molar(m, 'NH4+'))
  if (ammonium !== null) return clampPh(ammonium)
  const acetate = weakBase(9.24, molar(m, 'CH3COO-'))
  if (acetate !== null) return clampPh(acetate)
  return 7
}

/** Mass in grams of everything that is not water. */
export function soluteMass(m: Mixture) {
  let g = 0
  for (const [id, n] of Object.entries(m.species) as [SpeciesId, number][]) {
    const def = SPECIES[id] as { molarMass?: number }
    if (def.molarMass) g += (n * def.molarMass) / 1000
  }
  return g + (amountOf(m, 'C2H5OH') * 46.07) / 1000
}

// ---------------------------------------------------------------------------------------------
// Appearance

type Rgb = [number, number, number]

const hex = (c: string): Rgb => {
  const v = parseInt(c.slice(1), 16)
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}
const toHex = ([r, g, b]: Rgb) => `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`

const UNIVERSAL: string[] = ['#c81e1e', '#d93a1f', '#e8611f', '#f08a24', '#f2b52a', '#e8d73a', '#b7d53e', '#5fb94a', '#2f9e6c', '#2a8f9c', '#2a6fb8', '#344fb5', '#4b3a9e', '#5b2c8c', '#4a2373']

/** Colour an acid–base indicator shows at a given pH; null where it is colourless. */
export function indicatorColor(indicator: 'phenolphthalein' | 'methyl-orange' | 'litmus' | 'universal-indicator', pH: number): string | null {
  switch (indicator) {
    case 'phenolphthalein':
      return pH < 8.2 ? null : pH < 10 ? '#ea5aa0' : '#d6156f'
    case 'methyl-orange':
      return pH < 3.1 ? '#d7263d' : pH < 4.4 ? '#f08a24' : '#f2c230'
    case 'litmus':
      return pH < 5 ? '#d23a3a' : pH <= 8 ? '#7b3fa0' : '#2f5fc4'
    case 'universal-indicator':
      return UNIVERSAL[Math.round(Math.min(14, Math.max(0, pH)))]
  }
}

const INDICATORS = ['phenolphthalein', 'methyl-orange', 'litmus', 'universal-indicator'] as const

/** Insoluble products that cloud the liquid before settling. */
export const PRECIPITATES: SpeciesId[] = [
  'Cu(OH)2(s)',
  'Fe(OH)3(s)',
  'Fe(OH)2(s)',
  'Mg(OH)2(s)',
  'Zn(OH)2(s)',
  'Al(OH)3(s)',
  'AgCl(s)',
  'AgI(s)',
  'BaSO4(s)',
  'BaCO3(s)',
  'NH4Cl(s)',
]

export interface Appearance {
  /** Liquid colour and opacity; null for a dry vessel. */
  liquid: { color: string; opacity: number } | null
  /** Suspended precipitate: colour and 0–1 cloudiness. */
  cloud: { color: string; amount: number } | null
  /** Solid pieces at the bottom, biggest first (grams). */
  solids: { id: SpeciesId; color: string; grams: number }[]
  /** Dissolved salts left as crystals after the liquid boiled away. */
  residue: string | null
  /** Coloured gas filling a dry vessel. */
  gas: string | null
}

const WATER: Rgb = [196, 222, 255]

export function appearance(m: Mixture): Appearance {
  const solids: Appearance['solids'] = []
  let cloudWeight = 0
  let cloudColor: Rgb = [0, 0, 0]
  for (const [id, n] of Object.entries(m.species) as [SpeciesId, number][]) {
    const def = SPECIES[id] as { phase: string; color?: string; molarMass?: number }
    if (def.phase !== 's' || !def.color) continue
    const grams = (n * (def.molarMass ?? 100)) / 1000
    if (m.volume > 0 && PRECIPITATES.includes(id)) {
      const c = hex(def.color)
      cloudColor = cloudColor.map((v, i) => v + c[i] * grams) as Rgb
      cloudWeight += grams
    }
    solids.push({ id, color: def.color, grams })
  }
  solids.sort((a, b) => b.grams - a.grams)

  let liquid: Appearance['liquid'] = null
  let residue: string | null = null
  const dissolved = (Object.entries(m.species) as [SpeciesId, number][]).filter(([id]) => SPECIES[id].phase === 'aq')
  if (m.volume > EPS) {
    const pH = phOf(m) ?? 7
    let weight = 0
    let rgb: Rgb = [0, 0, 0]
    const add = (color: string, w: number) => {
      const c = hex(color)
      rgb = rgb.map((v, i) => v + c[i] * w) as Rgb
      weight += w
    }
    for (const [id, n] of dissolved) {
      const def = SPECIES[id] as { color?: string; tint?: number }
      if (def.color && def.tint) add(def.color, def.tint * (n / m.volume))
    }
    for (const ind of INDICATORS) {
      if (amountOf(m, ind) <= EPS) continue
      const c = indicatorColor(ind, pH)
      if (c) add(c, 3 * Math.min(1, (amountOf(m, ind) / m.volume) * 2000))
    }
    const strength = 1 - Math.exp(-weight)
    const mixed: Rgb = weight > 0 ? (rgb.map((v) => v / weight) as Rgb) : WATER
    const color = WATER.map((w, i) => w + (mixed[i] - w) * Math.min(1, strength * 1.4)) as Rgb
    liquid = { color: toHex(color), opacity: 0.35 + 0.55 * strength }
  } else if (dissolved.some(([id]) => !['H+', 'OH-', 'CO2(aq)', 'C2H5OH', 'NH3', 'H2O2', 'CH3COOH'].includes(id))) {
    const coloured = dissolved.map(([id]) => SPECIES[id] as { color?: string }).find((d) => d.color)
    residue = coloured?.color ?? '#f4f4f4'
  }

  const cloud = cloudWeight > 0 && m.volume > 0 ? { color: toHex(cloudColor.map((v) => v / cloudWeight) as Rgb), amount: Math.min(1, (cloudWeight / m.volume) * 25) } : null
  const gasDef = m.volume <= EPS ? (Object.keys(m.species) as SpeciesId[]).map((id) => SPECIES[id] as { phase: string; color?: string }).find((d) => d.phase === 'g' && d.color) : undefined
  return { liquid, cloud, solids, residue, gas: gasDef?.color ?? null }
}
