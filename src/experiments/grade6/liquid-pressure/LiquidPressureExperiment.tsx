import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { V } from '../../../components/lab/FormulaExplorer'
import { DENSITY, hydrostatic, jetRange, LIQUIDS, type Liquid } from '../../../engines/grade6/pressure'
import { G6 } from '../../../engines/grade6/common'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'

const ID = 'liquid-pressure'
const SHAPES = ['narrow', 'wide'] as const
type Shape = (typeof SHAPES)[number]
const RADIUS: Record<Shape, number> = { narrow: 0.18, wide: 0.42 }
const COLOR: Record<Liquid, string> = { kerosene: '#e6d58a', water: '#3f86c9', honey: '#c9861f' }
/** Hole heights above the bottom, m. The vessel is 1 m tall (1 scene unit per metre). */
const HOLES = [0.1, 0.35, 0.6]

export default function LiquidPressureExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [liquid, setLiquid] = useState<Liquid>('water')
  const [shape, setShape] = useState<Shape>('narrow')
  const [level, setLevel] = useState(80)
  const [depth, setDepth] = useState(50)

  const rho = DENSITY[liquid]
  // The gauge cannot go below the bottom of the liquid.
  const h = Math.min(depth, level) / 100
  const p = hydrostatic(rho, h)
  const R = RADIUS[shape]
  const top = level / 100
  const x0 = -0.6
  const table = Array.from({ length: 11 }, (_, i) => ({ h: i * 10, kerosene: hydrostatic(DENSITY.kerosene, i / 10) / 1000, water: hydrostatic(DENSITY.water, i / 10) / 1000, honey: hydrostatic(DENSITY.honey, i / 10) / 1000 }))
  const label = `${fmt(h * 100, 0)} cm: ${fmt(p, 0)} Pa`

  return (
    <G6Lab
      id={ID}
      equipment={['beaker', 'measuring-cylinder']}
      params={[slider('depth', depth, setDepth, 0, 100, 5, 'cm'), slider('level', level, setLevel, 20, 100, 5, 'cm'), pick('liquid', liquid, setLiquid, LIQUIDS), pick('shape', shape, setShape, SHAPES)]}
      measurements={[
        { id: 'p', label: k('m.pressure'), value: fmt(p, 0), unit: 'Pa', tone: 'accent' },
        { id: 'depth', label: k('m.depth'), value: fmt(h * 100, 0), unit: 'cm' },
        { id: 'rho', label: k('m.density'), value: String(rho), unit: 'kg/m³' },
        { id: 'bottom', label: k('m.bottom'), value: fmt(hydrostatic(rho, top), 0), unit: 'Pa' },
        { id: 'jet', label: k('m.jet'), value: fmt(jetRange(top, HOLES[0]) * 100, 0), unit: 'cm' },
      ]}
      charts={[
        lineChart({ id: 'p', title: k('chart.p'), caption: k('chart.pCaption'), data: table, x: 'h', xLabel: k('axis.depth'), yLabel: k('axis.pressure'), series: LIQUIDS.map((l) => ({ key: l, name: k(`opts.liquid.${l}`) })), dot: { x: h * 100, y: p / 1000 }, filename: 'edulab-liquid-pressure' }),
      ]}
      formulas={[
        {
          id: 'p',
          title: k('f.title'),
          expression: (
            <>
              <V>p</V> = <V>ρ</V> · <V>g</V> · <V>h</V>
            </>
          ),
          substituted: (
            <>
              {rho} · {fmt(G6, 1)} · {fmt(h, 2)} = <b>{fmt(p, 0)} Pa</b>
            </>
          ),
          variables: [
            { symbol: <V>ρ</V>, name: k('f.rho'), unit: 'kg/m³', value: String(rho) },
            { symbol: <V>g</V>, name: k('f.g'), unit: 'N/kg', value: fmt(G6, 1) },
            { symbol: <V>h</V>, name: k('f.h'), unit: 'm', value: fmt(h, 2) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={1.6} />
          <group position={[x0, 0, 0]}>
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[R, R, 1, 32, 1, true]} />
              <meshPhysicalMaterial color="#e8f2f8" transparent opacity={0.2} side={2} depthWrite={false} />
            </mesh>
            <mesh position={[0, top / 2, 0]}>
              <cylinderGeometry args={[R - 0.01, R - 0.01, top, 32]} />
              <meshStandardMaterial color={COLOR[liquid]} transparent opacity={0.7} />
            </mesh>
            {/* The pressure gauge's probe. */}
            <mesh position={[0, top - h, 0]}>
              <sphereGeometry args={[0.05, 16, 12]} />
              <meshStandardMaterial color="#e5534b" />
            </mesh>
            {HOLES.map((y) => {
              const range = jetRange(top, y)
              if (range === 0) return null
              const points = Array.from({ length: 21 }, (_, i) => {
                const s = i / 20
                return [R + range * s, y * (1 - s * s), 0] as [number, number, number]
              })
              return <Line key={y} points={points} color={COLOR[liquid]} lineWidth={3} />
            })}
          </group>
          <Label3D lines={[label]} position={[0.3, 1.25, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0.2, 1.1, 2.9], target: [0, 0.55, 0] }}
      label={label}
      hint={k('hint')}
      onReset={() => {
        setDepth(50)
        setLevel(80)
      }}
      values={{ p50: fmt(hydrostatic(1000, 0.5), 0) }}
    />
  )
}
