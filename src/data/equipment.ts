/**
 * The standalone Equipment catalogue (`/equipment`): school physics instruments shown as
 * original low-poly 3D models and SVG thumbnails. Names and descriptions live in the
 * locale files under `equipment.items.<id>`.
 */
export type EquipmentCategory =
  | 'mechanics'
  | 'propertiesOfMatter'
  | 'electricity'
  | 'optics'
  | 'thermodynamics'

export interface EquipmentItem {
  id: string
  category: EquipmentCategory
  /** i18n key: equipment.items.<id>.name */
  nameKey: string
  /** i18n key: equipment.items.<id>.description */
  descriptionKey: string
  /** Untranslated search keywords: symbols, synonyms, material names. */
  keywords: string[]
}

export const EQUIPMENT_CATEGORIES: EquipmentCategory[] = [
  'mechanics',
  'propertiesOfMatter',
  'electricity',
  'optics',
  'thermodynamics',
]

const item = (id: string, category: EquipmentCategory, keywords: string[]): EquipmentItem => ({
  id,
  category,
  nameKey: `equipment.items.${id}.name`,
  descriptionKey: `equipment.items.${id}.description`,
  keywords,
})

export const EQUIPMENT: EquipmentItem[] = [
  item('inclined-plane', 'mechanics', ['ramp', 'slope', 'friction', 'block', 'incline']),
  item('pendulum', 'mechanics', ['bob', 'string', 'period', 'oscillation', 'stand']),
  item('spring', 'mechanics', ['hooke', 'elastic', 'k', 'mass', 'oscillation']),
  item('pulley', 'mechanics', ['wheel', 'rope', 'block', 'tension', 'simple machine']),
  item('battery', 'electricity', ['cell', 'emf', 'V', 'voltage', 'dc', 'source']),
  item('resistor', 'electricity', ['ohm', 'Ω', 'R', 'resistance', 'colour code']),
  item('ammeter', 'electricity', ['A', 'ampere', 'current', 'meter', 'galvanometer']),
  item('convex-lens', 'optics', ['converging', 'focus', 'f', 'biconvex', 'glass']),
  item('glass-prism', 'optics', ['refraction', 'dispersion', 'spectrum', 'triangle', 'glass']),
  item('plane-mirror', 'optics', ['reflection', 'image', 'glass', 'silver']),
  item('calorimeter', 'thermodynamics', ['heat', 'Q', 'specific heat', 'cup', 'stirrer']),
  item('thermometer', 'thermodynamics', ['temperature', '°C', 'T', 'mercury', 'alcohol']),
  // Added with the Grade 6 experiments; the same models run inside those simulations.
  item('dynamometer', 'mechanics', ['spring balance', 'newton', 'N', 'force', 'weight', 'dinamometr']),
  item('lever', 'mechanics', ['moment', 'torque', 'fulcrum', 'simple machine', 'richag']),
  item('balance', 'propertiesOfMatter', ['scales', 'mass', 'g', 'weights', 'pan', 'tarozi']),
  item('electronic-scale', 'propertiesOfMatter', ['digital', 'mass', 'g', 'scales', 'tarozi']),
  item('measuring-cylinder', 'propertiesOfMatter', ['graduated', 'volume', 'mL', 'menzurka', 'cm³']),
  item('beaker', 'propertiesOfMatter', ['glass', 'water', 'mL', 'stakan', 'liquid']),
]

export const equipmentByCategory = (category: EquipmentCategory | 'all') =>
  category === 'all' ? EQUIPMENT : EQUIPMENT.filter((i) => i.category === category)

/**
 * Case-insensitive match on the translated name and description plus the untranslated keywords,
 * so "Ω" or "ramp" still finds an item in any language.
 */
export function searchEquipment(
  items: EquipmentItem[],
  query: string,
  translate: (key: string) => string,
): EquipmentItem[] {
  const q = query.trim().toLocaleLowerCase()
  if (!q) return items
  return items.filter((i) =>
    [translate(i.nameKey), translate(i.descriptionKey), ...i.keywords].some((s) => s.toLocaleLowerCase().includes(q)),
  )
}
