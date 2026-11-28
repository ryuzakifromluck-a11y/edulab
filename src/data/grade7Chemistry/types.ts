import type { Equation } from './chemistry.ts'

/** Text in English, Uzbek and Russian, in that order. */
export type Tri = readonly [en: string, uz: string, ru: string]

export const triIndex = (language: string) => (language.startsWith('uz') ? 1 : language.startsWith('ru') ? 2 : 0)
export const tri = (text: Tri, language: string) => text[triIndex(language)]

export interface QuizItem {
  question: Tri
  options: Tri[]
  correct: number
  why: Tri
}

/** Names of the ready-made benches in `public/vlab/js/edulab-presets.js`. */
export type LabPreset = 'g7-apparatus' | 'g7-salt' | 'g7-states' | 'g7-phenomena' | 'g7-starch' | 'g7-burning' | 'g7-diffusion' | 'g7-compound' | 'g7-weigh' | 'g7-equations' | 'g7-alkali' | 'g7-catalyst' | 'g7-candle' | 'g7-oxygen' | 'g7-burn-oxygen' | 'g7-oxides' | 'g7-hydrogen' | 'g7-acids' | 'g7-metals' | 'g7-electrolysis' | 'g7-dissolving' | 'g7-water-oxides' | 'g7-neutralisation' | 'g7-purify' | 'g7-food' | 'g7-apple' | 'g7-oil-spill'

export type Activity =
  /** The virtual laboratory with the lesson's apparatus on the bench. */
  | { kind: 'lab'; preset: LabPreset; title: Tri; steps: Tri[] }
  /** Put every item into one of the groups. */
  | { kind: 'sort'; title: Tri; groups: Tri[]; items: { text: Tri; group: number; why?: Tri }[] }
  /** Tap the cards from the earliest to the latest. `items` are listed in the right order. */
  | { kind: 'order'; title: Tri; items: { text: Tri; note: Tri }[] }
  /** Choose the method that separates each mixture. */
  | { kind: 'separate'; title: Tri }
  /** Four iron nails watched for two weeks. */
  | { kind: 'rust'; title: Tri }
  /** Build atoms from protons, neutrons and electrons; `targets` are atomic and mass numbers. */
  | { kind: 'atom'; title: Tri; targets: { z: number; a: number }[] }
  /** The average atomic mass of chlorine from its two isotopes. */
  | { kind: 'isotope'; title: Tri }
  /** Formulas from valencies. */
  | { kind: 'formula'; title: Tri }
  /** Molecular mass and mass fractions. */
  | { kind: 'mass'; title: Tri; formulas: string[] }
  /** Moles, grams and particles. */
  | { kind: 'mole'; title: Tri; formulas: string[] }
  /** Choose the coefficients of equations. */
  | { kind: 'balance'; title: Tri; equations: Equation[] }
  /** The interactive periodic table with elements to find (`z` is the atomic number). */
  | { kind: 'table'; title: Tri; tasks: { question: Tri; z: number }[] }
  /** What air is made of, and the oxygen in a room. */
  | { kind: 'air'; title: Tri }
  /** Fuel, oxygen and temperature: does it burn? */
  | { kind: 'fire'; title: Tri }
  /** The three zones of a flame. */
  | { kind: 'flame'; title: Tri }
  /** Metals in dilute acids against the activity series. */
  | { kind: 'metals'; title: Tri }
  /** The pH scale and what indicators show. */
  | { kind: 'ph'; title: Tri }
  /** The water cycle, step by step. */
  | { kind: 'cycle'; title: Tri }
  /** A related full experiment elsewhere in EduLab. */
  | { kind: 'link'; title: Tri; to: `/chemistry/${string}` }
  /** The elements of the human body by mass. */
  | { kind: 'body'; title: Tri }
  /** Shares by mass drawn as bars. */
  | { kind: 'bars'; title: Tri; items: { symbol: string; name: Tri; percent: number }[]; note: Tri }
  /** Questions answered with a number. */
  | { kind: 'problems'; title: Tri; items: { question: Tri; answer: number; unit: Tri; why: Tri }[] }

export interface Lesson {
  /** URL segment under /chemistry/grade-7/. */
  id: string
  /** Topic number as printed in the textbook. */
  no: number
  /** First page of the topic in the textbook. */
  page: number
  practical?: boolean
  title: Tri
  summary: Tri
  points: Tri[]
  activities: Activity[]
  quiz: QuizItem[]
}
