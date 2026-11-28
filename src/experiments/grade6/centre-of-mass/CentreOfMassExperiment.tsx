import { Line } from '@react-three/drei'
import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { centreOfMass, hangAngle, holePoint, HOLES, OUTLINE, PLATE_MASS, PLATES, type Hole, type Plate } from '../../../engines/grade6/machines'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Bar } from '../shared/shapes'

const ID = 'centre-of-mass'
/** Scene units per centimetre. */
const CM = 0.06
const NAIL_Y = 1.55

export default function CentreOfMassExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [plate, setPlate] = useState<Plate>('corner')
  const [hole, setHole] = useState<Hole>('a')
  const [clay, setClay] = useState(0)

  const [hx, hy] = holePoint(plate, hole)
  const [cx, cy] = centreOfMass(plate, clay)
  const angle = hangAngle(plate, hole, clay)
  const dist = Math.hypot(cx - hx, cy - hy)
  const geometry = useMemo(() => {
    const shape = new THREE.Shape(OUTLINE[plate].map(([x, y]) => new THREE.Vector2(x * CM, y * CM)))
    return new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false })
  }, [plate])
  const [px, py] = OUTLINE[plate][1]
  const table = Array.from({ length: 11 }, (_, i) => {
    const [x, y] = centreOfMass(plate, i * 10)
    return { clay: i * 10, x, y }
  })
  const label = `x = ${fmt(cx, 1)} cm, y = ${fmt(cy, 1)} cm`

  return (
    <G6Lab
      id={ID}
      equipment={['balance']}
      params={[pick('plate', plate, setPlate, PLATES), pick('hole', hole, setHole, HOLES), slider('clay', clay, setClay, 0, 100, 5, 'g')]}
      measurements={[
        { id: 'x', label: k('m.x'), value: fmt(cx, 1), unit: 'cm', tone: 'accent' },
        { id: 'y', label: k('m.y'), value: fmt(cy, 1), unit: 'cm', tone: 'accent' },
        { id: 'angle', label: k('m.angle'), value: fmt(angle, 0), unit: '°' },
        { id: 'dist', label: k('m.dist'), value: fmt(dist, 1), unit: 'cm' },
      ]}
      charts={[lineChart({ id: 'com', title: k('chart.com'), caption: k('chart.comCaption'), data: table, x: 'clay', xLabel: k('p.clay'), yLabel: k('axis.cm'), series: [{ key: 'x', name: k('m.x') }, { key: 'y', name: k('m.y') }], filename: 'edulab-centre-of-mass' })]}
      formulas={[
        {
          id: 'clay',
          title: k('f.title'),
          expression: (
            <>
              <V>x</V> = (<V>M</V>·<V>x₀</V> + <V>m</V>·<V>x₁</V>) / (<V>M</V> + <V>m</V>)
            </>
          ),
          substituted: (
            <>
              ({PLATE_MASS}·{fmt(centreOfMass(plate, 0)[0], 1)} + {clay}·{px}) / {PLATE_MASS + clay} = <b>{fmt(cx, 1)} cm</b>
            </>
          ),
          variables: [
            { symbol: <V>M</V>, name: k('f.M'), unit: 'g', value: String(PLATE_MASS) },
            { symbol: <V>m</V>, name: k('f.m'), unit: 'g', value: String(clay) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.4} />
          {/* The plate turns about the nail until its centre of mass is below it. */}
          <group position={[0, NAIL_Y, 0]} rotation-z={(angle * Math.PI) / 180}>
            <group position={[-hx * CM, -hy * CM, 0]}>
              <mesh geometry={geometry} castShadow>
                <meshStandardMaterial color="#c9a36b" />
              </mesh>
              {HOLES.map((h) => {
                const [x, y] = holePoint(plate, h)
                return <Ball key={h} at={[x * CM, y * CM, 0.045]} r={0.022} color="#3a4256" />
              })}
              <Ball at={[cx * CM, cy * CM, 0.06]} r={0.04} color="#e5534b" />
              {clay > 0 && <Ball at={[px * CM, py * CM, 0.06]} r={0.03 + clay / 1500} color="#27a06b" />}
            </group>
          </group>
          <Ball at={[0, NAIL_Y, 0.09]} r={0.03} color="#c0c6d2" />
          <Line points={[[0, NAIL_Y, 0.11], [0, 0.18, 0.11]]} color="#3f86c9" lineWidth={2} />
          <Bar from={[0, 0.18, 0.11]} to={[0, 0.08, 0.11]} r={0.035} color="#5b6378" />
          <Label3D lines={[label]} position={[0, 2.35, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.35, 3.9], target: [0, 1.15, 0] }}
      label={label}
      hint={k(clay > 0 ? 'hintClay' : 'hint')}
      onReset={() => setClay(0)}
    />
  )
}
