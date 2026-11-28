/** The small models behind chapter IV: air composition, conditions of burning and the flame. */
import type { Tri } from './types.ts'

/** Dry air by volume, per cent. */
export const AIR_GASES: { name: Tri; percent: number; color: string }[] = [
  { name: ['Nitrogen N2', 'Azot N2', 'Азот N2'], percent: 78.08, color: '#60a5fa' },
  { name: ['Oxygen O2', 'Kislorod O2', 'Кислород O2'], percent: 20.95, color: '#f87171' },
  { name: ['Argon and other noble gases', 'Argon va boshqa inert gazlar', 'Аргон и другие благородные газы'], percent: 0.93, color: '#c084fc' },
  { name: ['Carbon dioxide and the rest', 'Karbonat angidrid va boshqalar', 'Углекислый газ и прочее'], percent: 0.04, color: '#facc15' },
]

/** Volume of oxygen in a room, m³, taking air as 21 % oxygen. */
export const roomOxygen = (length: number, width: number, height: number) => length * width * height * 0.21

export type Fuel = 'paper' | 'petrol' | 'phosphorus'

/** Ignition temperatures in °C, rounded values used in the lesson. */
export const FUELS: Record<Fuel, { name: Tri; ignition: number }> = {
  paper: { name: ['Paper', 'Qogʻoz', 'Бумага'], ignition: 230 },
  petrol: { name: ['Petrol', 'Benzin', 'Бензин'], ignition: 300 },
  phosphorus: { name: ['White phosphorus', 'Oq fosfor', 'Белый фосфор'], ignition: 40 },
}

/** Below about this share of oxygen, in per cent, a flame goes out. */
export const MIN_OXYGEN = 15

export type FireState = 'noFuel' | 'noOxygen' | 'tooCold' | 'burning' | 'fierce'

/** What happens to a fuel: burning needs fuel, enough oxygen and the ignition temperature. */
export function fireState(hasFuel: boolean, fuel: Fuel, oxygen: number, temperature: number): FireState {
  if (!hasFuel) return 'noFuel'
  if (oxygen < MIN_OXYGEN) return 'noOxygen'
  if (temperature < FUELS[fuel].ignition) return 'tooCold'
  return oxygen > 30 ? 'fierce' : 'burning'
}

export const FLAME_ZONES: { name: Tri; text: Tri }[] = [
  {
    name: ['Upper zone', 'Yuqori qism', 'Верхняя часть'],
    text: ['Faint edges but the hottest: the gases burn completely to carbon dioxide and water. Heat vessels here.', 'Chetlari xira, lekin eng issiq: gazlar karbonat angidrid va suvgacha toʻliq yonadi. Idishlar shu yerda qizdiriladi.', 'Бледная, но самая горячая: газы сгорают полностью до углекислого газа и воды. Здесь и нагревают.'],
  },
  {
    name: ['Middle zone', 'Oʻrta qism', 'Средняя часть'],
    text: ['The brightest: the fuel breaks down and tiny solid particles glow and give light.', 'Eng yorqin: yoqilgʻi parchalanadi, mayda qattiq zarrachalar qizib nur sochadi.', 'Самая яркая: топливо разлагается, раскалённые твёрдые частицы светятся.'],
  },
  {
    name: ['Lower zone', 'Pastki qism', 'Нижняя часть'],
    text: ['Dim and the coolest, next to the wick: the gases are only mixing with air.', 'Juda xira va eng sovuq, pilikka yaqin: gazlar hali havo bilan aralashmoqda.', 'Тусклая и самая холодная, у фитиля: газы лишь смешиваются с воздухом.'],
  },
]
