import type { Localized } from '../types'

/**
 * Chemical species tracked inside a Virtual Laboratory vessel. Amounts are kept in millimoles
 * (mmol); liquid volume is tracked separately in mL. Dissolved ions are listed one by one so that
 * reaction rules can be written as ionic equations (Cu²⁺ + 2OH⁻ → Cu(OH)₂↓).
 */

export type Phase = 'aq' | 's' | 'g'

export interface SpeciesDef {
  /** Display formula with sub/superscripts. */
  label: string
  phase: Phase
  /** Colour the species gives a solution (aq) or the colour of the solid (s). */
  color?: string
  /**
   * How strongly a dissolved species colours the solution, per mol/L. Permanganate is intensely
   * coloured even at 0.01 mol/L, copper(II) needs ~0.1 mol/L to look clearly blue.
   */
  tint?: number
  /** g/mol, used to turn grams of a solid into mmol and back. */
  molarMass?: number
}

export const SPECIES = {
  // Ions and dissolved molecules
  'H+': { label: 'H⁺', phase: 'aq' },
  'OH-': { label: 'OH⁻', phase: 'aq' },
  'Na+': { label: 'Na⁺', phase: 'aq' },
  'K+': { label: 'K⁺', phase: 'aq' },
  'Li+': { label: 'Li⁺', phase: 'aq' },
  'Ca2+': { label: 'Ca²⁺', phase: 'aq' },
  'Ba2+': { label: 'Ba²⁺', phase: 'aq' },
  'Sr2+': { label: 'Sr²⁺', phase: 'aq' },
  'Mg2+': { label: 'Mg²⁺', phase: 'aq' },
  'Zn2+': { label: 'Zn²⁺', phase: 'aq' },
  'Al3+': { label: 'Al³⁺', phase: 'aq' },
  'Cu2+': { label: 'Cu²⁺', phase: 'aq', color: '#2f7fd6', tint: 9 },
  'Cu(NH3)4 2+': { label: '[Cu(NH₃)₄]²⁺', phase: 'aq', color: '#1b2fb8', tint: 30 },
  'Fe2+': { label: 'Fe²⁺', phase: 'aq', color: '#9fd08a', tint: 6 },
  'Fe3+': { label: 'Fe³⁺', phase: 'aq', color: '#c98a2a', tint: 12 },
  'Ag+': { label: 'Ag⁺', phase: 'aq' },
  'Mn2+': { label: 'Mn²⁺', phase: 'aq' },
  'NH4+': { label: 'NH₄⁺', phase: 'aq' },
  'Cl-': { label: 'Cl⁻', phase: 'aq' },
  'I-': { label: 'I⁻', phase: 'aq' },
  'NO3-': { label: 'NO₃⁻', phase: 'aq' },
  'SO4 2-': { label: 'SO₄²⁻', phase: 'aq' },
  'CO3 2-': { label: 'CO₃²⁻', phase: 'aq' },
  'MnO4-': { label: 'MnO₄⁻', phase: 'aq', color: '#8e1f9e', tint: 250 },
  'CH3COOH': { label: 'CH₃COOH', phase: 'aq' },
  'CH3COO-': { label: 'CH₃COO⁻', phase: 'aq' },
  NH3: { label: 'NH₃', phase: 'aq' },
  H2O2: { label: 'H₂O₂', phase: 'aq' },
  C2H5OH: { label: 'C₂H₅OH', phase: 'aq' },
  I2: { label: 'I₂', phase: 'aq', color: '#a0522d', tint: 60 },
  'starch-I2': { label: 'I₂·starch', phase: 'aq', color: '#141a4a', tint: 400 },
  starch: { label: '(C₆H₁₀O₅)ₙ', phase: 'aq' },
  'CO2(aq)': { label: 'CO₂', phase: 'aq' },
  // Indicators (colour comes from the pH, see indicatorColor)
  phenolphthalein: { label: 'Phph', phase: 'aq' },
  'methyl-orange': { label: 'MO', phase: 'aq' },
  litmus: { label: 'Litmus', phase: 'aq' },
  'universal-indicator': { label: 'UI', phase: 'aq' },
  // Solids
  'Na(s)': { label: 'Na', phase: 's', color: '#d3d6db', molarMass: 22.99 },
  'K(s)': { label: 'K', phase: 's', color: '#cfcad8', molarMass: 39.1 },
  'Li(s)': { label: 'Li', phase: 's', color: '#c9ced6', molarMass: 6.94 },
  'Ca(s)': { label: 'Ca', phase: 's', color: '#d8d4cb', molarMass: 40.08 },
  'Mg(s)': { label: 'Mg', phase: 's', color: '#c4c8cc', molarMass: 24.31 },
  'Al(s)': { label: 'Al', phase: 's', color: '#d0d5db', molarMass: 26.98 },
  'Zn(s)': { label: 'Zn', phase: 's', color: '#b9c0c7', molarMass: 65.38 },
  'Fe(s)': { label: 'Fe', phase: 's', color: '#8a8d91', molarMass: 55.85 },
  'Cu(s)': { label: 'Cu', phase: 's', color: '#b87333', molarMass: 63.55 },
  'Ag(s)': { label: 'Ag', phase: 's', color: '#d9dde3', molarMass: 107.87 },
  'C(s)': { label: 'C', phase: 's', color: '#2f3033', molarMass: 12.01 },
  'S(s)': { label: 'S', phase: 's', color: '#f2d23c', molarMass: 32.06 },
  'P4(s)': { label: 'P₄', phase: 's', color: '#f1ecc8', molarMass: 123.9 },
  'I2(s)': { label: 'I₂', phase: 's', color: '#3b2a4a', molarMass: 253.8 },
  'CaCO3(s)': { label: 'CaCO₃', phase: 's', color: '#f2efe8', molarMass: 100.09 },
  'CaO(s)': { label: 'CaO', phase: 's', color: '#f4f2ea', molarMass: 56.08 },
  'MnO2(s)': { label: 'MnO₂', phase: 's', color: '#2a2a2c', molarMass: 86.94 },
  'MgO(s)': { label: 'MgO', phase: 's', color: '#f4f4f1', molarMass: 40.3 },
  'CuO(s)': { label: 'CuO', phase: 's', color: '#26211f', molarMass: 79.55 },
  'Fe2O3(s)': { label: 'Fe₂O₃', phase: 's', color: '#8e3a1c', molarMass: 159.69 },
  'KMnO4(s)': { label: 'KMnO₄', phase: 's', color: '#4a1450', molarMass: 158.03 },
  'K2MnO4(s)': { label: 'K₂MnO₄', phase: 's', color: '#1f4a2a', molarMass: 197.13 },
  'KClO3(s)': { label: 'KClO₃', phase: 's', color: '#f5f5f3', molarMass: 122.55 },
  'KCl(s)': { label: 'KCl', phase: 's', color: '#f3f3f5', molarMass: 74.55 },
  'NaCl(s)': { label: 'NaCl', phase: 's', color: '#f7f7f7', molarMass: 58.44 },
  'CaCl2(s)': { label: 'CaCl₂', phase: 's', color: '#f1f0ec', molarMass: 110.98 },
  'BaCl2(s)': { label: 'BaCl₂', phase: 's', color: '#f4f4f2', molarMass: 208.23 },
  'SrCl2(s)': { label: 'SrCl₂', phase: 's', color: '#f5f3f3', molarMass: 158.53 },
  'CuCl2(s)': { label: 'CuCl₂', phase: 's', color: '#3fa9a1', molarMass: 134.45 },
  'Na2CO3(s)': { label: 'Na₂CO₃', phase: 's', color: '#f7f7f5', molarMass: 105.99 },
  'Na2SO4(s)': { label: 'Na₂SO₄', phase: 's', color: '#f6f6f4', molarMass: 142.04 },
  'phenolphthalein(s)': { label: 'C₂₀H₁₄O₄', phase: 's', color: '#fbfaf5', molarMass: 318.32 },
  'CuSO4·5H2O(s)': { label: 'CuSO₄·5H₂O', phase: 's', color: '#2f74c0', molarMass: 249.69 },
  'CuSO4(s)': { label: 'CuSO₄', phase: 's', color: '#ecefe9', molarMass: 159.61 },
  'paraffin(s)': { label: 'CₙH₂ₙ₊₂', phase: 's', color: '#f3eedb', molarMass: 352 },
  'starch(s)': { label: '(C₆H₁₀O₅)ₙ', phase: 's', color: '#f7f5ee', molarMass: 162.14 },
  'paper(s)': { label: '(C₆H₁₀O₅)ₙ', phase: 's', color: '#fdfdfb', molarMass: 162.14 },
  'aspirin(s)': { label: 'C₉H₈O₄', phase: 's', color: '#fafafa', molarMass: 180.16 },
  'vitamin-c(s)': { label: 'C₆H₈O₆', phase: 's', color: '#fbf6e4', molarMass: 176.12 },
  // Precipitates
  'Cu(OH)2(s)': { label: 'Cu(OH)₂', phase: 's', color: '#4f9be8', molarMass: 97.56 },
  'Fe(OH)3(s)': { label: 'Fe(OH)₃', phase: 's', color: '#9a4b1c', molarMass: 106.87 },
  'Fe(OH)2(s)': { label: 'Fe(OH)₂', phase: 's', color: '#7fa37a', molarMass: 89.86 },
  'AgCl(s)': { label: 'AgCl', phase: 's', color: '#f4f4f4', molarMass: 143.32 },
  'AgI(s)': { label: 'AgI', phase: 's', color: '#f2df6b', molarMass: 234.77 },
  'BaSO4(s)': { label: 'BaSO₄', phase: 's', color: '#fafafa', molarMass: 233.38 },
  'BaCO3(s)': { label: 'BaCO₃', phase: 's', color: '#f6f6f6', molarMass: 197.34 },
  'Mg(OH)2(s)': { label: 'Mg(OH)₂', phase: 's', color: '#f5f5f5', molarMass: 58.32 },
  'Al(OH)3(s)': { label: 'Al(OH)₃', phase: 's', color: '#f3f5f7', molarMass: 78 },
  'Zn(OH)2(s)': { label: 'Zn(OH)₂', phase: 's', color: '#f4f6f8', molarMass: 99.4 },
  'NH4Cl(s)': { label: 'NH₄Cl', phase: 's', color: '#f7f7f7', molarMass: 53.49 },
  'FeS(s)': { label: 'FeS', phase: 's', color: '#2b2622', molarMass: 87.91 },
  // Gases held in a gas jar
  'CO2(g)': { label: 'CO₂', phase: 'g' },
  'O2(g)': { label: 'O₂', phase: 'g' },
  'H2(g)': { label: 'H₂', phase: 'g' },
  'N2(g)': { label: 'N₂', phase: 'g' },
  'Cl2(g)': { label: 'Cl₂', phase: 'g', color: '#bed246' },
  'NO2(g)': { label: 'NO₂', phase: 'g', color: '#aa501e' },
  'NH3(g)': { label: 'NH₃', phase: 'g' },
  'SO2(g)': { label: 'SO₂', phase: 'g' },
  'CH4(g)': { label: 'CH₄', phase: 'g' },
  'HCl(g)': { label: 'HCl', phase: 'g' },
  'I2(g)': { label: 'I₂', phase: 'g', color: '#8c3caa' },
} as const satisfies Record<string, SpeciesDef>

