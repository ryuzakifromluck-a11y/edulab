import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { V } from '../../../components/lab/FormulaExplorer'
import { ACTIONS, work, type Action } from '../../../engines/grade6/workEnergy'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'

const ID = 'mechanical-work'
const SCREEN_TIME = 4

/** An arrow along +x or +y, used for the force and for the motion. */
function Arrow({ at, length, up, color }: { at: [number, number, number]; length: number; up?: boolean; color: string }) {
  return (
    <group position={at} rotation-z={up ? 0 : -Math.PI / 2}>
      <mesh position={[0, length / 2, 0]}>
        <cylinderGeometry args={[0.018, 0.018, length, 10]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, length + 0.05, 0]}>
        <coneGeometry args={[0.05, 0.1, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}

export default function WorkExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [action, setActionState] = useState<Action>('push')
  const [force, setForceState] = useState(50)
  const [distance, setDistanceState] = useState(4)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const moved = action === 'hold' ? 0 : distance * u
  const A = work(action, force, moved)
  const x = -1.4 + (moved / 10) * 2.8
  const lift = action === 'push' ? 0 : 0.35
  const table = Array.from({ length: 21 }, (_, i) => ({ s: i / 2, push: work('push', force, i / 2), carry: work('carry', force, i / 2) }))
  const label = `A = ${fmt(A, 0)} J`

  return (
    <G6Lab
      id={ID}
      equipment={['dynamometer']}
      params={[pick('action', action, fresh(setActionState), ACTIONS), slider('force', force, fresh(setForceState), 10, 100, 5, 'N'), slider('distance', distance, fresh(setDistanceState), 1, 10, 1, 'm')]}
      measurements={[
        { id: 'force', label: k('m.force'), value: String(force), unit: 'N' },
        { id: 'way', label: k('m.way'), value: fmt(moved, 1), unit: 'm' },
        { id: 'work', label: k('m.work'), value: fmt(A, 0), unit: 'J', tone: 'accent' },
        { id: 'kj', label: k('m.kj'), value: fmt(A / 1000, 2), unit: 'kJ' },
      ]}
      charts={[
        lineChart({ id: 'work', title: k('chart.work'), caption: k('chart.workCaption'), data: table, x: 's', xLabel: k('axis.way'), yLabel: k('axis.work'), series: [{ key: 'push', name: k('opts.action.push') }, { key: 'carry', name: k('opts.action.carry') }], dot: { x: moved, y: A }, filename: 'edulab-work' }),
      ]}
      formulas={[
        {
          id: 'work',
          title: k('f.title'),
          expression: (
            <>
              <V>A</V> = <V>F</V> · <V>s</V>
            </>
          ),
          substituted:
            action === 'push' ? (
              <>
                {force} N · {fmt(moved, 1)} m = <b>{fmt(A, 0)} J</b>
              </>
            ) : (
              <>
                <b>0 J</b>
              </>
            ),
          variables: [
            { symbol: <V>F</V>, name: k('f.F'), unit: 'N', value: String(force) },
            { symbol: <V>s</V>, name: k('f.s'), unit: 'm', value: fmt(moved, 1) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={4} depth={1.6} />
          <mesh position={[x, 0.2 + lift, 0]} castShadow>
            <boxGeometry args={[0.4, 0.4, 0.4]} />
            <meshStandardMaterial color="#a06a3b" />
          </mesh>
          {action === 'push' ? <Arrow at={[x + 0.2, 0.2, 0]} length={0.2 + force / 200} color="#e5534b" /> : <Arrow at={[x, 0.4 + lift, 0]} length={0.2 + force / 200} up color="#e5534b" />}
          {action !== 'hold' && <Arrow at={[x - 0.25, 0.04, 0.4]} length={0.5} color="#27a06b" />}
          <Label3D lines={[label]} position={[0, 1.35, 0]} height={0.18} />
        </>
      }
      camera={{ position: [0, 1.4, 3.4], target: [0, 0.55, 0] }}
      label={label}
      hint={clock.time === 0 && action !== 'hold' ? k('hintStart') : k(`hint.${action}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ force, distance, work: fmt(work('push', force, distance), 0) }}
    />
  )
}
