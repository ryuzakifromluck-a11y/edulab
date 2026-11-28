import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { FRAMES, pathLength, pathShape, WHEEL_POINTS, wheelPoint, type Frame, type WheelPoint } from '../../../engines/grade6/motion'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'

const ID = 'trajectory'
/** Seconds for one turn of the wheel on screen. */
const TURN_TIME = 3

function Wheel({ R, point, frame, angle, turns, label }: { R: number; point: WheelPoint; frame: Frame; angle: number; turns: number; label: string }) {
  // The whole run is fitted into about 3.4 scene units.
  const run = frame === 'road' ? R * turns * 2 * Math.PI : 0
  const k = Math.min(1.4 / (2 * R), 3.2 / (run + 2 * R))
  const x0 = -(run * k) / 2
  const centre = frame === 'road' ? x0 + R * angle * k : 0
  const trail = Array.from({ length: 121 }, (_, i) => {
    const [x, y] = wheelPoint(R, point, frame, (angle * i) / 120)
    return [x0 * (frame === 'road' ? 1 : 0) + x * k, y * k, 0.07] as [number, number, number]
  })
  const [px, py] = trail[trail.length - 1]
  return (
    <>
      <LabLights />
      <Bench width={4} depth={1.6} />
      <group position={[centre, R * k, 0]} rotation-z={-angle}>
        <mesh>
          <torusGeometry args={[R * k, 0.025, 12, 48]} />
          <meshStandardMaterial color="#5b6378" />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation-z={(i * Math.PI) / 4}>
            <boxGeometry args={[0.015, 2 * R * k, 0.015]} />
            <meshStandardMaterial color="#c0c6d2" />
          </mesh>
        ))}
      </group>
      {angle > 0 && <Line points={trail} color="#ff9f43" lineWidth={3} />}
      <mesh position={[px, py, 0.07]}>
        <sphereGeometry args={[0.045, 16, 12]} />
        <meshStandardMaterial color="#e5534b" />
      </mesh>
      <Label3D lines={[label]} position={[0, 2 * R * k + 0.25, 0]} height={0.15} />
    </>
  )
}

export default function TrajectoryExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [point, setPointState] = useState<WheelPoint>('rim')
  const [frame, setFrameState] = useState<Frame>('road')
  const [radius, setRadiusState] = useState(0.3)
  const [turns, setTurnsState] = useState(2)
  const clock = useRunClock(turns * TURN_TIME)
  // Changing the set-up starts a new run.
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const angle = (clock.time / TURN_TIME) * 2 * Math.PI
  const shape = pathShape(point, frame)
  const path = pathLength(radius, point, frame, angle)
  const rolled = radius * angle
  const full = turns * 2 * Math.PI

  const table = Array.from({ length: 49 }, (_, i) => {
    const a = (full * i) / 48
    const [x, y] = wheelPoint(radius, point, frame, a)
    return { turn: a / (2 * Math.PI), x, y, rim: pathLength(radius, 'rim', frame, a), axle: pathLength(radius, 'axle', frame, a) }
  })
  const label = `${k(`shapes.${shape}`)}`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[
        pick('point', point, fresh(setPointState), WHEEL_POINTS),
        pick('frame', frame, fresh(setFrameState), FRAMES),
        slider('radius', radius, fresh(setRadiusState), 0.2, 0.5, 0.05, 'm'),
        slider('turns', turns, fresh(setTurnsState), 1, 4, 1, ''),
      ]}
      measurements={[
        { id: 'shape', label: k('m.shape'), value: k(`shapes.${shape}`), tone: 'accent' },
        { id: 'path', label: k('m.path'), value: fmt(path, 2), unit: 'm' },
        { id: 'rolled', label: k('m.rolled'), value: fmt(rolled, 2), unit: 'm' },
        { id: 'turn', label: k('m.turn'), value: fmt(angle / (2 * Math.PI), 1) },
      ]}
      charts={[
        lineChart({ id: 'path', title: k('chart.path'), caption: k('chart.pathCaption'), data: table, x: 'turn', xLabel: k('axis.turn'), yLabel: k('axis.length'), series: [{ key: 'rim', name: k('opts.point.rim') }, { key: 'axle', name: k('opts.point.axle') }], filename: 'edulab-path-length' }),
        lineChart({ id: 'height', title: k('chart.height'), caption: k('chart.heightCaption'), data: table, x: 'turn', xLabel: k('axis.turn'), yLabel: k('axis.height'), series: [{ key: 'y', name: k(`opts.point.${point}`) }], filename: 'edulab-point-height' }),
      ]}
      formulas={[
        {
          id: 'circle',
          title: k('f.title'),
          expression: (
            <>
              <V>s</V> = 2π<V>R</V> · <V>n</V>
            </>
          ),
          substituted: (
            <>
              2 · 3.14 · {fmt(radius, 2)} · {fmt(angle / (2 * Math.PI), 1)} = <b>{fmt(rolled, 2)} m</b>
            </>
          ),
          variables: [
            { symbol: <V>R</V>, name: k('f.R'), unit: 'm', value: fmt(radius, 2) },
            { symbol: <V>n</V>, name: k('f.n'), unit: '', value: fmt(angle / (2 * Math.PI), 1) },
          ],
          explanation: k('f.explain'),
        },
        {
          id: 'ratio',
          title: k('f.ratioTitle'),
          expression: (
            <>
              <Frac n={<>8<V>R</V></>} d={<>2π<V>R</V></>} /> ≈ 1.27
            </>
          ),
          substituted: (
            <>
              <b>{fmt(8 * radius, 2)} m</b> / {fmt(2 * Math.PI * radius, 2)} m
            </>
          ),
          variables: [{ symbol: <V>R</V>, name: k('f.R'), unit: 'm', value: fmt(radius, 2) }],
          explanation: k('f.ratioExplain'),
        },
      ]}
      scene={<Wheel R={radius} point={point} frame={frame} angle={angle} turns={turns} label={label} />}
      camera={{ position: [0, 0.8, 3.4], target: [0, 0.4, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(`hint.${shape}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ rim: fmt(pathLength(radius, 'rim', 'road', 2 * Math.PI), 2), axle: fmt(2 * Math.PI * radius, 2) }}
    />
  )
}
