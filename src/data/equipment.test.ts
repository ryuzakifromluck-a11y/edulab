import { describe, expect, it } from 'vitest'
import en from '../i18n/locales/en'
import { translatorFor } from '../seo/meta'
import { EQUIPMENT, EQUIPMENT_CATEGORIES, equipmentByCategory, searchEquipment } from './equipment'

const t = translatorFor(en)

describe('equipment catalogue', () => {
  it('has the 12 first-release items plus the 6 Grade 6 instruments, with unique ids', () => {
    expect(EQUIPMENT).toHaveLength(18)
    expect(new Set(EQUIPMENT.map((i) => i.id)).size).toBe(18)
  })

  it('translates every name and description and every category label', () => {
    for (const i of EQUIPMENT) {
      expect(t(i.nameKey)).not.toBe(i.nameKey)
      expect(t(i.descriptionKey)).not.toBe(i.descriptionKey)
    }
    for (const c of EQUIPMENT_CATEGORIES) expect(t(`categories.physics.${c}`)).not.toBe(`categories.physics.${c}`)
  })

  it('filters by category', () => {
    expect(equipmentByCategory('all')).toBe(EQUIPMENT)
    expect(equipmentByCategory('optics').map((i) => i.id)).toEqual(['convex-lens', 'glass-prism', 'plane-mirror'])
    expect(EQUIPMENT_CATEGORIES.reduce((n, c) => n + equipmentByCategory(c).length, 0)).toBe(EQUIPMENT.length)
  })

  it('searches names and untranslated keywords', () => {
    expect(searchEquipment(EQUIPMENT, 'PENDULUM', t).map((i) => i.id)).toEqual(['pendulum'])
    expect(searchEquipment(EQUIPMENT, 'Ω', t).map((i) => i.id)).toEqual(['resistor'])
    expect(searchEquipment(EQUIPMENT, '   ', t)).toBe(EQUIPMENT)
    expect(searchEquipment(EQUIPMENT, 'zzzz', t)).toEqual([])
  })
})
