import { Line } from '@react-three/drei'
import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { rad } from '../../../engines/grade6/common'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'

const ID = 'light-reflection'
const SURFACES = ['mirror', 'paper'] as const
type Surface = (typeof SURFACES)[number]
const Y = 0.25
const R = 1.1
/** Tilts (degrees) of the tiny faces a rough surface is made of, where five parallel rays land. */
const FACETS = [22, -31, 12, -17, 34]

export default function LightReflectionExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [surface, setSurface] = useState<Surface>('mirror')
  const [angle, setAngle] = useState(40)
  const rough = surface === 'paper'

  const a = rad(angle)
  const table = Array.from({ length: 17 }, (_, i) => ({ a: i * 5, b: i * 5 }))
  const label = rough ? k('scattered') : `α = β = ${angle}°`

  return (
    <G6Lab
      id={ID}
      equipment={['plane-mirror']}
      params={[slider('angle', angle, setAngle, 0, 80, 1, '°'), pick('surface', surface, setSurface, SURFACES)]}
      measurements={[
        { id: 'a', label: k('m.incidence'), value: String(angle), unit: '°' },
        { id: 'b', label: k('m.reflection'), value: rough ? k('many') : String(angle), unit: rough ? '' : '°', tone: 'accent' },
        { id: 'between', label: k('m.between'), value: rough ? '—' : String(2 * angle), unit: '°' },
        { id: 'image', label: k('m.image'), value: k(rough ? 'noImage' : 'hasImage') },
      ]}
      charts={[lineChart({ id: 'law', title: k('chart.law'), caption: k('chart.lawCaption'), data: table, x: 'a', xLabel: k('p.angle'), yLabel: k('axis.reflection'), series: [{ key: 'b', name: k('m.reflection') }], dot: { x: angle, y: angle }, filename: 'edulab-reflection' })]}
      formulas={[
        {
          id: 'law',
          title: k('f.title'),
          expression: (
            <>
              <V>α</V> = <V>β</V>
            </>
          ),
          substituted: (
            <>
              <b>
                {angle}° = {angle}°
              </b>
            </>
          ),
          variables: [{ symbol: <V>α</V>, name: k('f.a'), unit: '°', value: String(angle) }],
          explanation: k('f.explain'),
        },
        {
          id: 'speed',
          title: k('f.speedTitle'),
          expression: (
            <>
              <V>t</V> = <V>s</V> / <V>c</V>
            </>
          ),
          substituted: (
            <>
              150 000 000 km / 300 000 km/s = <b>{fmt(500 / 60, 1)} min</b>
            </>
          ),
          variables: [{ symbol: <V>c</V>, name: k('f.c'), unit: 'km/s', value: '300000' }],
          explanation: k('f.speedExplain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          <Block at={[0, Y - 0.06, 0]} size={[2.4, 0.08, 0.7]} color={rough ? '#e9e2d0' : '#b8c2d1'} metal={!rough} />
          {rough ? (
            FACETS.map((tilt, i) => {
              const x = -0.4 + i * 0.2
              // Reflection from a face tilted by `tilt` turns the ray by twice that angle.
              const out = rad(Math.max(-82, Math.min(82, angle + 2 * tilt)))
              return (
                <group key={i}>
                  <Line points={[[x - R * Math.sin(a), Y + R * Math.cos(a), 0], [x, Y, 0]]} color="#ff9f43" lineWidth={2} />
                  <Line points={[[x, Y, 0], [x + 0.8 * Math.sin(out), Y + 0.8 * Math.cos(out), 0]]} color="#e5534b" lineWidth={2} />
                </group>
              )
            })
          ) : (
            <>
              <Line points={[[0, Y, 0], [0, Y + 1.3, 0]]} color="#8a93a6" lineWidth={1} dashed dashSize={0.06} gapSize={0.04} />
              <Line points={[[-R * Math.sin(a), Y + R * Math.cos(a), 0], [0, Y, 0]]} color="#ff9f43" lineWidth={3} />
              <Line points={[[0, Y, 0], [R * Math.sin(a), Y + R * Math.cos(a), 0]]} color="#e5534b" lineWidth={3} />
            </>
          )}
          <Label3D lines={[label]} position={[0, 1.75, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.1, 3.2], target: [0, 0.85, 0] }}
      label={label}
      hint={k(`hint.${surface}`)}
      onReset={() => setAngle(40)}
      values={{ a: angle }}
    />
  )
}
