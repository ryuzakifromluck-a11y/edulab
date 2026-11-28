import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { circuit, LAMP_R, LAYOUTS, type Layout } from '../../../engines/grade6/electricity'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Bar, Block } from '../shared/shapes'

const ID = 'simple-circuit'
const SWITCH = ['closed', 'open'] as const
type Switch = (typeof SWITCH)[number]
type V3 = [number, number, number]

const Wire = ({ points }: { points: V3[] }) => (
  <>
    {points.slice(1).map((p, i) => (
      <Bar key={i} from={points[i]} to={p} color="#d9822b" />
    ))}
  </>
)

function Lamp({ at, power }: { at: V3; power: number }) {
  const lit = power > 0.05
  return (
    <group position={at}>
      <Block at={[0, 0.05, 0]} size={[0.18, 0.1, 0.18]} color="#5b6378" />
      <Ball at={[0, 0.22, 0]} r={0.13} color={lit ? '#ffd36b' : '#7d8694'} glow={lit ? Math.min(1.3, power / 3) : 0} />
    </group>
  )
}

export default function SimpleCircuitExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [layout, setLayout] = useState<Layout>('one')
  const [state, setState] = useState<Switch>('closed')
  const [voltage, setVoltage] = useState(6)

  const r = circuit(layout, voltage, state === 'closed')
  const table = Array.from({ length: 22 }, (_, i) => {
    const u = 1.5 + i * 0.5
    return { u, one: circuit('one', u, true).current, series: circuit('series', u, true).current, parallel: circuit('parallel', u, true).current }
  })
  const label = `I = ${fmt(r.current, 2)} A`
  const y = 0.08

  return (
    <G6Lab
      id={ID}
      equipment={['battery', 'resistor', 'ammeter']}
      params={[pick('switch', state, setState, SWITCH), pick('layout', layout, setLayout, LAYOUTS), slider('voltage', voltage, setVoltage, 1.5, 12, 0.5, 'V')]}
      measurements={[
        { id: 'i', label: k('m.current'), value: fmt(r.current, 2), unit: 'A', tone: 'accent' },
        { id: 'lampI', label: k('m.lampCurrent'), value: fmt(r.lampCurrent, 2), unit: 'A' },
        { id: 'power', label: k('m.power'), value: fmt(r.lampPower, 1), unit: 'W', tone: 'accent' },
        { id: 'r', label: k('m.resistance'), value: fmt(r.resistance, 0), unit: 'Ω' },
      ]}
      charts={[lineChart({ id: 'i', title: k('chart.current'), caption: k('chart.currentCaption'), data: table, x: 'u', xLabel: k('p.voltage'), yLabel: k('axis.current'), series: LAYOUTS.map((l) => ({ key: l, name: k(`opts.layout.${l}`) })), dot: { x: voltage, y: r.current }, filename: 'edulab-simple-circuit' })]}
      formulas={[
        {
          id: 'ohm',
          title: k('f.title'),
          expression: (
            <>
              <V>I</V> = <Frac n={<V>U</V>} d={<V>R</V>} />
            </>
          ),
          substituted: (
            <>
              {voltage} / {fmt(r.resistance, 0)} = <b>{fmt(voltage / r.resistance, 2)} A</b>
            </>
          ),
          variables: [
            { symbol: <V>U</V>, name: k('f.u'), unit: 'V', value: String(voltage) },
            { symbol: <V>R</V>, name: k('f.r'), unit: 'Ω', value: fmt(r.resistance, 0) },
          ],
          explanation: k('f.explain', { r: LAMP_R }),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={2} />
          {/* Battery on the left, switch in front, ammeter on the right, lamps at the back. */}
          <Block at={[-1.1, 0.18, 0]} size={[0.25, 0.3, 0.5]} color="#d9a21f" />
          <Wire points={[[-1.1, y, -0.25], [-1.1, y, -0.6], [1.1, y, -0.6], [1.1, y, -0.18]]} />
          <Wire points={[[-1.1, y, 0.25], [-1.1, y, 0.6], [-0.2, y, 0.6]]} />
          <Wire points={[[0.2, y, 0.6], [1.1, y, 0.6], [1.1, y, 0.18]]} />
          <group position={[-0.2, y, 0.6]} rotation-z={state === 'closed' ? 0 : 0.7}>
            <Bar from={[0, 0, 0]} to={[0.4, 0, 0]} r={0.025} color="#c0c6d2" />
          </group>
          <Ball at={[-0.2, y, 0.6]} r={0.045} color="#5b6378" />
          <Ball at={[0.2, y, 0.6]} r={0.045} color="#5b6378" />
          <Block at={[1.1, 0.12, 0]} size={[0.32, 0.18, 0.36]} color="#3a4256" />
          <Label3D lines={[`A ${fmt(r.current, 2)}`]} position={[1.1, 0.42, 0]} height={0.11} />
          {layout === 'one' && <Lamp at={[0, 0.02, -0.6]} power={r.lampPower} />}
          {layout === 'series' && [-0.45, 0.45].map((x) => <Lamp key={x} at={[x, 0.02, -0.6]} power={r.lampPower} />)}
          {layout === 'parallel' && (
            <>
              <Lamp at={[-0.22, 0.02, -0.6]} power={r.lampPower} />
              <Wire points={[[-0.5, y, -0.6], [-0.5, y, -0.05], [0.65, y, -0.05], [0.65, y, -0.6]]} />
              <Lamp at={[0.28, 0.02, -0.05]} power={r.lampPower} />
            </>
          )}
          <Label3D lines={[label]} position={[0, 0.95, -0.3]} height={0.15} />
        </>
      }
      camera={{ position: [0, 2.2, 2.6], target: [0, 0.15, 0] }}
      label={label}
      hint={state === 'open' ? k('hintOpen') : k(`hint.${layout}`)}
      onReset={() => {
        setState('closed')
        setVoltage(6)
      }}
      values={{ one: fmt(circuit('one', 6, true).current, 2), series: fmt(circuit('series', 6, true).current, 2), parallel: fmt(circuit('parallel', 6, true).current, 2) }}
    />
  )
}
