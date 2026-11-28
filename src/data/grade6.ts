/**
 * Grade 6 (6-sinf) Physics catalogue, grouped into the seven teaching sections A–G.
 *
 * TEXTBOOK STATUS
 * ---------------
 * The source of truth must be the 2026/2027 Uzbekistan Grade 6 Physics textbook. That book has
 * not been available while building this catalogue, so every topic is marked `unverified`: the
 * list is a proposal based on the usual Grade 6 programme, not a copy of the textbook's
 * laboratory works. Once the textbook is checked, set each topic's `textbook` to
 *   - `officialLab`  – a laboratory work (laboratoriya ishi) printed in the textbook,
 *   - `officialDemo` – a demonstration or activity described in the textbook,
 *   - `additional`   – an extra EduLab investigation that is not in the textbook,
 * and record the textbook chapter in `chapter`. Nothing may be shown as official before that.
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

export type TextbookStatus = 'officialLab' | 'officialDemo' | 'additional' | 'unverified'

export interface Grade6Topic {
  id: string
  section: Grade6Section
  /** The Grade 6 experiment that teaches this topic, when it is built. */
  experimentId?: string
  /** Existing (more advanced) EduLab experiments on the same idea. */
  related?: string[]
  textbook: TextbookStatus
  /** Textbook chapter/paragraph, filled in once verified. */
  chapter?: string
}

const topic = (id: string, section: Grade6Section, extra: Partial<Grade6Topic> = {}): Grade6Topic => ({
  id,
  section,
  textbook: 'unverified',
  ...extra,
})

export const GRADE6_TOPICS: Grade6Topic[] = [
  // A. Structure of matter
  topic('molecularMotion', 'matter'),
  topic('brownianMotion', 'matter'),
  topic('diffusionMedia', 'matter'),
  topic('diffusionLiquids', 'matter', { experimentId: 'diffusion-liquids' }),
  topic('statesOfMatter', 'matter'),
  topic('massBalance', 'matter', { experimentId: 'mass-balance' }),
  topic('solidDensity', 'matter', { experimentId: 'solid-density', related: ['density-measurement'] }),
  // B. Mechanical phenomena
  topic('trajectory', 'mechanics'),
  topic('speed', 'mechanics'),
  topic('uniformMotion', 'mechanics'),
  topic('forceDynamometer', 'mechanics', { experimentId: 'force-dynamometer', related: ['hookes-law'] }),
  topic('pressureArea', 'mechanics'),
  topic('pascal', 'mechanics'),
  topic('liquidPressure', 'mechanics'),
  topic('atmosphericPressure', 'mechanics'),
  topic('archimedesForce', 'mechanics', { experimentId: 'archimedes-force', related: ['archimedes-principle'] }),
  topic('work', 'mechanics'),
  topic('energy', 'mechanics', { related: ['energy-conservation'] }),
  topic('power', 'mechanics'),
  // C. Equilibrium and simple machines
  topic('centerOfMass', 'equilibrium'),
  topic('equilibriumTypes', 'equilibrium'),
  topic('leverEquilibrium', 'equilibrium', { experimentId: 'lever-equilibrium' }),
  topic('pulleys', 'equilibrium'),
  topic('inclinedPlane', 'equilibrium'),
  topic('mechanicalAdvantage', 'equilibrium'),
  topic('efficiency', 'equilibrium'),
  // D. Thermal phenomena
  topic('heatSources', 'heat'),
  topic('thermalExpansion', 'heat'),
  topic('conduction', 'heat', { related: ['heat-transfer'] }),
  topic('convection', 'heat'),
  topic('radiation', 'heat'),
  topic('temperature', 'heat', { experimentId: 'temperature-thermometer' }),
  // E. Electrical phenomena
  topic('electrification', 'electricity'),
  topic('charges', 'electricity'),
  topic('currentSources', 'electricity'),
  topic('simpleCircuits', 'electricity', { related: ['circuit-builder'] }),
  topic('energyConsumption', 'electricity'),
  // F. Light and optics
  topic('lightSources', 'optics'),
  topic('straightLine', 'optics'),
  topic('shadows', 'optics'),
  topic('eclipses', 'optics'),
  topic('reflection', 'optics', { related: ['refraction-reflection'] }),
  topic('refraction', 'optics', { related: ['refraction-reflection'] }),
  topic('planeMirror', 'optics', { experimentId: 'plane-mirror-reflection' }),
  topic('lenses', 'optics'),
  topic('dispersion', 'optics'),
  topic('rainbow', 'optics'),
  // G. Sound
  topic('soundSources', 'sound'),
  topic('soundPropagation', 'sound'),
  topic('frequency', 'sound'),
  topic('echo', 'sound'),
  topic('musicNoise', 'sound'),
]

export const topicsBySection = (section: Grade6Section) => GRADE6_TOPICS.filter((t) => t.section === section)

/** The topic (and so the section) a Grade 6 experiment belongs to. */
export const topicForExperiment = (experimentId: string) => GRADE6_TOPICS.find((t) => t.experimentId === experimentId)

/** True only once the topic has been checked against the textbook and found there. */
export const isOfficial = (t: Pick<Grade6Topic, 'textbook'>) => t.textbook === 'officialLab' || t.textbook === 'officialDemo'
