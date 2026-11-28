import { describe, expect, it } from 'vitest'
import labPage from '../../../public/vlab/chemical/virtuallab.html?raw'
import presets from '../../../public/vlab/js/edulab-presets.js?raw'
import { mixedOrder } from '../../components/grade7/mixedOrder'
import { CHAPTER1_LESSONS } from './chapter1'
import { CHAPTER2_LESSONS } from './chapter2'
import { CHAPTER3_LESSONS } from './chapter3'
import { AIR_GASES, fireState, roomOxygen } from './air'
import { CHAPTER4_LESSONS } from './chapter4'
import { CHAPTER5_LESSONS } from './chapter5'
import { CHAPTER6_LESSONS } from './chapter6'
import { CHAPTER7_LESSONS } from './chapter7'
import { CHAPTER8_LESSONS } from './chapter8'
import { BODY_ELEMENTS, elementMass } from './body'
import { EXPERIMENTS, experimentPath } from '../experiments'
import { displacesHydrogen, indicators, medium, metalWithAcid, METALS } from './acids'
import { ELEMENT_TABLE, groupLabel, position } from './elements'
import { LESSON_TITLES } from './titles'
import { ALL_LESSONS, chapterOf, findLesson } from './chapters'
import { atomBalance, averageMass, binaryFormula, closeEnough, ELEMENTS, isBalanced, massFractions, molecularMass, parseFormula, readNumber, shells } from './chemistry'
import { METHODS, MIXTURES, NAILS, RUST_DAYS, rustCover } from './models'
import { UI } from './ui'

/** Every [en, uz, ru] text anywhere inside a value (arrays made only of strings). */
function texts(value: unknown, out: string[][] = []): string[][] {
  if (Array.isArray(value)) {
    if (value.length > 0 && value.every((v) => typeof v === 'string')) out.push(value as string[])
    else value.forEach((v) => texts(v, out))
  } else if (value && typeof value === 'object') Object.values(value).forEach((v) => texts(v, out))
  return out
}

