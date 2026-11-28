import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { ALPHA, bimetalBend, columnRise, EXPANDING, railGrowth, ROOM, type Expanding } from '../../../engines/grade6/heat'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Bar, Block, Glass } from '../shared/shapes'

const ID = 'thermal-expansion'
const VIEWS = ['liquids', 'bimetal'] as const
type View = (typeof VIEWS)[number]
const COLOR: Record<Expanding, string> = { water: '#3f86c9', milk: '#f2f0e6', oil: '#d9a21f' }

/** Three flasks with narrow tubes standing in a bath. */
function Flasks({ temperature, names }: { temperature: number; names: Record<Expanding, string> }) {
  return (
    <>
      {EXPANDING.map((liquid, i) => {
        const x = (i - 1) * 0.65
        // Every liquid starts at the same mark; 1 cm of climb is drawn as 0.05 units.
        const h = 0.4 + columnRise(liquid, temperature) * 0.05
        return (
          <group key={liquid} position={[x, 0, 0]}>
            <mesh position={[0, 0.22, 0]}>
              <sphereGeometry args={[0.2, 28, 20]} />
              <meshStandardMaterial color={COLOR[liquid]} transparent opacity={0.9} />
            </mesh>
            <Glass at={[0, 0.38, 0]} r={0.035} height={1.4} />
            <Bar from={[0, 0.4, 0]} to={[0, 0.4 + h, 0]} r={0.028} color={COLOR[liquid]} />
            <Label3D lines={[names[liquid]]} position={[0, 0.05, 0.35]} height={0.09} />
          </group>
        )
      })}
    </>
  )
}

/** A copper–iron strip clamped at one end; the bend is drawn four times larger. */
function Bimetal({ temperature }: { temperature: number }) {
  const tip = (bimetalBend(temperature) / 100) * 4 * 1.4
  const parts = 20
  const point = (i: number): [number, number] => {
    const u = i / parts
    return [-0.8 + 1.4 * u, 0.9 - tip * u * u]
  }
  return (
    <>
      <Block at={[-0.95, 0.5, 0]} size={[0.25, 1, 0.3]} color="#5b6378" />
      {Array.from({ length: parts }, (_, i) => {
        const [x1, y1] = point(i)
        const [x2, y2] = point(i + 1)
        return (
          <group key={i}>
            <Bar from={[x1, y1 + 0.022, 0]} to={[x2, y2 + 0.022, 0]} r={0.022} color="#c9743a" />
            <Bar from={[x1, y1 - 0.022, 0]} to={[x2, y2 - 0.022, 0]} r={0.022} color="#7d8694" />
          </group>
        )
      })}
      <mesh position={[0.1, 0.18, 0]}>
        <coneGeometry args={[0.09, 0.1 + Math.max(0, temperature - ROOM) / 250, 16]} />
        <meshStandardMaterial color="#ff9f43" emissive="#ff7a18" emissiveIntensity={temperature > ROOM ? 0.8 : 0} />
      </mesh>
    </>
  )
}

export default function ExpansionExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [view, setView] = useState<View>('liquids')
  const [temp, setTemp] = useState(60)
  const [rail, setRail] = useState(25)

  const table = Array.from({ length: 13 }, (_, i) => {
    const T = 20 + i * 5
    return { t: T, water: columnRise('water', T), milk: columnRise('milk', T), oil: columnRise('oil', T), bend: bimetalBend(T), rail: railGrowth(rail, T) }
  })
  const names = Object.fromEntries(EXPANDING.map((l) => [l, k(`liquids.${l}`)])) as Record<Expanding, string>
  const label = `${temp} °C`

  return (
    <G6Lab
      id={ID}
      equipment={['thermometer', 'beaker']}
      params={[slider('temp', temp, setTemp, 20, 80, 1, '°C'), pick('view', view, setView, VIEWS), slider('rail', rail, setRail, 5, 50, 5, 'm')]}
      measurements={[
        { id: 'water', label: names.water, value: fmt(columnRise('water', temp), 1), unit: 'cm' },
        { id: 'milk', label: names.milk, value: fmt(columnRise('milk', temp), 1), unit: 'cm' },
        { id: 'oil', label: names.oil, value: fmt(columnRise('oil', temp), 1), unit: 'cm', tone: 'accent' },
        { id: 'bend', label: k('m.bend'), value: fmt(bimetalBend(temp), 1), unit: 'mm' },
        { id: 'rail', label: k('m.rail'), value: fmt(railGrowth(rail, temp), 1), unit: 'mm' },
      ]}
      charts={[
        lineChart({ id: 'liquids', title: k('chart.liquids'), caption: k('chart.liquidsCaption'), data: table, x: 't', xLabel: k('axis.temp'), yLabel: k('axis.rise'), series: EXPANDING.map((l) => ({ key: l, name: names[l] })), filename: 'edulab-expansion-liquids' }),
        lineChart({ id: 'rail', title: k('chart.rail'), caption: k('chart.railCaption'), data: table, x: 't', xLabel: k('axis.temp'), yLabel: k('axis.growth'), series: [{ key: 'rail', name: k('m.rail') }], dot: { x: temp, y: railGrowth(rail, temp) }, filename: 'edulab-expansion-rail' }),
      ]}
      formulas={[
        {
          id: 'linear',
          title: k('f.title'),
          expression: (
            <>
              Δ<V>l</V> = <V>α</V> · <V>l</V> · Δ<V>t</V>
            </>
          ),
          substituted: (
            <>
              0.000012 · {rail} · {temp - ROOM} = <b>{fmt(railGrowth(rail, temp), 1)} mm</b>
            </>
          ),
          variables: [
            { symbol: <V>α</V>, name: k('f.alpha'), unit: '1/°C', value: String(ALPHA.iron) },
            { symbol: <V>l</V>, name: k('f.l'), unit: 'm', value: String(rail) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.8} depth={1.4} />
          {view === 'liquids' ? <Flasks temperature={temp} names={names} /> : <Bimetal temperature={temp} />}
          <Label3D lines={[label]} position={[0.9, 1.75, 0]} height={0.16} />
        </>
      }
      camera={{ position: [0, 1.2, 3.4], target: [0, 0.9, 0] }}
      label={label}
      hint={k(`hint.${view}`)}
      onReset={() => setTemp(20)}
      values={{ water: fmt(columnRise('water', 60), 1), oil: fmt(columnRise('oil', 60), 1), rail: fmt(railGrowth(25, 60), 0) }}
    />
  )
}