export type SpeciesId = keyof typeof SPECIES

export const speciesDef = (id: SpeciesId): SpeciesDef => SPECIES[id]

/** Litres of gas per mol at room conditions, so a 250 mL gas jar holds about 10 mmol. */
export const MOLAR_GAS_VOLUME = 24

// ---------------------------------------------------------------------------------------------
// What each catalog item puts into a vessel.

export interface SolutionSource {
  kind: 'solution'
  /** mmol of each species per mL of solution (numerically mol/L). */
  perMl: Partial<Record<SpeciesId, number>>
}

export interface SolidSource {
  kind: 'solid'
  species: SpeciesId
  molarMass: number
  /** Salts and metals that colour a flame when held in it (flame test). */
  flame?: string
}

export interface GasSource {
  kind: 'gas'
  species: SpeciesId
}

export type ReagentSource = SolutionSource | SolidSource | GasSource

const sol = (perMl: SolutionSource['perMl']): SolutionSource => ({ kind: 'solution', perMl })

/** Solution bottles in the item catalog, keyed by item id. */
export const SOLUTION_SOURCES: Record<string, SolutionSource> = {
  'hcl-solution': sol({ 'H+': 1, 'Cl-': 1 }),
  'h2so4-solution': sol({ 'H+': 1, 'SO4 2-': 0.5 }),
  'hno3-solution': sol({ 'H+': 1, 'NO3-': 1 }),
  'ch3cooh-solution': sol({ CH3COOH: 1 }),
  'naoh-solution': sol({ 'Na+': 1, 'OH-': 1 }),
  limewater: sol({ 'Ca2+': 0.02, 'OH-': 0.04 }),
  'ammonia-solution': sol({ NH3: 1 }),
  'na2co3-solution': sol({ 'Na+': 2, 'CO3 2-': 1 }),
  'nacl-solution': sol({ 'Na+': 1, 'Cl-': 1 }),
  'cuso4-solution': sol({ 'Cu2+': 0.5, 'SO4 2-': 0.5 }),
  'fecl3-solution': sol({ 'Fe3+': 0.1, 'Cl-': 0.3 }),
  'agno3-solution': sol({ 'Ag+': 0.1, 'NO3-': 0.1 }),
  'bacl2-solution': sol({ 'Ba2+': 0.1, 'Cl-': 0.2 }),
  'ki-solution': sol({ 'K+': 0.1, 'I-': 0.1 }),
  'kmno4-solution': sol({ 'K+': 0.01, 'MnO4-': 0.01 }),
  'h2o2-solution': sol({ H2O2: 0.88 }),
  'phenolphthalein-solution': sol({ phenolphthalein: 0.01 }),
  'methyl-orange': sol({ 'methyl-orange': 0.01 }),
  'litmus-solution': sol({ litmus: 0.01 }),
  'universal-indicator': sol({ 'universal-indicator': 0.01 }),
  ethanol: sol({ C2H5OH: 16.3 }),
  'distilled-water': sol({}),
}

