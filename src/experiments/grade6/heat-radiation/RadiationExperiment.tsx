import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { ABSORPTION, COATS, radiated, ROOM, type Coat } from '../../../engines/grade6/heat'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Ball, Bar } from '../shared/shapes'

const ID = 'heat-radiation'
/** One second on screen is 1 minute; a run lasts fifteen minutes. */
const LAPSE = 60
const RUN = 900 / LAPSE
const COLOR: Record<Coat, string> = { black: '#1c212b', white: '#f5f6f8', silver: '#b8c2d1' }

export default function RadiationExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [distance, setDistanceState] = useState(20)
  const clock = useRunClock(RUN)
  const setDistance = (v: number) => {
    setDistanceState(v)
    clock.restart()
  }

  const t = clock.time * LAPSE
  const table = Array.from({ length: 16 }, (_, i) => ({ min: i, black: radiated('black', distance, i * 60), white: radiated('white', distance, i * 60), silver: radiated('silver', distance, i * 60) }))
  const label = `${fmt(t / 60, 0)} min`
  const lampY = 0.55 + (distance / 50) * 1.1

  return (
    <G6Lab
      id={ID}
      equipment={['thermometer', 'calorimeter']}
      params={[slider('distance', distance, setDistance, 10, 50, 5, 'cm')]}
      measurements={[
        { id: 'time', label: k('m.time'), value: fmt(t / 60, 1), unit: 'min' },
        ...COATS.map((c) => ({ id: c, label: k(`coats.${c}`), value: fmt(radiated(c, distance, t), 1), unit: '°C', tone: c === 'black' ? ('accent' as const) : undefined })),
      ]}
      charts={[lineChart({ id: 'temp', title: k('chart.temp'), caption: k('chart.tempCaption'), data: table, x: 'min', xLabel: k('axis.time'), yLabel: k('axis.temp'), series: COATS.map((c) => ({ key: c, name: k(`coats.${c}`) })), filename: 'edulab-radiation' })]}
      formulas={[
        {
          id: 'distance',
          title: k('f.title'),
          expression: (
            <>
              <V>I</V> ∝ <Frac n="1" d={<><V>r</V>²</>} />
            </>
          ),
          substituted: (
            <>
              (20 / {distance})² = <b>{fmt((20 / distance) ** 2, 2)}</b>
            </>
          ),
          variables: [{ symbol: <V>r</V>, name: k('f.r'), unit: 'cm', value: String(distance) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.8} depth={1.4} />
          <Ball at={[0, lampY, 0]} r={0.11} color="#ffd36b" glow={0.9} />
          <Bar from={[0, lampY + 0.1, 0]} to={[0, lampY + 0.45, 0]} r={0.02} color="#5b6378" />
          {COATS.map((c, i) => {
            const x = (i - 1) * 0.6
            return (
              <group key={c}>
                <mesh position={[x, 0.2, 0]} castShadow>
                  <cylinderGeometry args={[0.17, 0.17, 0.36, 28]} />
                  <meshStandardMaterial color={COLOR[c]} metalness={c === 'silver' ? 0.5 : 0} roughness={c === 'silver' ? 0.25 : 0.8} />
                </mesh>
                <Line points={[[0, lampY - 0.1, 0], [x, 0.4, 0]]} color="#ffb347" lineWidth={1.5} dashed dashSize={0.06} gapSize={0.05} />
                <Label3D lines={[`${fmt(radiated(c, distance, t), 0)} °C`]} position={[x, 0.18, 0.35]} height={0.1} />
              </group>
            )
          })}
          <Label3D lines={[label]} position={[0.95, 1.5, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.5, 3.1], target: [0, 0.75, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k('hint')}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{
        black: fmt(radiated('black', distance, 900), 0),
        white: fmt(radiated('white', distance, 900), 0),
        silver: fmt(radiated('silver', distance, 900), 0),
        room: ROOM,
        a: fmt(ABSORPTION.black * 100, 0),
      }}
    />
  )
}
