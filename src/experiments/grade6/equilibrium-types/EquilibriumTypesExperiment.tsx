import { Line } from '@react-three/drei'
import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { equilibriumKind, SUPPORTS, tipAngle, topples, type Support } from '../../../engines/grade6/machines'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, hide, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Block } from '../shared/shapes'

const ID = 'equilibrium-types'
const VIEWS = ['box', 'ball'] as const
type View = (typeof VIEWS)[number]
const CM = 0.045

/** A ball pushed aside on a bowl, a dome or a flat table. */
function BallScene({ support, push }: { support: Support; push: number }) {
  const bend = support === 'bowl' ? 1 : support === 'dome' ? -1 : 0
  const y = (x: number) => 0.55 + bend * 0.35 * x * x
  const x = push / 10
  return (
    <>
      <Line points={Array.from({ length: 41 }, (_, i) => [-1.2 + i * 0.06, y(-1.2 + i * 0.06), 0] as [number, number, number])} color="#a06a3b" lineWidth={8} />
      <Ball at={[x, y(x) + 0.13, 0]} r={0.12} color="#e5534b" />
    </>
  )
}

/** A box on a board that is tilted; the red line is the vertical through its centre of mass. */
function BoxScene({ width, height, tilt }: { width: number; height: number; tilt: number }) {
  const w = width * CM
  const h = height * CM
  const fallen = topples(width, height, tilt)
  const a = (tilt * Math.PI) / 180
  return (
    <group position={[-0.7, 0.04, 0]} rotation-z={a}>
      <Block at={[0.8, 0, 0]} size={[1.8, 0.05, 0.7]} color="#8a5a34" />
      {/* Pivot at the lower (down-slope) edge of the box. */}
      <group position={[0.8 - w / 2, 0.025, 0]} rotation-z={fallen ? Math.PI / 2 - 0.001 : 0}>
        <Block at={[w / 2, h / 2, 0]} size={[w, h, 0.35]} color="#3f86c9" />
        <Ball at={[w / 2, h / 2, 0.19]} r={0.035} color="#e5534b" />
        {!fallen && (
          <group position={[w / 2, h / 2, 0.2]} rotation-z={-a}>
            <Line points={[[0, 0, 0], [0, -(h / 2 + 0.2), 0]]} color="#e5534b" lineWidth={3} />
          </group>
        )}
      </group>
    </group>
  )
}

export default function EquilibriumTypesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [view, setView] = useState<View>('box')
  const [width, setWidth] = useState(10)
  const [height, setHeight] = useState(20)
  const [tilt, setTilt] = useState(10)
  const [support, setSupport] = useState<Support>('bowl')
  const [push, setPush] = useState(5)

  const critical = tipAngle(width, height)
  const fallen = topples(width, height, tilt)
  const kind = equilibriumKind(support)
  const table = Array.from({ length: 26 }, (_, i) => ({ h: i + 5, angle: tipAngle(width, i + 5) }))
  const label = view === 'box' ? k(fallen ? 'state.fallen' : 'state.standing') : k(`kinds.${kind}`)

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[
        pick('view', view, setView, VIEWS),
        hide(view !== 'box', slider('tilt', tilt, setTilt, 0, 60, 1, '°')),
        hide(view !== 'box', slider('height', height, setHeight, 5, 30, 1, 'cm')),
        hide(view !== 'box', slider('width', width, setWidth, 5, 20, 1, 'cm')),
        hide(view !== 'ball', slider('push', push, setPush, -10, 10, 1, 'cm')),
        hide(view !== 'ball', pick('support', support, setSupport, SUPPORTS)),
      ]}
      measurements={
        view === 'box'
          ? [
              { id: 'state', label: k('m.state'), value: label, tone: fallen ? 'warn' : 'accent' },
              { id: 'critical', label: k('m.critical'), value: fmt(critical, 1), unit: '°' },
              { id: 'com', label: k('m.com'), value: fmt(height / 2, 1), unit: 'cm' },
              { id: 'tilt', label: k('p.tilt'), value: String(tilt), unit: '°' },
            ]
          : [
              { id: 'kind', label: k('m.kind'), value: label, tone: 'accent' },
              { id: 'then', label: k('m.then'), value: k(`after.${push === 0 ? 'still' : kind}`) },
            ]
      }
      charts={[lineChart({ id: 'critical', title: k('chart.critical'), caption: k('chart.criticalCaption'), data: table, x: 'h', xLabel: k('p.height'), yLabel: k('axis.angle'), series: [{ key: 'angle', name: k('m.critical') }], dot: { x: height, y: critical }, filename: 'edulab-tipping' })]}
      formulas={[
        {
          id: 'tip',
          title: k('f.title'),
          expression: (
            <>
              tan <V>α</V> = <V>a</V> / <V>h</V>
            </>
          ),
          substituted: (
            <>
              {width} / {height} → <b>α = {fmt(critical, 1)}°</b>
            </>
          ),
          variables: [
            { symbol: <V>a</V>, name: k('f.a'), unit: 'cm', value: String(width) },
            { symbol: <V>h</V>, name: k('f.h'), unit: 'cm', value: String(height) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          {view === 'box' ? <BoxScene width={width} height={height} tilt={tilt} /> : <BallScene support={support} push={push} />}
          <Label3D lines={[label]} position={[0, 2.1, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.2, 3.8], target: [0, 0.9, 0] }}
      label={label}
      hint={view === 'box' ? k(fallen ? 'hint.fallen' : 'hint.standing') : k(`hint.${kind}`)}
      onReset={() => {
        setTilt(10)
        setPush(5)
      }}
      values={{ low: fmt(tipAngle(10, 10), 0), tall: fmt(tipAngle(10, 30), 0) }}
    />
  )
}
