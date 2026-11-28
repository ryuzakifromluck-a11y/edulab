import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { airPressure, barometerColumn, FLUID_DENSITY, FLUIDS, toMmHg, type BarometerFluid } from '../../../engines/grade6/pressure'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'

const ID = 'atmospheric-pressure'
/** Tube length in metres for each liquid; every tube is drawn 1.5 units tall. */
const TUBE: Record<BarometerFluid, number> = { mercury: 1, water: 12 }
const COLOR: Record<BarometerFluid, string> = { mercury: '#aab2c0', water: '#3f86c9' }

export default function AtmosphereExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [fluid, setFluid] = useState<BarometerFluid>('mercury')
  const [altitude, setAltitude] = useState(0)
  const [width, setWidth] = useState(1)

  const p = airPressure(altitude)
  const column = barometerColumn(p, fluid)
  const scale = 1.5 / TUBE[fluid]
  const r = 0.03 + width * 0.02
  const table = Array.from({ length: 19 }, (_, i) => ({ a: i * 500, p: airPressure(i * 500) / 1000 }))
  const shown = fluid === 'mercury' ? `${fmt(column * 1000, 0)} mm` : `${fmt(column, 2)} m`

  return (
    <G6Lab
      id={ID}
      equipment={['measuring-cylinder', 'beaker']}
      params={[slider('altitude', altitude, setAltitude, 0, 9000, 100, 'm'), pick('fluid', fluid, setFluid, FLUIDS), slider('width', width, setWidth, 1, 4, 1, 'cm')]}
      measurements={[
        { id: 'column', label: k('m.column'), value: fluid === 'mercury' ? fmt(column * 1000, 0) : fmt(column, 2), unit: fluid === 'mercury' ? 'mm' : 'm', tone: 'accent' },
        { id: 'p', label: k('m.pressure'), value: fmt(p / 1000, 1), unit: 'kPa' },
        { id: 'mmhg', label: k('m.mmhg'), value: fmt(toMmHg(p), 0), unit: 'mmHg' },
        { id: 'force', label: k('m.force'), value: fmt(p / 1000, 0), unit: 'kN', sub: k('m.forceSub') },
      ]}
      charts={[
        lineChart({ id: 'p', title: k('chart.p'), caption: k('chart.pCaption'), data: table, x: 'a', xLabel: k('axis.altitude'), yLabel: k('axis.pressure'), series: [{ key: 'p', name: k('m.pressure') }], dot: { x: altitude, y: p / 1000 }, filename: 'edulab-air-pressure' }),
      ]}
      formulas={[
        {
          id: 'torricelli',
          title: k('f.title'),
          expression: (
            <>
              <V>h</V> = <Frac n={<V>p</V>} d={<><V>ρ</V> · <V>g</V></>} />
            </>
          ),
          substituted: (
            <>
              {fmt(p, 0)} / ({FLUID_DENSITY[fluid]} · 9.8) = <b>{fmt(column, 2)} m</b>
            </>
          ),
          variables: [
            { symbol: <V>p</V>, name: k('f.p'), unit: 'Pa', value: fmt(p, 0) },
            { symbol: <V>ρ</V>, name: k('f.rho'), unit: 'kg/m³', value: String(FLUID_DENSITY[fluid]) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.6} />
          {/* Open dish: the air presses on the liquid in it. */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.16, 32]} />
            <meshStandardMaterial color={COLOR[fluid]} metalness={fluid === 'mercury' ? 0.25 : 0} roughness={0.25} />
          </mesh>
          {/* Closed tube upside down: empty space above the column. */}
          <mesh position={[0, 0.16 + 0.75, 0]}>
            <cylinderGeometry args={[r + 0.012, r + 0.012, 1.5, 32, 1, true]} />
            <meshPhysicalMaterial color="#e8f2f8" transparent opacity={0.3} side={2} depthWrite={false} />
          </mesh>
          <mesh position={[0, 1.66 + 0.006, 0]}>
            <cylinderGeometry args={[r + 0.012, r + 0.012, 0.012, 32]} />
            <meshStandardMaterial color="#c0c6d2" />
          </mesh>
          <mesh position={[0, 0.16 + (column * scale) / 2, 0]}>
            <cylinderGeometry args={[r, r, column * scale, 32]} />
            <meshStandardMaterial color={COLOR[fluid]} metalness={fluid === 'mercury' ? 0.25 : 0} roughness={0.25} />
          </mesh>
          <Label3D lines={[shown]} position={[0.55, 0.16 + column * scale, 0]} height={0.14} />
          <Label3D lines={[`${altitude} m`]} position={[-0.7, 1.4, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.2, 3.2], target: [0, 0.8, 0] }}
      label={`${altitude} m: ${shown}`}
      hint={k(`hint.${fluid}`)}
      onReset={() => {
        setAltitude(0)
        setWidth(1)
      }}
      values={{ mm: fmt(barometerColumn(airPressure(0), 'mercury') * 1000, 0), m: fmt(barometerColumn(airPressure(0), 'water'), 1) }}
    />
  )
}
