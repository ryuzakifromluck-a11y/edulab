import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { BRICK_WEIGHT, brickPressure, FACE_AREA, FACES, sinkDepth, SURFACES, type Face, type Surface } from '../../../engines/grade6/pressure'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'

const ID = 'pressure-area'
/** Brick size in scene units for each face it can stand on: width, height, depth. */
const SHAPE: Record<Face, [number, number, number]> = { flat: [1, 0.25, 0.5], side: [1, 0.5, 0.25], end: [0.25, 1, 0.5] }
const SURFACE_COLOR: Record<Surface, string> = { snow: '#eef6fb', sand: '#d8b878', board: '#8a5a34' }

export default function PressureAreaExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [face, setFace] = useState<Face>('flat')
  const [bricks, setBricks] = useState(1)
  const [surface, setSurface] = useState<Surface>('sand')

  const force = bricks * BRICK_WEIGHT
  const area = FACE_AREA[face]
  const p = brickPressure(face, bricks)
  const depth = sinkDepth(surface, p)
  const [w, h, d] = SHAPE[face]
  // The sinking is drawn ten times larger than life.
  const sink = (depth / 1000) * 5 * 1.5
  const table = Array.from({ length: 6 }, (_, i) => ({ n: i + 1, flat: brickPressure('flat', i + 1), side: brickPressure('side', i + 1), end: brickPressure('end', i + 1) }))
  const label = `p = ${fmt(p, 0)} Pa`

  return (
    <G6Lab
      id={ID}
      equipment={['dynamometer']}
      params={[pick('face', face, setFace, FACES), slider('bricks', bricks, setBricks, 1, 6, 1, ''), pick('surface', surface, setSurface, SURFACES)]}
      measurements={[
        { id: 'force', label: k('m.force'), value: String(force), unit: 'N' },
        { id: 'area', label: k('m.area'), value: fmt(area, 3), unit: 'm²', sub: `${fmt(area * 1e4, 0)} cm²` },
        { id: 'p', label: k('m.pressure'), value: fmt(p, 0), unit: 'Pa', tone: 'accent' },
        { id: 'depth', label: k('m.depth'), value: fmt(depth, 0), unit: 'mm' },
      ]}
      charts={[
        lineChart({ id: 'p', title: k('chart.p'), caption: k('chart.pCaption'), data: table, x: 'n', xLabel: k('p.bricks'), yLabel: k('axis.pressure'), series: FACES.map((f) => ({ key: f, name: k(`opts.face.${f}`) })), dot: { x: bricks, y: p }, filename: 'edulab-pressure-area' }),
      ]}
      formulas={[
        {
          id: 'p',
          title: k('f.title'),
          expression: (
            <>
              <V>p</V> = <Frac n={<V>F</V>} d={<V>S</V>} />
            </>
          ),
          substituted: (
            <>
              {force} N / {fmt(area, 3)} m² = <b>{fmt(p, 0)} Pa</b>
            </>
          ),
          variables: [
            { symbol: <V>F</V>, name: k('f.F'), unit: 'N', value: String(force) },
            { symbol: <V>S</V>, name: k('f.S'), unit: 'm²', value: fmt(area, 3) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.8} />
          {/* The soft ground, drawn see-through so the sinking shows. */}
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[1.6, 0.3, 0.9]} />
            <meshStandardMaterial color={SURFACE_COLOR[surface]} transparent opacity={0.55} depthWrite={false} />
          </mesh>
          {Array.from({ length: bricks }, (_, i) => (
            <mesh key={i} position={[0, 0.3 - sink + h * 0.8 * (i + 0.5), 0]} castShadow>
              <boxGeometry args={[w * 0.8, h * 0.8 - 0.012, d * 0.8]} />
              <meshStandardMaterial color="#b04a35" />
            </mesh>
          ))}
          <Label3D lines={[label]} position={[1.05, 0.8, 0]} height={0.17} />
        </>
      }
      camera={{ position: [1.6, 2, 4], target: [0.1, 1, 0] }}
      label={label}
      hint={k(surface === 'board' ? 'hintBoard' : 'hint')}
      onReset={() => {
        setFace('flat')
        setBricks(1)
      }}
      values={{ flat: fmt(brickPressure('flat', 1), 0), end: fmt(brickPressure('end', 1), 0) }}
    />
  )
}
