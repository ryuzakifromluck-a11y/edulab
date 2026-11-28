import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { HORSEPOWER, liftWork, power } from '../../../engines/grade6/workEnergy'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'

const ID = 'mechanical-power'
const SCREEN_TIME = 5

export default function PowerExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [mass, setMassState] = useState(40)
  const [height, setHeightState] = useState(6)
  const [time, setTimeState] = useState(20)
  // The run always takes five seconds on screen; the stopwatch shows the chosen time.
  const clock = useRunClock(SCREEN_TIME)
  const fresh = (set: (v: number) => void) => (v: number) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const A = liftWork(mass, height)
  const N = power(A, time)
  const y = 0.2 + u * (height / 20) * 1.4
  const table = Array.from({ length: 30 }, (_, i) => ({ t: 2 * (i + 1), n: power(A, 2 * (i + 1)) }))
  const label = `${fmt(u * time, 1)} s · ${fmt(N, 0)} W`

  return (
    <G6Lab
      id={ID}
      equipment={['pulley', 'balance']}
      params={[slider('mass', mass, fresh(setMassState), 10, 100, 5, 'kg'), slider('height', height, fresh(setHeightState), 1, 20, 1, 'm'), slider('time', time, fresh(setTimeState), 2, 60, 2, 's')]}
      measurements={[
        { id: 'work', label: k('m.work'), value: fmt(A, 0), unit: 'J' },
        { id: 'time', label: k('m.time'), value: fmt(u * time, 1), unit: 's' },
        { id: 'power', label: k('m.power'), value: fmt(N, 0), unit: 'W', tone: 'accent' },
        { id: 'hp', label: k('m.hp'), value: fmt(N / HORSEPOWER, 2), unit: k('m.hpUnit') },
      ]}
      charts={[
        lineChart({ id: 'power', title: k('chart.power'), caption: k('chart.powerCaption'), data: table, x: 't', xLabel: k('axis.time'), yLabel: k('axis.power'), series: [{ key: 'n', name: k('m.power') }], dot: { x: time, y: N }, filename: 'edulab-power' }),
      ]}
      formulas={[
        {
          id: 'power',
          title: k('f.title'),
          expression: (
            <>
              <V>N</V> = <Frac n={<V>A</V>} d={<V>t</V>} />
            </>
          ),
          substituted: (
            <>
              {fmt(A, 0)} J / {time} s = <b>{fmt(N, 0)} W</b>
            </>
          ),
          variables: [
            { symbol: <V>A</V>, name: k('f.A'), unit: 'J', value: fmt(A, 0) },
            { symbol: <V>t</V>, name: k('f.t'), unit: 's', value: String(time) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.8} depth={1.6} />
          {/* Frame with a pulley wheel, motor and load. */}
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.95, 0]} castShadow>
              <boxGeometry args={[0.08, 1.9, 0.08]} />
              <meshStandardMaterial color="#5b6378" />
            </mesh>
          ))}
          <mesh position={[0, 1.92, 0]}>
            <boxGeometry args={[1.3, 0.08, 0.1]} />
            <meshStandardMaterial color="#5b6378" />
          </mesh>
          <mesh position={[0, 1.82, 0]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.09, 0.09, 0.06, 24]} />
            <meshStandardMaterial color="#c0c6d2" />
          </mesh>
          <mesh position={[0, (1.82 + y + 0.3) / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.008, Math.max(0.01, 1.82 - y - 0.3), 8]} />
            <meshStandardMaterial color="#d9dde4" />
          </mesh>
          <mesh position={[0, y + 0.15, 0]} castShadow>
            <boxGeometry args={[0.2 + mass / 400, 0.3, 0.3]} />
            <meshStandardMaterial color="#d9822b" />
          </mesh>
          <Label3D lines={[`${mass} kg`]} position={[0, y + 0.15, 0.3]} height={0.11} />
          <Label3D lines={[label]} position={[0, 2.2, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.5, 3.8], target: [0, 1.1, 0] }}
      label={label}
      hint={clock.done ? k('done', { w: fmt(N, 0) }) : k('hintStart')}
      hintTone={clock.done ? 'ok' : 'info'}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ work: fmt(A, 0), time, w: fmt(N, 0) }}
    />
  )
}
