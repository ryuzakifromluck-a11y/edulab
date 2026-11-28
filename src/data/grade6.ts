/**
 * Grade 6 (6-sinf) Physics catalogue, grouped into the seven teaching sections A–G.
 *
 * TEXTBOOK
 * --------
 * Checked against the textbook used in Uzbek schools: N. Sh. Turdiyev, "Fizika. Umumiy o`rta
 * ta'lim maktablarining 6-sinfi uchun darslik", 3rd revised edition, Toshkent 2017 (Niso
 * Poligraf). The book's seven chapters (I–VII) are the sections A–G here, in the same order.
 * Reading notes: `docs/GRADE6_TEXTBOOK_NOTES.md`.
 *
 * Each topic records `lesson`, the textbook topic number ("15-mavzu"), and `textbook`:
 *   - `officialLab`   – a laboratory work (laboratoriya ishi) printed in the textbook,
 *   - `officialDemo`  – the EduLab experiment reproduces a demonstration from the textbook,
 *   - `textbookTopic` – a topic of the textbook (theory with demonstrations and tasks),
 *   - `additional`    – an extra EduLab investigation that is not in the textbook,
 *   - `unverified`    – not checked yet (kept for future topics).
 *
 * Names live in the locale files: `g6.sections.<section>` and `g6.topics.<topic>`.
 */

export type Grade6Section = 'matter' | 'mechanics' | 'equilibrium' | 'heat' | 'electricity' | 'optics' | 'sound'

export const GRADE6_SECTIONS: readonly Grade6Section[] = ['matter', 'mechanics', 'equilibrium', 'heat', 'electricity', 'optics', 'sound']

/** Section letters as used in the planning document (A–G). */
export const SECTION_LETTER: Record<Grade6Section, string> = {
  matter: 'A',
  mechanics: 'B',
  equilibrium: 'C',
  heat: 'D',
  electricity: 'E',
  optics: 'F',
  sound: 'G',
}

export type TextbookStatus = 'officialLab' | 'officialDemo' | 'textbookTopic' | 'additional' | 'unverified'

export interface Grade6Topic {
  id: string
  section: Grade6Section
  /** The Grade 6 experiment that teaches this topic, when it is built. */
  experimentId?: string
  /** Existing (more advanced) EduLab experiments on the same idea. */
  related?: string[]
  textbook: TextbookStatus
  /** Topic number in the textbook ("mavzu"), e.g. 15 for "15-mavzu". */
  lesson?: number
}

const topic = (id: string, section: Grade6Section, lesson: number, extra: Partial<Grade6Topic> = {}): Grade6Topic => ({
  id,
  section,
  lesson,
  textbook: 'textbookTopic',
  ...extra,
})

const LAB = { textbook: 'officialLab' } as const

