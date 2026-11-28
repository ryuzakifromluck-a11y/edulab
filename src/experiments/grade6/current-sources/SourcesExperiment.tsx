import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { CELL_VOLTS, CELLS, conducts, LAMP_R, MATERIALS, testCircuit, type Cell, type Material } from '../../../engines/grade6/electricity'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Bar, Block, Glass } from '../shared/shapes'

const ID = 'current-sources'
const SAMPLE_COLOR: Record<Material, string> = { copper: '#c9743a', iron: '#6b7280', saltWater: '#7cc0f0', pureWater: '#cfe7f2', plastic: '#27a06b', rubber: '#262b36' }
const CELL_COLOR: Record<Cell, string> = { coin: '#c9743a', battery: '#d9a21f', accumulator: '#3a4256' }

export default function SourcesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [cell, setCell] = useState<Cell>('battery')
  const [count, setCount] = useState(3)
  const [material, setMaterial] = useState<Material>('copper')

  const r = testCircuit(cell, count, material)
  const on = conducts(material)
  const glow = Math.min(1.2, (r.current / 0.4) ** 2)
  const table = Array.from({ length: 6 }, (_, i) => ({ n: i + 1, coin: testCircuit('coin', i + 1, material).voltage, battery: testCircuit('battery', i + 1, material).voltage, accumulator: testCircuit('accumulator', i + 1, material).voltage }))
  const label = `${fmt(r.voltage, 1)} V · ${fmt(r.current, 2)} A`
  const liquid = material === 'saltWater' || material === 'pureWater'

  return (
    <G6Lab
      id={ID}
      equipment={['battery', 'ammeter']}
      params={[pick('material', material, setMaterial, MATERIALS), pick('cell', cell, setCell, CELLS), slider('count', count, setCount, 1, 6, 1, '')]}
      measurements={[
        { id: 'u', label: k('m.voltage'), value: fmt(r.voltage, 1), unit: 'V' },
        { id: 'i', label: k('m.current'), value: fmt(r.current, 2), unit: 'A', tone: 'accent' },
        { id: 'kind', label: k('m.kind'), value: k(on ? 'conductor' : 'insulator'), tone: 'accent' },
        { id: 'lamp', label: k('m.lamp'), value: k(r.current > 0.03 ? 'lit' : 'dark') },
      ]}
      charts={[lineChart({ id: 'u', title: k('chart.voltage'), caption: k('chart.voltageCaption'), data: table, x: 'n', xLabel: k('p.count'), yLabel: k('axis.voltage'), series: CELLS.map((c) => ({ key: c, name: k(`opts.cell.${c}`) })), dot: { x: count, y: r.voltage }, filename: 'edulab-cells' })]}
      formulas={[
        {
          id: 'series',
          title: k('f.title'),
          expression: (
            <>
              <V>U</V> = <V>n</V> · <V>U</V>₁
            </>
          ),
          substituted: (
            <>
              {count} · {CELL_VOLTS[cell]} = <b>{fmt(r.voltage, 1)} V</b>
            </>
          ),
          variables: [
            { symbol: <V>n</V>, name: k('f.n'), unit: '', value: String(count) },
            { symbol: <><V>U</V>₁</>, name: k('f.u'), unit: 'V', value: String(CELL_VOLTS[cell]) },
          ],
          explanation: k('f.explain'),
        },
        {
          id: 'lamp',
          title: k('f.currentTitle'),
          expression: (
            <>
              <V>I</V> = <Frac n={<V>U</V>} d={<V>R</V>} />
            </>
          ),
          substituted: on ? (
            <>
              <b>{fmt(r.current, 2)} A</b>
            </>
          ) : (
            <>
              <b>0 A</b>
            </>
          ),
          variables: [{ symbol: <V>R</V>, name: k('f.r'), unit: 'Ω', value: String(LAMP_R) }],
          explanation: k('f.currentExplain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.6} />
          {Array.from({ length: count }, (_, i) => (
            <group key={i} position={[-0.9 + i * 0.2, 0, 0.35]}>
              <Block at={[0, 0.17, 0]} size={[0.16, 0.34, 0.16]} color={CELL_COLOR[cell]} />
              <Block at={[0, 0.36, 0]} size={[0.06, 0.04, 0.06]} color="#c0c6d2" />
            </group>
          ))}
          {/* Lamp. */}
          <Block at={[0.75, 0.15, 0.35]} size={[0.2, 0.25, 0.2]} color="#5b6378" />
          <Ball at={[0.75, 0.42, 0.35]} r={0.15} color={r.current > 0.03 ? '#ffd36b' : '#7d8694'} glow={r.current > 0.03 ? glow : 0} />
          {/* Wires and the sample in the gap at the back. */}
          <Bar from={[-0.9, 0.36, 0.35]} to={[-1.15, 0.2, -0.35]} color="#e5534b" />
          <Bar from={[-1.15, 0.2, -0.35]} to={[-0.35, 0.2, -0.35]} color="#e5534b" />
          <Bar from={[0.35, 0.2, -0.35]} to={[0.75, 0.2, -0.35]} color="#3f86c9" />
          <Bar from={[0.75, 0.2, -0.35]} to={[0.75, 0.15, 0.3]} color="#3f86c9" />
          <Bar from={[-0.9 + (count - 1) * 0.2, 0.05, 0.35]} to={[0.7, 0.05, 0.35]} color="#d9dde4" />
          {liquid ? (
            <>
              <Glass at={[0, 0, -0.35]} r={0.4} height={0.4} />
              <mesh position={[0, 0.13, -0.35]}>
                <cylinderGeometry args={[0.38, 0.38, 0.25, 28]} />
                <meshStandardMaterial color={SAMPLE_COLOR[material]} transparent opacity={0.6} />
              </mesh>
              <Bar from={[-0.3, 0.1, -0.35]} to={[-0.35, 0.2, -0.35]} r={0.025} color="#c0c6d2" />
              <Bar from={[0.3, 0.1, -0.35]} to={[0.35, 0.2, -0.35]} r={0.025} color="#c0c6d2" />
            </>
          ) : (
            <Bar from={[-0.35, 0.2, -0.35]} to={[0.35, 0.2, -0.35]} r={0.05} color={SAMPLE_COLOR[material]} />
          )}
          <Label3D lines={[k(`opts.material.${material}`)]} position={[0, 0.62, -0.35]} height={0.11} />
          <Label3D lines={[label]} position={[0, 1.1, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.8, 2.7], target: [0, 0.35, 0] }}
      label={label}
      hint={k(on ? 'hintOn' : 'hintOff')}
      hintTone={on ? 'ok' : 'info'}
      onReset={() => {
        setCount(3)
        setMaterial('copper')
      }}
    />
  )
}
