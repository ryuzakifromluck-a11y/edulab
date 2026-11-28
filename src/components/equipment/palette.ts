/**
 * Colours shared by the SVG thumbnails and the 3D models so a card and its model read as the
 * same object. Mid-tones taken from the site tokens (index.css) that hold up on light and dark tiles.
 */
export const EQUIPMENT_PALETTE = {
  /** Brushed metal: rods, clamps, terminals. */
  metal: '#9aa3b8',
  /** Darker steel: stands, bases, needles. */
  steel: '#5b6478',
  /** Painted bases and boxes. */
  base: '#3a4358',
  /** Light plastic / dial faces. */
  plastic: '#e8ecf5',
  /** Glass parts (used with transparency in 3D). */
  glass: '#a9c7ee',
  /** --physics: accent parts such as masses and blocks. */
  accent: '#4361ee',
  /** --danger: positive terminals, thermometer liquid. */
  red: '#c2410c',
  /** --warn: copper and brass. */
  copper: '#b45309',
  /** --chemistry: water in the calorimeter. */
  water: '#0e9f8a',
  /** Rope and string. */
  rope: '#c9b48a',
  /** Resistor body. */
  beige: '#d9c39a',
  ink: '#0e1525',
} as const
