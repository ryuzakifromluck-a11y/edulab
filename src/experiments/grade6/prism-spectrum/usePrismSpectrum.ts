import { useState } from 'react'
import {
  baseWidth,
  glassById,
  minDeviationIncidence,
  prismById,
  refractiveIndex,
  spectrum,
  speedInGlass,
  type ColorId,
  type GlassId,
  type PrismId,
} from '../../../engines/grade6/prism'

export type Filter = 'none' | Extract<ColorId, 'red' | 'green' | 'blue'>
export const FILTERS: Filter[] = ['none', 'red', 'green', 'blue']

export interface SpectrumRecord {
  glass: GlassId
  prism: PrismId
  /** cm */
  width: number
  screen: number
}

/**
 * The textbook lab work (56-mavzu): a projector sends a narrow beam of white light through a
 * slit onto a glass prism; the spectrum appears on a screen. Change the prism (base width) and
 * the glass and measure how wide the spectrum is.
 */
export function usePrismSpectrum() {
  const [glassId, setGlassId] = useState<GlassId>('crown')
  const [prismId, setPrismId] = useState<PrismId>('p60')
  const [incidence, setIncidenceState] = useState(50)
  const [screen, setScreenState] = useState(1)
  const [filter, setFilter] = useState<Filter>('none')
  const [secondPrism, setSecondPrism] = useState(false)
  const [lampOn, setLampOn] = useState(true)
  const [records, setRecords] = useState<SpectrumRecord[]>([])

  const glass = glassById(glassId)
  const prism = prismById(prismId)
  const only = filter === 'none' ? undefined : filter
  const spec = spectrum(glass, prism.apex, incidence, screen, only)
  const full = spectrum(glass, prism.apex, incidence, screen)

  const setIncidence = (v: number) => setIncidenceState(Math.round(Math.min(80, Math.max(20, v))))
  const setScreen = (v: number) => setScreenState(Math.round(Math.min(2, Math.max(0.5, v)) * 10) / 10)
  /** Turn the prism so the light goes through it symmetrically (smallest deviation for yellow). */
  const bestAngle = () => setIncidence(minDeviationIncidence(refractiveIndex(glass, 578), prism.apex))

  return {
    glassId,
    setGlassId,
    glass,
    prismId,
    setPrismId,
    prism,
    base: baseWidth(prism.apex) * 100,
    incidence,
    setIncidence,
    bestAngle,
    screen,
    setScreen,
    filter,
    setFilter,
    only,
    secondPrism,
    setSecondPrism,
    lampOn,
    running: lampOn,
    togglePlay: () => setLampOn((x) => !x),
    reset: () => {
      setGlassId('crown')
      setPrismId('p60')
      setIncidenceState(50)
      setScreenState(1)
      setFilter('none')
      setSecondPrism(false)
      setLampOn(true)
    },
    spec,
    full,
    nRed: refractiveIndex(glass, 700),
    nViolet: refractiveIndex(glass, 400),
    vRed: speedInGlass(glass, 700),
    vViolet: speedInGlass(glass, 400),
    records,
    canRecord: lampOn && !secondPrism && filter === 'none' && full.width !== null,
    record: () => {
      if (full.width === null || secondPrism || filter !== 'none') return
      setRecords((r) => [...r.filter((x) => x.glass !== glassId || x.prism !== prismId || x.screen !== screen), { glass: glassId, prism: prismId, width: full.width!, screen }])
    },
  }
}

export type PrismController = ReturnType<typeof usePrismSpectrum>
