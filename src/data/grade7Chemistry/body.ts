/** Chapter VII: the elements of the human body, approximate shares by mass. */
import type { Tri } from './types.ts'

export const BODY_ELEMENTS: { symbol: string; name: Tri; percent: number }[] = [
  { symbol: 'O', name: ['Oxygen', 'Kislorod', 'Кислород'], percent: 65 },
  { symbol: 'C', name: ['Carbon', 'Uglerod', 'Углерод'], percent: 18.5 },
  { symbol: 'H', name: ['Hydrogen', 'Vodorod', 'Водород'], percent: 9.5 },
  { symbol: 'N', name: ['Nitrogen', 'Azot', 'Азот'], percent: 3.3 },
  { symbol: 'Ca', name: ['Calcium', 'Kalsiy', 'Кальций'], percent: 1.5 },
  { symbol: 'P', name: ['Phosphorus', 'Fosfor', 'Фосфор'], percent: 1 },
  { symbol: '…', name: ['All the others', 'Qolgan barchasi', 'Все остальные'], percent: 1.2 },
]

/** Mass of an element, kg, in a body of the given mass. */
export const elementMass = (bodyKg: number, percent: number) => (bodyKg * percent) / 100
