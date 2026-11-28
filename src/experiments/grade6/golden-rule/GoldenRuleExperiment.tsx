import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { goldenRule, MACHINES, type Machine } from '../../../engines/grade6/machines'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { RampScene } from '../shared/Ramp'
import { Bar, Block } from '../shared/shapes'

const ID = 'golden-rule'
const SCREEN_TIME = 4

/** The long arm goes down a long way while the short arm lifts the load a little. */
function Lever({ gain, progress }: { gain: number; progress: number }) {
  const total = 2.4
  const short = total / (gain + 1)
  const pivot = -total / 2 + short
  const tilt = progress * 0.22
  return (
    <>
      <mesh position={[pivot, 0.28, 0]}>
        <coneGeometry args={[0.18, 0.5, 4]} />
        <meshStandardMaterial color="#5b6378" />
      </mesh>
      <group position={[pivot, 0.56, 0]} rotation-z={-tilt}>
        <Block at={[(total - 2 * short) / 2, 0, 0]} size={[total, 0.05, 0.25]} color="#8a5a34" />
        <Block at={[-short + 0.08, 0.15, 0]} size={[0.24, 0.24, 0.24]} color="#d9822b" />
        <Bar from={[total - short - 0.06, 0.4, 0]} to={[total - short - 0.06, 0.05, 0]} r={0.025} color="#e5534b" />
      </group>
    </>
  )
}

/** A winch: the handle goes round a big circle while the rope winds on a thin drum. */
function Windlass({ gain, progress }: { gain: number; progress: number }) {
  const r = 0.06
  const R = Math.min(0.75, r * gain)
  const turn = -progress * Math.PI * 2
  return (
    <>
      <Block at={[-0.55, 0.65, -0.1]} size={[0.08, 1.3, 0.08]} color="#5b6378" />
      <mesh position={[-0.1, 1.25, -0.1]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[r, r, 0.9, 20]} />
        <meshStandardMaterial color="#8a5a34" />
      </mesh>
      <group position={[0.4, 1.25, -0.1]} rotation-x={turn}>
        <Bar from={[0, 0, 0]} to={[0, R, 0]} r={0.025} color="#c0c6d2" />
        <Bar from={[0, R, 0]} to={[0.25, R, 0]} r={0.035} color="#e5534b" />
      </group>
      <Bar from={[-0.1, 1.25, -0.04]} to={[-0.1, 0.25 + progress * 0.45, -0.04]} color="#e6d58a" />
      <Block at={[-0.1, 0.15 + progress * 0.45, -0.04]} size={[0.28, 0.22, 0.25]} color="#d9822b" />
    </>
  )
}

export default function GoldenRuleExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [machine, setMachineState] = useState<Machine>('lever')
  const [gain, setGainState] = useState(4)
  const [load, setLoadState] = useState(500)
  const [lift, setLiftState] = useState(0.5)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const r = goldenRule(load, gain, lift)
  const table = Array.from({ length: 9 }, (_, i) => ({ gain: i + 2, f: goldenRule(load, i + 2, lift).effort, s: goldenRule(load, i + 2, lift).way }))
  const label = `${fmt(r.effort, 0)} N × ${fmt(r.way, 1)} m`

  return (
    <G6Lab
      id={ID}
      equipment={['lever', 'inclined-plane']}
      params={[pick('machine', machine, fresh(setMachineState), MACHINES), slider('gain', gain, fresh(setGainState), 2, 10, 1, '×'), slider('load', load, fresh(setLoadState), 100, 1000, 50, 'N'), slider('lift', lift, fresh(setLiftState), 0.1, 2, 0.1, 'm')]}
      measurements={[
        { id: 'effort', label: k('m.effort'), value: fmt(r.effort, 0), unit: 'N', tone: 'accent' },
        { id: 'way', label: k('m.way'), value: fmt(r.way * u, 2), unit: 'm', tone: 'accent' },
        { id: 'rise', label: k('m.rise'), value: fmt(lift * u, 2), unit: 'm' },
        { id: 'total', label: k('m.total'), value: fmt(r.total * u, 0), unit: 'J' },
        { id: 'useful', label: k('m.useful'), value: fmt(r.useful * u, 0), unit: 'J' },
      ]}
      charts={[
        lineChart({ id: 'force', title: k('chart.force'), caption: k('chart.forceCaption'), data: table, x: 'gain', xLabel: k('p.gain'), yLabel: k('axis.force'), series: [{ key: 'f', name: k('m.effort') }], dot: { x: gain, y: r.effort }, filename: 'edulab-golden-rule-force' }),
        lineChart({ id: 'way', title: k('chart.way'), caption: k('chart.wayCaption'), data: table, x: 'gain', xLabel: k('p.gain'), yLabel: k('axis.way'), series: [{ key: 's', name: k('m.way') }], dot: { x: gain, y: r.way }, filename: 'edulab-golden-rule-way' }),
      ]}
      formulas={[
        {
          id: 'rule',
          title: k('f.title'),
          expression: (
            <>
              <V>F₁</V> · <V>s</V> = <V>P</V> · <V>h</V>
            </>
          ),
          substituted: (
            <>
              {fmt(r.effort, 0)} · {fmt(r.way, 1)} = {load} · {fmt(lift, 1)} = <b>{fmt(r.useful, 0)} J</b>
            </>
          ),
          variables: [
            { symbol: <V>P</V>, name: k('f.P'), unit: 'N', value: String(load) },
            { symbol: <V>h</V>, name: k('f.h'), unit: 'm', value: fmt(lift, 1) },
            { symbol: <V>F₁</V>, name: k('f.F'), unit: 'N', value: fmt(r.effort, 0) },
            { symbol: <V>s</V>, name: k('f.s'), unit: 'm', value: fmt(r.way, 1) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          {machine === 'lever' ? <Lever gain={gain} progress={u} /> : machine === 'ramp' ? <RampScene height={1} length={gain} progress={u} color="#8a5a34" note={`l = ${gain} h`} /> : <Windlass gain={gain} progress={u} />}
          <Label3D lines={[label]} position={[0, 2.05, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.3, 3.9], target: [0, 0.95, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(`hint.${machine}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ load, f: fmt(r.effort, 0), gain }}
    />
  )
}