const solid = (species: SpeciesId, flame?: string): SolidSource => ({ kind: 'solid', species, molarMass: (SPECIES[species] as SpeciesDef).molarMass ?? 100, flame })

const NA = '#ffb51e'
const K = '#b07cf0'
const CA = '#ff6a2a'
const CU = '#3fd18a'

/** Solid substances, keyed by substance id (the catalog item id is `substance-<id>`). */
export const SOLID_SOURCES: Record<string, SolidSource> = {
  li: solid('Li(s)', '#e3263b'),
  na: solid('Na(s)', NA),
  k: solid('K(s)', K),
  mg: solid('Mg(s)'),
  ca: solid('Ca(s)', CA),
  al: solid('Al(s)'),
  fe: solid('Fe(s)'),
  cu: solid('Cu(s)', CU),
  zn: solid('Zn(s)'),
  c: solid('C(s)'),
  p4: solid('P4(s)'),
  s: solid('S(s)'),
  i2: solid('I2(s)'),
  nacl: solid('NaCl(s)', NA),
  kcl: solid('KCl(s)', K),
  cacl2: solid('CaCl2(s)', CA),
  bacl2: solid('BaCl2(s)', '#b6e05a'),
  srcl2: solid('SrCl2(s)', '#ff1f3d'),
  cucl2: solid('CuCl2(s)', CU),
  'cuso4-5h2o': solid('CuSO4·5H2O(s)', CU),
  caco3: solid('CaCO3(s)', CA),
  kclo3: solid('KClO3(s)', K),
  kmno4: solid('KMnO4(s)', K),
  mno2: solid('MnO2(s)'),
  mgo: solid('MgO(s)'),
  cuo: solid('CuO(s)'),
  fe2o3: solid('Fe2O3(s)'),
  na2co3: solid('Na2CO3(s)', NA),
  na2so4: solid('Na2SO4(s)', NA),
  c6h8o6: solid('vitamin-c(s)'),
  c9h8o4: solid('aspirin(s)'),
  phenolphthalein: solid('phenolphthalein(s)'),
  starch: solid('starch(s)'),
  paraffin: solid('paraffin(s)'),
  'filter-paper': solid('paper(s)'),
}

