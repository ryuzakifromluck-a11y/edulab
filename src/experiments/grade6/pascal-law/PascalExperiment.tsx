import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, Sub, V } from '../../../components/lab/FormulaExplorer'
import { press, STROKE_1 } from '../../../engines/grade6/pressure'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'

const ID = 'pascal-law'
const VIEWS = ['ball', 'press'] as const
type View = (typeof VIEWS)[number]

/** A ball with small holes, squeezed by a syringe: the water leaves every hole with the same push. */
function Ball({ force, s1 }: { force: number; s1: number }) {
  const length = Math.min(0.75, 0.12 + (force / s1) * 0.02)
  return (
    <group position={[0, 0.9, 0]}>
      <mesh>
        <sphereGeometry args={[0.35, 32, 24]} />
        <meshStandardMaterial color="#3f86c9" transparent opacity={0.8} />
      </mesh>
      {force > 0 &&
        Array.from({ length: 9 }, (_, i) => {
          // Holes round the lower three quarters of the ball (the syringe sits on top).
          const a = -Math.PI * 1.25 + (i * Math.PI * 1.5) / 8
          return (
            <group key={i} rotation-z={a}>
              <mesh position={[0.35 + length / 2, 0, 0]} rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[0.012, 0.018, length, 8]} />
                <meshStandardMaterial color="#7cc0f0" />
              </mesh>
            </group>
          )
        })}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.55, 24]} />
        <meshStandardMaterial color="#eef5f9" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0.95 - Math.min(0.3, force / 700), 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.05, 24]} />
        <meshStandardMaterial color="#c0c6d2" />
      </mesh>
    </group>
  )
}

/** Two cylinders joined at the bottom, with pistons. */
function Press({ s1, s2, f1, f2 }: { s1: number; s2: number; f1: number; f2: number }) {
  const r1 = 0.04 + Math.sqrt(s1) * 0.035
  const r2 = 0.04 + Math.sqrt(s2) * 0.03
  const column = (x: number, r: number, load: number) => (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[r, r, 0.7, 32]} />
        <meshStandardMaterial color="#3f86c9" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[r * 1.02, r * 1.02, 0.05, 32]} />
        <meshStandardMaterial color="#333a46" />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <boxGeometry args={[r * 1.4, 0.06 + Math.min(0.5, load / 2000), r * 1.4]} />
        <meshStandardMaterial color="#d9822b" />
      </mesh>
    </group>
  )
  return (
    <>
      {column(-0.8, r1, f1)}
      {column(0.6, r2, f2)}
      <mesh position={[-0.1, 0.08, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.07, 0.07, 1.4, 16]} />
        <meshStandardMaterial color="#3f86c9" />
      </mesh>
    </>
  )
}

export default function PascalExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [view, setView] = useState<View>('press')
  const [f1, setF1] = useState(50)
  const [s1, setS1] = useState(5)
  const [s2, setS2] = useState(50)

  const r = press(f1, s1, s2)
  const table = Array.from({ length: 20 }, (_, i) => {
    const area = 10 * (i + 1)
    return { s2: area, f2: press(f1, s1, area).f2, h2: press(f1, s1, area).h2 }
  })
  const label = view === 'press' ? `F₁ = ${f1} N → F₂ = ${fmt(r.f2, 0)} N` : `p = ${fmt(r.p / 1000, 0)} kPa`

  return (
    <G6Lab
      id={ID}
      equipment={['measuring-cylinder']}
      params={[pick('view', view, setView, VIEWS), slider('f1', f1, setF1, 0, 200, 5, 'N'), slider('s1', s1, setS1, 2, 10, 1, 'cm²'), slider('s2', s2, setS2, 10, 200, 10, 'cm²')]}
      measurements={[
        { id: 'p', label: k('m.pressure'), value: fmt(r.p / 1000, 0), unit: 'kPa', tone: 'accent' },
        { id: 'f2', label: k('m.f2'), value: fmt(r.f2, 0), unit: 'N' },
        { id: 'gain', label: k('m.gain'), value: fmt(r.gain, 1), unit: '×' },
        { id: 'h1', label: k('m.h1'), value: String(STROKE_1), unit: 'cm' },
        { id: 'h2', label: k('m.h2'), value: fmt(r.h2, 2), unit: 'cm' },
      ]}
      charts={[
        lineChart({ id: 'force', title: k('chart.force'), caption: k('chart.forceCaption'), data: table, x: 's2', xLabel: k('p.s2'), yLabel: k('axis.force'), series: [{ key: 'f2', name: k('m.f2') }], dot: { x: s2, y: r.f2 }, filename: 'edulab-press-force' }),
        lineChart({ id: 'way', title: k('chart.way'), caption: k('chart.wayCaption'), data: table, x: 's2', xLabel: k('p.s2'), yLabel: k('axis.way'), series: [{ key: 'h2', name: k('m.h2') }], dot: { x: s2, y: r.h2 }, filename: 'edulab-press-way' }),
      ]}
      formulas={[
        {
          id: 'press',
          title: k('f.title'),
          expression: (
            <>
              <Frac n={<><V>F</V><Sub>2</Sub></>} d={<><V>F</V><Sub>1</Sub></>} /> = <Frac n={<><V>S</V><Sub>2</Sub></>} d={<><V>S</V><Sub>1</Sub></>} />
            </>
          ),
          substituted: (
            <>
              {f1} N · {s2} / {s1} = <b>{fmt(r.f2, 0)} N</b>
            </>
          ),
          variables: [
            { symbol: <><V>F</V><Sub>1</Sub></>, name: k('f.F1'), unit: 'N', value: String(f1) },
            { symbol: <><V>S</V><Sub>1</Sub></>, name: k('f.S1'), unit: 'cm²', value: String(s1) },
            { symbol: <><V>S</V><Sub>2</Sub></>, name: k('f.S2'), unit: 'cm²', value: String(s2) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={1.6} />
          {view === 'ball' ? <Ball force={f1} s1={s1} /> : <Press s1={s1} s2={s2} f1={f1} f2={r.f2} />}
          <Label3D lines={[label]} position={[0, 1.8, 0]} height={0.17} />
        </>
      }
      camera={{ position: [0, 1.3, 3.4], target: [0, 0.85, 0] }}
      label={label}
      hint={k(`hint.${view}`)}
      onReset={() => {
        setF1(50)
        setS1(5)
        setS2(50)
      }}
      values={{ f1, f2: fmt(r.f2, 0), gain: fmt(r.gain, 1) }}
    />
  )
}
