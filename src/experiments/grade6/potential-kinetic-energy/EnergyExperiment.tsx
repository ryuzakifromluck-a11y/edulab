import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, Sub, Sup, V } from '../../../components/lab/FormulaExplorer'
import { fall, nailDepth } from '../../../engines/grade6/workEnergy'
import { G6 } from '../../../engines/grade6/common'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'

const ID = 'potential-kinetic-energy'
/** The fall is shown at a third of its real speed. */
const SLOW = 1 / 3

export default function EnergyExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [mass, setMassState] = useState(2)
  const [height, setHeightState] = useState(3)
  const fallTime = fall(mass, height, 0).fallTime
  const clock = useRunClock(fallTime, SLOW)
  const fresh = (set: (v: number) => void) => (v: number) => {
    set(v)
    clock.restart()
  }

  const s = fall(mass, height, clock.time)
  const depth = clock.done ? nailDepth(mass, height) : 0
  // Scene: 0.3 units per metre; the nail sticks out above the wooden block.
  const base = 0.5
  const nail = Math.max(0, 0.2 - (depth / 100) * 0.2)
  const y = 0.2 + nail + s.height * 0.3
  const size = 0.12 + mass * 0.03
  const table = Array.from({ length: 26 }, (_, i) => {
    const t = (fallTime * i) / 25
    const q = fall(mass, height, t)
    return { t, potential: q.potential, kinetic: q.kinetic, total: q.total }
  })
  const label = `Ep ${fmt(s.potential, 0)} J · Ek ${fmt(s.kinetic, 0)} J`

  return (
    <G6Lab
      id={ID}
      equipment={['balance']}
      params={[slider('mass', mass, fresh(setMassState), 0.5, 5, 0.5, 'kg'), slider('height', height, fresh(setHeightState), 0.5, 5, 0.5, 'm')]}
      measurements={[
        { id: 'h', label: k('m.height'), value: fmt(s.height, 2), unit: 'm' },
        { id: 'v', label: k('m.speed'), value: fmt(s.speed, 1), unit: 'm/s' },
        { id: 'ep', label: k('m.potential'), value: fmt(s.potential, 0), unit: 'J', tone: 'accent' },
        { id: 'ek', label: k('m.kinetic'), value: fmt(s.kinetic, 0), unit: 'J', tone: 'accent' },
        { id: 'nail', label: k('m.nail'), value: clock.done ? fmt(depth, 0) : '—', unit: 'mm' },
      ]}
      charts={[
        lineChart({ id: 'energy', title: k('chart.energy'), caption: k('chart.energyCaption'), data: table, x: 't', xLabel: k('axis.time'), yLabel: k('axis.energy'), series: [{ key: 'potential', name: k('m.potential') }, { key: 'kinetic', name: k('m.kinetic') }, { key: 'total', name: k('chart.total') }], filename: 'edulab-energy' }),
      ]}
      formulas={[
        {
          id: 'ep',
          title: k('f.potentialTitle'),
          expression: (
            <>
              <V>E</V>
              <Sub>p</Sub> = <V>m</V> · <V>g</V> · <V>h</V>
            </>
          ),
          substituted: (
            <>
              {fmt(mass, 1)} · {fmt(G6, 1)} · {fmt(s.height, 2)} = <b>{fmt(s.potential, 1)} J</b>
            </>
          ),
          variables: [
            { symbol: <V>m</V>, name: k('f.m'), unit: 'kg', value: fmt(mass, 1) },
            { symbol: <V>h</V>, name: k('f.h'), unit: 'm', value: fmt(s.height, 2) },
          ],
          explanation: k('f.potentialExplain'),
        },
        {
          id: 'ek',
          title: k('f.kineticTitle'),
          expression: (
            <>
              <V>E</V>
              <Sub>k</Sub> ={' '}
              <Frac
                n={
                  <>
                    <V>m</V> · <V>v</V>
                    <Sup>2</Sup>
                  </>
                }
                d="2"
              />
            </>
          ),
          substituted: (
            <>
              {fmt(mass, 1)} · {fmt(s.speed, 1)}² / 2 = <b>{fmt(s.kinetic, 1)} J</b>
            </>
          ),
          variables: [
            { symbol: <V>m</V>, name: k('f.m'), unit: 'kg', value: fmt(mass, 1) },
            { symbol: <V>v</V>, name: k('f.v'), unit: 'm/s', value: fmt(s.speed, 1) },
          ],
          explanation: k('f.kineticExplain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.6} depth={1.6} />
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <boxGeometry args={[base, 0.2, base]} />
            <meshStandardMaterial color="#a06a3b" />
          </mesh>
          <mesh position={[0, 0.2 + nail / 2, 0]}>
            <cylinderGeometry args={[0.015, 0.015, Math.max(0.005, nail), 10]} />
            <meshStandardMaterial color="#c0c6d2" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, y + size / 2, 0]} castShadow>
            <boxGeometry args={[size, size, size]} />
            <meshStandardMaterial color="#b04a35" />
          </mesh>
          <Label3D lines={[`${fmt(s.height, 1)} m`]} position={[0.5, y + size / 2, 0]} height={0.13} />
          <Label3D lines={[label]} position={[0, 2.15, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.4, 3.8], target: [0, 1, 0] }}
      label={label}
      hint={clock.done ? k('done', { mm: fmt(nailDepth(mass, height), 0) }) : k('hintStart')}
      hintTone={clock.done ? 'ok' : 'info'}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ ep: fmt(fall(mass, height, 0).potential, 0), v: fmt(fall(mass, height, fallTime).speed, 1) }}
    />
  )
}