/** Soluble solids: the ions (mmol per mmol of solid) they release once there is water. */
export const SOLUBLE: Partial<Record<SpeciesId, Partial<Record<SpeciesId, number>>>> = {
  'NaCl(s)': { 'Na+': 1, 'Cl-': 1 },
  'KCl(s)': { 'K+': 1, 'Cl-': 1 },
  'CaCl2(s)': { 'Ca2+': 1, 'Cl-': 2 },
  'BaCl2(s)': { 'Ba2+': 1, 'Cl-': 2 },
  'SrCl2(s)': { 'Sr2+': 1, 'Cl-': 2 },
  'CuCl2(s)': { 'Cu2+': 1, 'Cl-': 2 },
  'CuSO4·5H2O(s)': { 'Cu2+': 1, 'SO4 2-': 1 },
  'CuSO4(s)': { 'Cu2+': 1, 'SO4 2-': 1 },
  'KMnO4(s)': { 'K+': 1, 'MnO4-': 1 },
  'Na2CO3(s)': { 'Na+': 2, 'CO3 2-': 1 },
  'Na2SO4(s)': { 'Na+': 2, 'SO4 2-': 1 },
  'phenolphthalein(s)': { phenolphthalein: 1 },
  'starch(s)': { starch: 1 },
  'I2(s)': { I2: 1 },
}