export const GRADE6_TOPICS: Grade6Topic[] = [
  // A. Structure of matter (chapter I)
  topic('moleculeSize', 'matter', 9, { textbook: 'officialDemo', experimentId: 'molecule-size' }),
  topic('molecularMotion', 'matter', 10, { textbook: 'officialDemo', experimentId: 'molecular-motion' }),
  topic('brownianMotion', 'matter', 10, { textbook: 'officialDemo', experimentId: 'brownian-motion' }),
  topic('diffusionMedia', 'matter', 11, { textbook: 'officialDemo', experimentId: 'diffusion-media' }),
  topic('statesOfMatter', 'matter', 12, { textbook: 'officialDemo', experimentId: 'states-of-matter' }),
  topic('diffusionLiquids', 'matter', 13, { ...LAB, experimentId: 'diffusion-liquids' }),
  topic('massBalance', 'matter', 15, { ...LAB, experimentId: 'mass-balance' }),
  topic('solidDensity', 'matter', 17, { ...LAB, experimentId: 'solid-density', related: ['density-measurement'] }),
  // B. Mechanical phenomena (chapter II)
  topic('trajectory', 'mechanics', 18, { textbook: 'officialDemo', experimentId: 'trajectory' }),
  topic('speed', 'mechanics', 19, { textbook: 'officialDemo', experimentId: 'distance-time-speed' }),
  topic('uniformMotion', 'mechanics', 20, { textbook: 'officialDemo', experimentId: 'uniform-motion' }),
  topic('forceDynamometer', 'mechanics', 22, { ...LAB, experimentId: 'force-dynamometer', related: ['hookes-law'] }),
  topic('pressureArea', 'mechanics', 23, { textbook: 'officialDemo', experimentId: 'pressure-area' }),
  topic('pascal', 'mechanics', 24, { textbook: 'officialDemo', experimentId: 'pascal-law' }),
  topic('liquidPressure', 'mechanics', 25, { textbook: 'officialDemo', experimentId: 'liquid-pressure' }),
  topic('communicatingVessels', 'mechanics', 25, { textbook: 'officialDemo', experimentId: 'communicating-vessels' }),
  topic('atmosphericPressure', 'mechanics', 26, { textbook: 'officialDemo', experimentId: 'atmospheric-pressure' }),
  topic('archimedesForce', 'mechanics', 27, { textbook: 'officialDemo', experimentId: 'archimedes-force', related: ['archimedes-principle'] }),
  topic('work', 'mechanics', 28, { textbook: 'officialDemo', experimentId: 'mechanical-work' }),
  topic('energy', 'mechanics', 29, { textbook: 'officialDemo', experimentId: 'potential-kinetic-energy', related: ['energy-conservation'] }),
  topic('power', 'mechanics', 29, { textbook: 'officialDemo', experimentId: 'mechanical-power' }),
  // C. Equilibrium and simple machines (chapter III)
  topic('centerOfMass', 'equilibrium', 30, { textbook: 'officialDemo', experimentId: 'centre-of-mass' }),
  topic('equilibriumTypes', 'equilibrium', 30, { textbook: 'officialDemo', experimentId: 'equilibrium-types' }),
  topic('leverEquilibrium', 'equilibrium', 32, { ...LAB, experimentId: 'lever-equilibrium' }),
  topic('pulleys', 'equilibrium', 33, { textbook: 'officialDemo', experimentId: 'pulleys' }),
  topic('inclinedPlane', 'equilibrium', 33, { textbook: 'officialDemo', experimentId: 'inclined-plane' }),
  topic('mechanicalAdvantage', 'equilibrium', 34, { textbook: 'officialDemo', experimentId: 'golden-rule' }),
  topic('efficiency', 'equilibrium', 35, { textbook: 'officialDemo', experimentId: 'machine-efficiency' }),
  // D. Thermal phenomena (chapter IV)
  topic('heatSources', 'heat', 36, { textbook: 'officialDemo', experimentId: 'heat-sources' }),
  topic('thermalExpansion', 'heat', 37, { textbook: 'officialDemo', experimentId: 'thermal-expansion' }),
  topic('conduction', 'heat', 38, { textbook: 'officialDemo', experimentId: 'heat-conduction', related: ['heat-transfer'] }),
  topic('convection', 'heat', 38, { textbook: 'officialDemo', experimentId: 'convection' }),
  topic('radiation', 'heat', 39, { textbook: 'officialDemo', experimentId: 'heat-radiation' }),
  topic('temperature', 'heat', 42, { ...LAB, experimentId: 'temperature-thermometer' }),
  // E. Electrical phenomena (chapter V)
  topic('electrification', 'electricity', 43, { textbook: 'officialDemo', experimentId: 'electrification' }),
  topic('charges', 'electricity', 43, { textbook: 'officialDemo', experimentId: 'electric-charges' }),
  topic('currentSources', 'electricity', 44, { textbook: 'officialDemo', experimentId: 'current-sources' }),
  topic('simpleCircuits', 'electricity', 45, { textbook: 'officialDemo', experimentId: 'simple-circuit', related: ['circuit-builder'] }),
  topic('energyConsumption', 'electricity', 46, { textbook: 'officialDemo', experimentId: 'energy-saving' }),
  // F. Light (chapter VI)
  topic('lightSources', 'optics', 47, { textbook: 'officialDemo', experimentId: 'light-sources' }),
  topic('straightLine', 'optics', 48, { textbook: 'officialDemo', experimentId: 'light-straight-line' }),
  topic('shadows', 'optics', 48, { textbook: 'officialDemo', experimentId: 'shadows' }),
  topic('eclipses', 'optics', 49, { textbook: 'officialDemo', experimentId: 'eclipses' }),
  topic('reflection', 'optics', 50, { textbook: 'officialDemo', experimentId: 'light-reflection', related: ['refraction-reflection'] }),
  topic('refraction', 'optics', 50, { textbook: 'officialDemo', experimentId: 'light-refraction', related: ['refraction-reflection'] }),
  topic('sphericalMirrors', 'optics', 52, { textbook: 'officialDemo', experimentId: 'spherical-mirrors' }),
  topic('lenses', 'optics', 53, { textbook: 'officialDemo', experimentId: 'lenses' }),
  topic('rainbow', 'optics', 54, { textbook: 'officialDemo', experimentId: 'rainbow' }),
  topic('planeMirror', 'optics', 55, { ...LAB, experimentId: 'plane-mirror-reflection' }),
  topic('dispersion', 'optics', 56, { ...LAB, experimentId: 'prism-spectrum' }),
  // G. Sound (chapter VII)
  topic('soundSources', 'sound', 57, { textbook: 'officialDemo', experimentId: 'sound-sources' }),
  topic('soundPropagation', 'sound', 58, { textbook: 'officialDemo', experimentId: 'sound-propagation' }),
  topic('frequency', 'sound', 59, { textbook: 'officialDemo', experimentId: 'sound-pitch-loudness' }),
  topic('echo', 'sound', 60, { textbook: 'officialDemo', experimentId: 'echo' }),
  topic('musicNoise', 'sound', 61, { textbook: 'officialDemo', experimentId: 'music-noise' }),
]

export const topicsBySection = (section: Grade6Section) => GRADE6_TOPICS.filter((t) => t.section === section)

/** The topic (and so the section) a Grade 6 experiment belongs to. */
export const topicForExperiment = (experimentId: string) => GRADE6_TOPICS.find((t) => t.experimentId === experimentId)

/** True when the topic is a laboratory work or demonstration printed in the textbook. */
export const isOfficial = (t: Pick<Grade6Topic, 'textbook'>) => t.textbook === 'officialLab' || t.textbook === 'officialDemo'
