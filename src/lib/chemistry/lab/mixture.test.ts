import { describe, expect, it } from 'vitest'
import { CHEMISTRY_ITEMS } from '../../../data/chemistryItems'
import { addTo, amountOf, appearance, emptyMixture, heatStep, ignite, phOf, portion, react, split, type Mixture } from './mixture'
import { RULES } from './rules'
import { reagentFor, SPECIES, type SpeciesId } from './species'

const take = (itemId: string, amount: number) => portion(reagentFor(itemId)!, amount)

/** Pours each [item, amount] into one vessel in order and collects the rule ids that fired. */
function mix(...steps: [string, number][]) {
  let m: Mixture = emptyMixture()
  const fired: string[] = []
  for (const [id, amount] of steps) {
    const r = addTo(m, take(id, amount))
    m = r.mixture
    fired.push(...r.events.map((e) => e.ruleId))
  }
  return { m, fired }
}

function heat(m: Mixture, seconds: number, max = 1000) {
  const fired: string[] = []
  for (let t = 0; t < seconds; t += 0.25) {
    const r = heatStep(m, 0.25, { max, strength: 1 })
    m = r.mixture
    fired.push(...r.events.map((e) => e.ruleId))
  }
  return { m, fired }
}

describe('virtual lab reagents', () => {
  it('every solution, solid substance and gas in the catalog supplies a reagent', () => {
    const missing = CHEMISTRY_ITEMS.filter((i) => ['solution', 'substance'].includes(i.category) || (i.id.startsWith('gas-') && i.formula)).filter((i) => !reagentFor(i.id))
    expect(missing.map((i) => i.id)).toEqual([])
  })

  it('every rule only names known species', () => {
    for (const rule of RULES) {
      for (const id of [...Object.keys(rule.reactants), ...Object.keys(rule.products ?? {}), ...(rule.catalysts ?? []), ...(rule.absent ?? [])]) {
        expect(SPECIES[id as SpeciesId], `${rule.id}: ${id}`).toBeDefined()
      }
    }
  })
})

describe('acid–base', () => {
  it('neutralises equal amounts of 1 M HCl and NaOH to pH 7 and warms the solution', () => {
    const { m, fired } = mix(['hcl-solution', 10], ['naoh-solution', 10])
    expect(fired).toContain('neutralisation')
    expect(phOf(m)).toBeCloseTo(7, 5)
    // 10 mmol × 57 kJ/mol = 570 J into 20 g of water → about +6.8 °C
    expect(m.temperature).toBeCloseTo(20 + 570 / (4.18 * 20), 1)
  })

  it('estimates pH for strong and weak acids and bases', () => {
    expect(phOf(take('hcl-solution', 10))).toBeCloseTo(0, 5)
    expect(phOf(mix(['hcl-solution', 1], ['distilled-water', 9]).m)).toBeCloseTo(1, 5)
    expect(phOf(take('ch3cooh-solution', 10))).toBeCloseTo(2.38, 2)
    expect(phOf(take('ammonia-solution', 10))).toBeCloseTo(11.625, 2)
    expect(phOf(take('distilled-water', 10))).toBe(7)
    expect(phOf(emptyMixture())).toBeNull()
  })

  it('turns phenolphthalein pink in alkali and leaves it colourless in acid', () => {
    const pink = appearance(mix(['naoh-solution', 10], ['phenolphthalein-solution', 0.5]).m)
    const clear = appearance(mix(['hcl-solution', 10], ['phenolphthalein-solution', 0.5]).m)
    expect(pink.liquid!.opacity).toBeGreaterThan(clear.liquid!.opacity + 0.2)
  })
})

