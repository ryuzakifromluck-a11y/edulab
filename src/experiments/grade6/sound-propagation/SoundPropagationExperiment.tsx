import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { CARRIERS, soundSpeed, travel, type Carrier } from '../../../engines/grade6/sound'
import { fmt, fmtInt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Block, Glass } from '../shared/shapes'

const ID = 'sound-propagation'
const COLOR: Record<Carrier, string> = { air: '#9fb7cc', water: '#3f86c9', iron: '#6b7280', vacuum: '#9fb7cc' }
const COLS = 40
const ROWS = 5

/** Rows of particles pushed to and fro: bunches (compressions) travel to the right. */
function Particles({ carrier }: { carrier: Carrier }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    // Faster sound is drawn with faster, longer waves.
    const speed = carrier === 'air' ? 3 : carrier === 'water' ? 6 : 10
    const k = carrier === 'air' ? 9 : carrier === 'water' ? 6 : 4
    for (let i = 0; i < COLS * ROWS; i++) {
      const col = Math.floor(i / ROWS)
      const x = -1.2 + col * 0.062
      dummy.position.set(x + 0.05 * Math.sin(k * x - speed * clock.elapsedTime), 0.4 + (i % ROWS) * 0.1, 0)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh key={carrier} ref={mesh} args={[undefined, undefined, COLS * ROWS]}>
      <sphereGeometry args={[0.022, 10, 8]} />
      <meshStandardMaterial color={COLOR[carrier]} />
    </instancedMesh>
  )
}

export default function SoundPropagationExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [carrier, setCarrier] = useState<Carrier>('air')
  const [distance, setDistance] = useState(680)
  const [temp, setTemp] = useState(20)

  const v = soundSpeed(carrier, temp)
  const t = travel(distance, v)
  const silent = carrier === 'vacuum'
  const table = Array.from({ length: 18 }, (_, i) => {
    const d = i * 100
    return { d, air: travel(d, soundSpeed('air', temp)), water: travel(d, soundSpeed('water')), iron: travel(d, soundSpeed('iron')) }
  })
  const label = silent ? k('silence') : `${fmt(t, 2)} s`

  return (
    <G6Lab
      id={ID}
      equipment={['beaker']}
      params={[pick('carrier', carrier, setCarrier, CARRIERS), slider('distance', distance, setDistance, 100, 1700, 20, 'm'), slider('temp', temp, setTemp, -20, 50, 5, '°C')]}
      measurements={[
        { id: 'v', label: k('m.v'), value: silent ? '—' : fmtInt(v), unit: 'm/s', tone: 'accent' },
        { id: 't', label: k('m.t'), value: silent ? '—' : fmt(t, 2), unit: 's', tone: 'accent' },
        { id: 'kmh', label: k('m.kmh'), value: silent ? '—' : fmtInt(v * 3.6), unit: 'km/h' },
        { id: 'heard', label: k('m.heard'), value: k(silent ? 'no' : 'yes') },
      ]}
      charts={[lineChart({ id: 'time', title: k('chart.time'), caption: k('chart.timeCaption'), data: table, x: 'd', xLabel: k('p.distance'), yLabel: k('axis.time'), series: [{ key: 'air', name: k('opts.carrier.air') }, { key: 'water', name: k('opts.carrier.water') }, { key: 'iron', name: k('opts.carrier.iron') }], dot: silent ? undefined : { x: distance, y: t }, filename: 'edulab-sound-time' })]}
      formulas={[
        {
          id: 'time',
          title: k('f.title'),
          expression: (
            <>
              <V>t</V> = <Frac n={<V>s</V>} d={<V>v</V>} />
            </>
          ),
          substituted: silent ? (
            <>
              <b>{k('silence')}</b>
            </>
          ) : (
            <>
              {distance} / {fmtInt(v)} = <b>{fmt(t, 2)} s</b>
            </>
          ),
          variables: [
            { symbol: <V>s</V>, name: k('f.s'), unit: 'm', value: String(distance) },
            { symbol: <V>v</V>, name: k('f.v'), unit: 'm/s', value: silent ? '—' : fmtInt(v) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={1.2} />
          {/* The source (a bell) and the listener. */}
          <Ball at={[-1.5, 0.6, 0]} r={0.14} color="#d9a21f" />
          <Ball at={[1.5, 0.6, 0]} r={0.12} color="#3f86c9" />
          {silent ? (
            <>
              <Glass at={[-1.5, 0.25, 0]} r={0.28} height={0.75} />
              <Block at={[-1.5, 0.22, 0]} size={[0.65, 0.06, 0.4]} color="#5b6378" />
            </>
          ) : (
            <Particles carrier={carrier} />
          )}
          <Label3D lines={[label]} position={[0, 1.35, 0]} height={0.16} />
        </>
      }
      camera={{ position: [0, 1, 3.4], target: [0, 0.65, 0] }}
      label={label}
      hint={k(`hint.${carrier}`)}
      onReset={() => {
        setDistance(680)
        setTemp(20)
      }}
      values={{ air: fmtInt(soundSpeed('air', 20)), water: fmtInt(soundSpeed('water')), iron: fmtInt(soundSpeed('iron')) }}
    />
  )
}