describe('grade 7 chemistry lessons', () => {
  it('has the topics in textbook order, with ids unique across chapters', () => {
    expect(CHAPTER1_LESSONS.map((l) => l.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(CHAPTER2_LESSONS.map((l) => l.no)).toEqual(Array.from({ length: 14 }, (_, i) => 11 + i))
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(65)
    expect(CHAPTER8_LESSONS.map((l) => l.no)).toEqual([1, 2, 3, 4])
    expect(CHAPTER7_LESSONS.map((l) => l.no)).toEqual([1, 2, 3, 4, 5])
    expect(CHAPTER6_LESSONS.map((l) => l.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(CHAPTER5_LESSONS.map((l) => l.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(CHAPTER4_LESSONS.map((l) => l.no)).toEqual(Array.from({ length: 11 }, (_, i) => i + 1))
    expect(CHAPTER3_LESSONS.map((l) => l.no)).toEqual([1, 2, 3, 4])
    expect(Object.keys(LESSON_TITLES).sort()).toEqual(ALL_LESSONS.map((l) => l.id).sort())
    expect(chapterOf('mole')?.lessons).toBe(CHAPTER2_LESSONS)
    expect(findLesson('salt-purification')?.no).toBe(6)
    expect(findLesson('nope')).toBeUndefined()
  })

  it('gives every text in English, Uzbek and Russian', () => {
    const lessons = ALL_LESSONS.map(({ title, summary, points, activities, quiz }) => ({
      title,
      summary,
      points,
      quiz,
      activities: activities.map((a) => [a.title, 'steps' in a ? a.steps : [], 'groups' in a ? a.groups : [], 'items' in a ? a.items : []]),
    }))
    const all = texts([lessons, UI, METHODS, MIXTURES.map((m) => [m.name, m.result]), NAILS.map((n) => [n.name, n.why])])
    expect(all.length).toBeGreaterThan(200)
    for (const t of all) {
      expect(t, t[0]).toHaveLength(3)
      expect(
        t.every((s) => s.trim() !== ''),
        t[0],
      ).toBe(true)
    }
  })

  it('has answerable quizzes and sorting tasks', () => {
    for (const lesson of ALL_LESSONS) {
      expect(lesson.quiz.length, lesson.id).toBeGreaterThan(0)
      for (const item of lesson.quiz) expect(item.options[item.correct], lesson.id).toBeDefined()
      for (const a of lesson.activities) {
        if (a.kind === 'sort') for (const item of a.items) expect(a.groups[item.group], lesson.id).toBeDefined()
        if (a.kind === 'order') expect(new Set(mixedOrder(a.items.length)).size).toBe(a.items.length)
      }
    }
  })

  it('only asks for benches that the laboratory defines', () => {
    for (const lesson of ALL_LESSONS) for (const a of lesson.activities) if (a.kind === 'lab') expect(presets).toContain(`'${a.preset}':`)
    expect(labPage).toContain('js/edulab-presets.js')
  })

  it('rusts the nails in the right order', () => {
    const at = (id: string) => rustCover(NAILS.find((n) => n.id === id)!.rate, RUST_DAYS)
    expect(at('salt')).toBeGreaterThan(at('copper'))
    expect(at('copper')).toBeGreaterThan(at('water'))
    expect(at('water')).toBeGreaterThan(at('zinc'))
    expect(rustCover(1, 0)).toBe(0)
  })

  it('has a mixture for every separation method', () => {
    expect(new Set(MIXTURES.map((m) => m.method)).size).toBe(Object.keys(METHODS).length)
  })
})

describe('grade 7 school chemistry', () => {
  it('counts atoms, including brackets', () => {
    expect(parseFormula('H2SO4')).toEqual({ H: 2, S: 1, O: 4 })
    expect(parseFormula('Al(OH)3')).toEqual({ Al: 1, O: 3, H: 3 })
    expect(() => parseFormula('Al(OH')).toThrow()
    expect(() => parseFormula('h2o')).toThrow()
  })

  it('finds molecular masses and mass fractions', () => {
    expect(molecularMass('H2O')).toBe(18)
    expect(molecularMass('H2SO4')).toBe(98)
    expect(molecularMass('Al(OH)3')).toBe(78)
    expect(molecularMass('NaCl')).toBe(58.5)
    expect(massFractions('CuSO4').reduce((sum, p) => sum + p.fraction, 0)).toBeCloseTo(1)
    expect(averageMass(35, 37, 75)).toBe(35.5)
  })

  it('writes formulas from valencies', () => {
    expect(binaryFormula('Si', 4, 'N', 3)).toBe('Si3N4')
    expect(binaryFormula('C', 4, 'O', 2)).toBe('CO2')
    expect(binaryFormula('Al', 3, 'O', 2)).toBe('Al2O3')
    expect(binaryFormula('Mg', 2, 'O', 2)).toBe('MgO')
  })

  it('has a balancing answer for every equation of the lessons', () => {
    const equations = ALL_LESSONS.flatMap((l) => l.activities.flatMap((a) => (a.kind === 'balance' ? a.equations : [])))
    expect(equations.length).toBeGreaterThan(8)
    for (const e of equations) {
      expect(e.answer).toHaveLength(e.left.length + e.right.length)
      expect(isBalanced(e, e.answer), `${e.left.join('+')}`).toBe(true)
    }
    expect(atomBalance({ left: ['Mg', 'O2'], right: ['MgO'] }, [1, 1, 1])).toContainEqual({ el: 'O', left: 2, right: 1 })
  })

  it('has formulas every calculator can weigh', () => {
    for (const l of ALL_LESSONS) for (const a of l.activities) if (a.kind === 'mass' || a.kind === 'mole') for (const f of a.formulas) expect(molecularMass(f), f).toBeGreaterThan(0)
  })

  it('has atom targets the builder can reach', () => {
    for (const l of ALL_LESSONS)
      for (const a of l.activities)
        if (a.kind === 'atom')
          for (const t of a.targets) {
            expect(ELEMENTS[t.z - 1]).toBeDefined()
            expect(t.a - t.z).toBeGreaterThanOrEqual(0)
            expect(t.a - t.z).toBeLessThanOrEqual(24)
          }
    expect(shells(11)).toEqual([2, 8, 1])
    expect(shells(20)).toEqual([2, 8, 8, 2])
  })

  it('reads answers with a decimal comma and forgives rounding', () => {
    expect(readNumber(' 0,25 ')).toBe(0.25)
    expect(readNumber('')).toBeNaN()
    expect(closeEnough(53.3, 53.33)).toBe(true)
    expect(closeEnough(54.5, 53.33)).toBe(false)
  })

  it('gives numbers that match the problems', () => {
    const answers = ALL_LESSONS.flatMap((l) => l.activities.flatMap((a) => (a.kind === 'problems' ? a.items.map((i) => i.answer) : [])))
    expect(answers).toContain(molecularMass('CH4'))
    expect(answers).toContain(0.25 * molecularMass('Fe2O3'))
    expect(answers.every((n) => Number.isFinite(n) && n > 0)).toBe(true)
  })
})

describe('grade 7 periodic table', () => {
  const by = (symbol: string) => ELEMENT_TABLE.find((e) => e.symbol === symbol)!

  it('has 118 elements with unique symbols and names in three languages', () => {
    expect(ELEMENT_TABLE).toHaveLength(118)
    expect(new Set(ELEMENT_TABLE.map((e) => e.symbol)).size).toBe(118)
    for (const e of ELEMENT_TABLE) expect(e.name.every(Boolean) && Number(e.mass.replace(/[[\]]/g, '')) > 0, e.symbol).toBe(true)
  })

  it('puts elements in their periods and groups, one per cell', () => {
    expect(position(1)).toEqual({ period: 1, column: 1 })
    expect(position(2)).toEqual({ period: 1, column: 18 })
    expect([by('Si').period, groupLabel(by('Si').column!)]).toEqual([3, 'IVA'])
    expect([by('F').period, groupLabel(by('F').column!)]).toEqual([2, 'VIIA'])
    expect([by('Fe').period, by('Fe').column]).toEqual([4, 8])
    expect([by('Au').period, by('Au').column]).toEqual([6, 11])
    expect([by('Og').period, by('Og').column]).toEqual([7, 18])
    expect(by('Gd').column).toBeUndefined()
    const cells = ELEMENT_TABLE.filter((e) => e.column).map((e) => `${e.period}-${e.column}`)
    expect(new Set(cells).size).toBe(cells.length)
    expect(ELEMENT_TABLE.filter((e) => !e.column)).toHaveLength(30)
  })

  it('marks the natural families', () => {
    const family = (f: string) => ELEMENT_TABLE.filter((e) => e.family === f).map((e) => e.symbol)
    expect(family('alkali')).toEqual(['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'])
    expect(family('halogen').slice(0, 5)).toEqual(['F', 'Cl', 'Br', 'I', 'At'])
    expect(family('chalcogen')).toEqual(['O', 'S', 'Se', 'Te', 'Po'])
    expect(family('noble').slice(0, 6)).toEqual(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'])
  })

  it('has "find it" tasks whose answer matches the question', () => {
    const tasks = ALL_LESSONS.flatMap((l) => l.activities.flatMap((a) => (a.kind === 'table' ? a.tasks : [])))
    expect(tasks.length).toBeGreaterThan(5)
    for (const task of tasks) expect(ELEMENT_TABLE[task.z - 1], task.question[0]).toBeDefined()
    expect(ELEMENT_TABLE[13].symbol).toBe('Si')
  })
})

describe('grade 7 air and burning', () => {
  it('adds up the air and finds the oxygen of a room', () => {
    expect(AIR_GASES.reduce((sum, g) => sum + g.percent, 0)).toBeCloseTo(100, 5)
    expect(roomOxygen(4, 4, 3)).toBeCloseTo(10.08)
  })

  it('burns only with fuel, oxygen and heat together', () => {
    expect(fireState(false, 'paper', 21, 400)).toBe('noFuel')
    expect(fireState(true, 'paper', 10, 400)).toBe('noOxygen')
    expect(fireState(true, 'paper', 21, 100)).toBe('tooCold')
    expect(fireState(true, 'paper', 21, 250)).toBe('burning')
    expect(fireState(true, 'phosphorus', 21, 40)).toBe('burning')
    expect(fireState(true, 'petrol', 35, 300)).toBe('fierce')
  })
})

describe('grade 7 acids', () => {
  it('lets only metals before hydrogen react, with balanced equations', () => {
    expect(displacesHydrogen('Zn')).toBe(true)
    expect(displacesHydrogen('Cu')).toBe(false)
    for (const metal of METALS)
      for (const acid of ['HCl', 'H2SO4'] as const) {
        const equation = metalWithAcid(metal.symbol, metal.valency, acid)
        expect(equation === null, metal.symbol).toBe(metal.speed === 'none')
        if (equation) expect(isBalanced(equation, equation.answer), `${metal.symbol} ${acid}`).toBe(true)
      }
  })

  it('colours the indicators by pH', () => {
    expect(indicators(2)).toEqual({ litmus: 'red', methylOrange: 'red', phenolphthalein: 'colourless' })
    expect(indicators(7)).toEqual({ litmus: 'purple', methylOrange: 'yellow', phenolphthalein: 'colourless' })
    expect(indicators(11)).toEqual({ litmus: 'blue', methylOrange: 'yellow', phenolphthalein: 'pink' })
    expect([medium(3), medium(7), medium(9)]).toEqual(['acidic', 'neutral', 'alkaline'])
  })
})

describe('grade 7 links to full experiments', () => {
  it('point at experiments that exist and are ready', () => {
    const ready = EXPERIMENTS.filter((e) => e.status === 'available').map(experimentPath)
    const links = ALL_LESSONS.flatMap((l) => l.activities.flatMap((a) => (a.kind === 'link' ? [a.to] : [])))
    expect(links.length).toBeGreaterThan(0)
    for (const to of links) expect(ready).toContain(to)
  })
})

describe('grade 7 elements of the body', () => {
  it('adds up to the whole body, mostly O, C, H and N', () => {
    expect(BODY_ELEMENTS.reduce((sum, e) => sum + e.percent, 0)).toBeCloseTo(100)
    expect(BODY_ELEMENTS.slice(0, 4).reduce((sum, e) => sum + e.percent, 0)).toBeCloseTo(96.3)
    expect(elementMass(40, 65)).toBe(26)
  })
})
