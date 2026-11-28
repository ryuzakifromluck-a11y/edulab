import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { pulley, TACKLE_GAIN, TACKLES, type Tackle } from '../../../engines/grade6/machines'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Bar, Block } from '../shared/shapes'

const ID = 'pulleys'
const SCREEN_TIME = 4

function Wheel({ at, r = 0.13 }: { at: [number, number]; r?: number }) {
  return (
    <group position={[at[0], at[1], 0]}>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[r, r, 0.07, 32]} />
        <meshStandardMaterial color="#c0c6d2" metalness={0.4} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.025, 0.025, 0.1, 12]} />
        <meshStandardMaterial color="#3a4256" />
      </mesh>
    </group>
  )
}

/** Beam at the top, the load rising under it, and the rope the student pulls. */
function Tackle3D({ tackle, mass, up, down }: { tackle: Tackle; mass: number; up: number; down: number }) {
  const TOP = 1.85
  const rope = '#e6d58a'
  const loadY = 0.2 + up
  const size = 0.2 + mass / 80
  const pairs = tackle === 'block' ? 2 : 1
  const movingY = loadY + size + 0.25
  const hand = Math.max(0.15, 1.35 - down)
  return (
    <>
      <Block at={[0, TOP + 0.12, 0]} size={[2, 0.1, 0.2]} color="#5b6378" />
      {tackle === 'fixed' ? (
        <>
          <Wheel at={[0, TOP]} />
          <Bar from={[-0.13, TOP, 0]} to={[-0.13, loadY + size, 0]} color={rope} />
          <Bar from={[0.13, TOP, 0]} to={[0.13, hand, 0]} color={rope} />
          <Block at={[-0.13, loadY + size / 2, 0]} size={[size, size, 0.25]} color="#d9822b" />
        </>
      ) : (
        <>
          {Array.from({ length: pairs }, (_, i) => {
            const x = -0.35 + i * 0.3
            return (
              <group key={i}>
                <Wheel at={[x, movingY]} r={0.11} />
                <Wheel at={[x + 0.22, TOP]} r={0.11} />
                <Bar from={[x - 0.11, TOP + 0.05, 0]} to={[x - 0.11, movingY, 0]} color={rope} />
                <Bar from={[x + 0.11, movingY, 0]} to={[x + 0.11, TOP, 0]} color={rope} />
                <Bar from={[x, movingY, 0]} to={[x, loadY + size, 0]} color="#c0c6d2" />
              </group>
            )
          })}
          <Bar from={[-0.35 + (pairs - 1) * 0.3 + 0.33, TOP, 0]} to={[-0.35 + (pairs - 1) * 0.3 + 0.33, hand, 0]} color={rope} />
          <Block at={[-0.35 + (pairs - 1) * 0.15, loadY + size / 2, 0]} size={[size + (pairs - 1) * 0.3, size, 0.25]} color="#d9822b" />
        </>
      )}
      <Label3D lines={[`${mass} kg`]} position={[-0.85, loadY + size / 2, 0]} height={0.12} />
    </>
  )
}

export default function PulleysExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [tackle, setTackleState] = useState<Tackle>('movable')
  const [mass, setMassState] = useState(10)
  const [lift, setLiftState] = useState(1)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const r = pulley(tackle, mass, lift)
  const table = Array.from({ length: 20 }, (_, i) => ({ mass: i + 1, fixed: pulley('fixed', i + 1, lift).effort, movable: pulley('movable', i + 1, lift).effort, block: pulley('block', i + 1, lift).effort }))
  const label = `F = ${fmt(r.effort, 1)} N`

  return (
    <G6Lab
      id={ID}
      equipment={['pulley', 'dynamometer']}
      params={[pick('tackle', tackle, fresh(setTackleState), TACKLES), slider('mass', mass, fresh(setMassState), 1, 20, 1, 'kg'), slider('lift', lift, fresh(setLiftState), 0.2, 1, 0.1, 'm')]}
      measurements={[
        { id: 'weight', label: k('m.weight'), value: fmt(r.weight, 1), unit: 'N' },
        { id: 'effort', label: k('m.effort'), value: fmt(r.effort, 1), unit: 'N', tone: 'accent' },
        { id: 'gain', label: k('m.gain'), value: String(r.gain), unit: '×' },
        { id: 'rise', label: k('m.rise'), value: fmt(lift * u, 2), unit: 'm' },
        { id: 'rope', label: k('m.rope'), value: fmt(r.rope * u, 2), unit: 'm' },
      ]}
      charts={[lineChart({ id: 'effort', title: k('chart.effort'), caption: k('chart.effortCaption'), data: table, x: 'mass', xLabel: k('p.mass'), yLabel: k('axis.force'), series: TACKLES.map((t) => ({ key: t, name: k(`opts.tackle.${t}`) })), dot: { x: mass, y: r.effort }, filename: 'edulab-pulleys' })]}
      formulas={[
        {
          id: 'pulley',
          title: k('f.title'),
          expression: (
            <>
              <V>F</V> = <Frac n={<><V>m</V> · <V>g</V></>} d={<V>n</V>} />
            </>
          ),
          substituted: (
            <>
              {mass} · 9.8 / {TACKLE_GAIN[tackle]} = <b>{fmt(r.effort, 1)} N</b>
            </>
          ),
          variables: [
            { symbol: <V>m</V>, name: k('f.m'), unit: 'kg', value: String(mass) },
            { symbol: <V>n</V>, name: k('f.n'), unit: '', value: String(r.gain) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.8} depth={1.4} />
          <Tackle3D tackle={tackle} mass={mass} up={lift * u * 0.6} down={lift * u * r.gain * 0.28} />
          <Label3D lines={[label]} position={[0.85, 1.3, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.3, 3.7], target: [0, 1.05, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(`hint.${tackle}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ w: fmt(r.weight, 0), f: fmt(pulley('movable', mass, lift).effort, 0) }}
    />
  )
}