/** Gas jars in the item catalog, keyed by item id. */
export const GAS_SOURCES: Record<string, GasSource> = {
  'gas-h2': { kind: 'gas', species: 'H2(g)' },
  'gas-o2': { kind: 'gas', species: 'O2(g)' },
  'gas-n2': { kind: 'gas', species: 'N2(g)' },
  'gas-co2': { kind: 'gas', species: 'CO2(g)' },
  'gas-cl2': { kind: 'gas', species: 'Cl2(g)' },
  'gas-no2': { kind: 'gas', species: 'NO2(g)' },
  'gas-nh3': { kind: 'gas', species: 'NH3(g)' },
  'gas-so2': { kind: 'gas', species: 'SO2(g)' },
  'gas-ch4': { kind: 'gas', species: 'CH4(g)' },
  'gas-hcl': { kind: 'gas', species: 'HCl(g)' },
  'gas-i2-vapour': { kind: 'gas', species: 'I2(g)' },
}

/** The reagent a catalog item supplies, if any. */
export function reagentFor(itemId: string): ReagentSource | null {
  if (SOLUTION_SOURCES[itemId]) return SOLUTION_SOURCES[itemId]
  if (GAS_SOURCES[itemId]) return GAS_SOURCES[itemId]
  if (itemId.startsWith('substance-')) return SOLID_SOURCES[itemId.slice('substance-'.length)] ?? null
  return null
}

/** Names of a few product species that have no catalog item, for the contents list. */
export const SPECIES_NAMES: Partial<Record<SpeciesId, Localized>> = {
  'Cu(OH)2(s)': { en: 'Copper(II) hydroxide', uz: 'Mis(II) gidroksid', ru: 'Гидроксид меди(II)' },
  'Fe(OH)3(s)': { en: 'Iron(III) hydroxide', uz: 'Temir(III) gidroksid', ru: 'Гидроксид железа(III)' },
  'AgCl(s)': { en: 'Silver chloride', uz: 'Kumush xlorid', ru: 'Хлорид серебра' },
  'AgI(s)': { en: 'Silver iodide', uz: 'Kumush yodid', ru: 'Иодид серебра' },
  'BaSO4(s)': { en: 'Barium sulfate', uz: 'Bariy sulfat', ru: 'Сульфат бария' },
  'BaCO3(s)': { en: 'Barium carbonate', uz: 'Bariy karbonat', ru: 'Карбонат бария' },
  'Ag(s)': { en: 'Silver', uz: 'Kumush', ru: 'Серебро' },
}
