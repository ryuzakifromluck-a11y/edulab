/** School chemistry of chapter II: formulas, masses, the mole, valency and balancing. Pure functions. */
import type { Tri } from './types.ts'

/** Relative atomic masses as rounded in school problems. */
export const AR = {
  H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31,
  S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, Ba: 137,
} as const
export type Symbol_ = keyof typeof AR

export const AVOGADRO = 6.02e23

/** Counts the atoms in a formula such as `H2SO4` or `Al(OH)3`. */
export function parseFormula(formula: string): Record<string, number> {
  const tokens = formula.match(/[A-Z][a-z]?|\d+|\(|\)/g) ?? []
  if (tokens.join('') !== formula || !tokens.length) throw new Error(`Bad formula: ${formula}`)
  const stack: Record<string, number>[] = [{}]
  const add = (into: Record<string, number>, from: Record<string, number>, times: number) => {
    for (const [el, n] of Object.entries(from)) into[el] = (into[el] ?? 0) + n * times
  }
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const count = () => (/^\d+$/.test(tokens[i + 1] ?? '') ? Number(tokens[++i]) : 1)
    if (token === '(') stack.push({})
    else if (token === ')') {
      const group = stack.pop()!
      if (!stack.length) throw new Error(`Bad formula: ${formula}`)
      add(stack[stack.length - 1], group, count())
    } else if (/^\d+$/.test(token)) throw new Error(`Bad formula: ${formula}`)
    else add(stack[stack.length - 1], { [token]: 1 }, count())
  }
  if (stack.length !== 1) throw new Error(`Bad formula: ${formula}`)
  return stack[0]
}

/** Relative molecular mass: the sum of the atomic masses. */
export function molecularMass(formula: string): number {
  return Object.entries(parseFormula(formula)).reduce((sum, [el, n]) => {
    const ar = AR[el as Symbol_]
    if (ar === undefined) throw new Error(`Unknown element: ${el}`)
    return sum + ar * n
  }, 0)
}

/** Mass fraction of each element, 0–1, in the order they appear. */
export const massFractions = (formula: string) => {
  const mr = molecularMass(formula)
  return Object.entries(parseFormula(formula)).map(([el, n]) => ({ el, count: n, mass: AR[el as Symbol_] * n, fraction: (AR[el as Symbol_] * n) / mr }))
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** Indices of a two-element compound from the two valencies (least common multiple rule). */
export function indices(first: number, second: number): [number, number] {
  const lcm = (first * second) / gcd(first, second)
  return [lcm / first, lcm / second]
}

export const binaryFormula = (a: string, va: number, b: string, vb: number) => {
  const [i, j] = indices(va, vb)
  return `${a}${i > 1 ? i : ''}${b}${j > 1 ? j : ''}`
}

/** Average atomic mass of two isotopes; `share` is the percentage of the first one. */
export const averageMass = (a: number, b: number, share: number) => (a * share + b * (100 - share)) / 100

export interface Equation {
  left: string[]
  right: string[]
  /** Smallest whole coefficients, left side first. */
  answer: number[]
}

/** Atoms of each element on both sides for the chosen coefficients. */
export function atomBalance(equation: Pick<Equation, 'left' | 'right'>, coefficients: number[]) {
  const side = (formulas: string[], offset: number) => {
    const total: Record<string, number> = {}
    formulas.forEach((f, i) => {
      for (const [el, n] of Object.entries(parseFormula(f))) total[el] = (total[el] ?? 0) + n * coefficients[offset + i]
    })
    return total
  }
  const left = side(equation.left, 0)
  const right = side(equation.right, equation.left.length)
  return Object.keys({ ...left, ...right }).map((el) => ({ el, left: left[el] ?? 0, right: right[el] ?? 0 }))
}

export const isBalanced = (equation: Pick<Equation, 'left' | 'right'>, coefficients: number[]) => atomBalance(equation, coefficients).every((row) => row.left === row.right)

/** The first twenty elements, for the atom builder. `mass` is the mass number of the commonest isotope. */
export const ELEMENTS: { symbol: string; mass: number; name: Tri }[] = [
  { symbol: 'H', mass: 1, name: ['Hydrogen', 'Vodorod', 'Водород'] },
  { symbol: 'He', mass: 4, name: ['Helium', 'Geliy', 'Гелий'] },
  { symbol: 'Li', mass: 7, name: ['Lithium', 'Litiy', 'Литий'] },
  { symbol: 'Be', mass: 9, name: ['Beryllium', 'Berilliy', 'Бериллий'] },
  { symbol: 'B', mass: 11, name: ['Boron', 'Bor', 'Бор'] },
  { symbol: 'C', mass: 12, name: ['Carbon', 'Uglerod', 'Углерод'] },
  { symbol: 'N', mass: 14, name: ['Nitrogen', 'Azot', 'Азот'] },
  { symbol: 'O', mass: 16, name: ['Oxygen', 'Kislorod', 'Кислород'] },
  { symbol: 'F', mass: 19, name: ['Fluorine', 'Ftor', 'Фтор'] },
  { symbol: 'Ne', mass: 20, name: ['Neon', 'Neon', 'Неон'] },
  { symbol: 'Na', mass: 23, name: ['Sodium', 'Natriy', 'Натрий'] },
  { symbol: 'Mg', mass: 24, name: ['Magnesium', 'Magniy', 'Магний'] },
  { symbol: 'Al', mass: 27, name: ['Aluminium', 'Alyuminiy', 'Алюминий'] },
  { symbol: 'Si', mass: 28, name: ['Silicon', 'Kremniy', 'Кремний'] },
  { symbol: 'P', mass: 31, name: ['Phosphorus', 'Fosfor', 'Фосфор'] },
  { symbol: 'S', mass: 32, name: ['Sulfur', 'Oltingugurt', 'Сера'] },
  { symbol: 'Cl', mass: 35, name: ['Chlorine', 'Xlor', 'Хлор'] },
  { symbol: 'Ar', mass: 40, name: ['Argon', 'Argon', 'Аргон'] },
  { symbol: 'K', mass: 39, name: ['Potassium', 'Kaliy', 'Калий'] },
  { symbol: 'Ca', mass: 40, name: ['Calcium', 'Kalsiy', 'Кальций'] },
]

/** Electrons on each shell for up to 20 electrons: 2, 8, 8, 2. */
export function shells(electrons: number): number[] {
  const out: number[] = []
  let left = electrons
  for (const room of [2, 8, 8, 2]) {
    if (left <= 0) break
    out.push(Math.min(room, left))
    left -= room
  }
  return out
}

/** Reads a typed number, accepting a decimal comma. */
export const readNumber = (text: string) => (text.trim() === '' ? NaN : Number(text.trim().replace(/\s/g, '').replace(',', '.')))

/** Right if within 1 % of the expected value, which forgives school rounding. */
export const closeEnough = (given: number, expected: number) => Math.abs(given - expected) <= Math.abs(expected) * 0.01 + 1e-9