describe('precipitation and gas evolution', () => {
  it('precipitates copper(II) hydroxide with the limiting reagent deciding the amount', () => {
    // 10 mL of 0.5 M CuSO₄ = 5 mmol Cu²⁺; 4 mL of 1 M NaOH = 4 mmol OH⁻ → 2 mmol Cu(OH)₂
    const { m, fired } = mix(['cuso4-solution', 10], ['naoh-solution', 4])
    expect(fired).toContain('cu-hydroxide')
    expect(amountOf(m, 'Cu(OH)2(s)')).toBeCloseTo(2, 6)
    expect(amountOf(m, 'Cu2+')).toBeCloseTo(3, 6)
    expect(appearance(m).cloud).not.toBeNull()
  })

  it('identifies chloride and sulfate ions', () => {
    expect(mix(['nacl-solution', 5], ['agno3-solution', 2]).fired).toContain('silver-chloride')
    expect(mix(['h2so4-solution', 5], ['bacl2-solution', 2]).fired).toContain('barium-sulfate')
    expect(mix(['ki-solution', 5], ['agno3-solution', 2]).fired).toContain('silver-iodide')
  })

  it('releases CO₂ from carbonates and turns limewater milky', () => {
    expect(mix(['na2co3-solution', 5], ['hcl-solution', 10]).fired).toContain('carbonate-acid')
    const lime = mix(['limewater', 20], ['gas-co2', 5])
    expect(lime.fired).toContain('limewater-co2')
    expect(amountOf(lime.m, 'CaCO3(s)')).toBeGreaterThan(0)
  })

  it('dissolves metals above hydrogen in acid but not copper', () => {
    const mg = mix(['hcl-solution', 10], ['substance-mg', 0.1])
    expect(mg.fired).toContain('mg-acid')
    expect(amountOf(mg.m, 'Mg(s)')).toBe(0)
    const cu = mix(['hcl-solution', 10], ['substance-cu', 1])
    expect(cu.fired).toEqual(['cu-acid-none'])
    expect(amountOf(cu.m, 'Cu(s)')).toBeCloseTo(1000 / 63.55, 3)
  })

  it('makes sodium hydroxide when sodium meets water', () => {
    const { m, fired } = mix(['distilled-water', 50], ['substance-na', 0.23])
    expect(fired).toContain('na-water')
    expect(phOf(m)!).toBeGreaterThan(12)
  })

  it('lets iron displace copper from copper(II) sulfate', () => {
    const { m, fired } = mix(['cuso4-solution', 10], ['substance-fe', 1])
    expect(fired).toContain('fe-cuso4')
    expect(amountOf(m, 'Cu(s)')).toBeCloseTo(5, 6)
  })

  it('dissolves copper(II) hydroxide in excess ammonia', () => {
    const little = mix(['cuso4-solution', 5], ['ammonia-solution', 2])
    expect(little.fired).toContain('cu-ammonia')
    const lots = addTo(little.m, take('ammonia-solution', 20))
    expect(lots.events.map((e) => e.ruleId)).toContain('cu-ammonia-complex')
    expect(amountOf(lots.mixture, 'Cu(OH)2(s)')).toBe(0)
  })

  it('needs the MnO₂ catalyst to decompose hydrogen peroxide', () => {
    expect(mix(['h2o2-solution', 10]).fired).not.toContain('peroxide-catalyst')
    const { m, fired } = mix(['h2o2-solution', 10], ['substance-mno2', 0.5])
    expect(fired).toContain('peroxide-catalyst')
    expect(amountOf(m, 'MnO2(s)')).toBeCloseTo(500 / 86.94, 4)
  })
})

describe('heating', () => {
  it('boils water away and leaves dissolved salt as crystals', () => {
    const { m: start } = mix(['nacl-solution', 2])
    const { m } = heat(start, 60)
    expect(m.volume).toBe(0)
    expect(appearance(m).residue).not.toBeNull()
  })

  it('dehydrates blue copper sulfate only once it is dry and hot', () => {
    const blue = portion(reagentFor('substance-cuso4-5h2o')!, 1)
    const { m, fired } = heat(blue, 20)
    expect(fired).toContain('cuso4-dehydration')
    expect(amountOf(m, 'CuSO4·5H2O(s)')).toBeLessThan(0.01)
    const back = react({ ...m, volume: 5 })
    expect(back.events.map((e) => e.ruleId)).toContain('cuso4-hydration')
  })

  it('needs a Bunsen flame (not a spirit lamp) to decompose calcium carbonate', () => {
    const chalk = portion(reagentFor('substance-caco3')!, 1)
    expect(heat(chalk, 20, 650).fired).not.toContain('caco3-decomposition')
    expect(heat(chalk, 20, 1000).fired).toContain('caco3-decomposition')
  })
})

describe('lit splint tests', () => {
  it('pops with hydrogen, relights in oxygen and goes out in CO₂', () => {
    expect(ignite(take('gas-h2', 250)).events.map((e) => e.ruleId)).toEqual(['hydrogen-pop'])
    expect(ignite(take('gas-o2', 250)).events.map((e) => e.ruleId)).toEqual(['oxygen-relights'])
    expect(ignite(take('gas-co2', 250)).events.map((e) => e.ruleId)).toEqual(['flame-out'])
  })

  it('forms white ammonium chloride smoke from the two gases', () => {
    const { m, fired } = mix(['gas-nh3', 100], ['gas-hcl', 100])
    expect(fired).toContain('ammonium-chloride-smoke')
    expect(amountOf(m, 'NH4Cl(s)')).toBeGreaterThan(0)
  })
})

describe('pouring', () => {
  it('splits a mixture in proportion to the volume poured', () => {
    const { taken, rest } = split(take('cuso4-solution', 20), 5)
    expect(taken.volume).toBe(5)
    expect(amountOf(taken, 'Cu2+')).toBeCloseTo(2.5, 6)
    expect(amountOf(rest, 'Cu2+')).toBeCloseTo(7.5, 6)
  })
})
