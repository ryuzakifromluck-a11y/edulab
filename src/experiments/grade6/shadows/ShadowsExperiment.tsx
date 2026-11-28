import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { shadow } from '../../../engines/grade6/light'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Block } from '../shared/shapes'

const ID = 'shadows'
const COUNTS = ['one', 'two'] as const
type Count = (typeof COUNTS)[number]
/** Width of the ball and distance to the screen, cm. */
const SIZE = 4
const SCREEN = 60
const CM = 0.04
const Y = 0.8

export default function ShadowsExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [lamps, setLamps] = useState<Count>('two')
  const [object, setObject] = useState(20)
  const [gap, setGap] = useState(4)
  const n = lamps === 'two' ? 2 : 1

  const r = shadow(SIZE, object, SCREEN, n, gap)
  // Seen from above: lamps on the left, screen on the right; widths drawn across (z).
  const x0 = -1.2
  const xo = x0 + object * CM
  const xs = x0 + SCREEN * CM
  const lampZ = n === 2 ? [-gap / 2, gap / 2] : [0]
  const scale = Math.min(CM, 1.5 / Math.max(r.outer, 1))
  const table = Array.from({ length: 21 }, (_, i) => {
    const d = 10 + i * 2
    const s = shadow(SIZE, d, SCREEN, n, gap)
    return { d, umbra: s.umbra, outer: s.outer }
  })
  const label = `${fmt(r.umbra, 1)} cm / ${fmt(r.outer, 1)} cm`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('lamps', lamps, setLamps, COUNTS), slider('object', object, setObject, 10, 50, 2, 'cm'), slider('gap', gap, setGap, 1, 12, 1, 'cm')]}
      measurements={[
        { id: 'umbra', label: k('m.umbra'), value: fmt(r.umbra, 1), unit: 'cm', tone: 'accent' },
        { id: 'penumbra', label: k('m.penumbra'), value: fmt(r.penumbra, 1), unit: 'cm' },
        { id: 'outer', label: k('m.outer'), value: fmt(r.outer, 1), unit: 'cm' },
        { id: 'kind', label: k('m.kind'), value: k(n === 1 ? 'sharp' : r.umbra > 0 ? 'both' : 'onlyPenumbra') },
      ]}
      charts={[lineChart({ id: 'size', title: k('chart.size'), caption: k('chart.sizeCaption'), data: table, x: 'd', xLabel: k('p.object'), yLabel: k('axis.size'), series: [{ key: 'umbra', name: k('m.umbra') }, { key: 'outer', name: k('m.outer') }], dot: { x: object, y: r.umbra }, filename: 'edulab-shadows' })]}
      formulas={[
        {
          id: 'size',
          title: k('f.title'),
          expression: (
            <>
              <V>H</V> = <V>h</V> · <Frac n={<V>D</V>} d={<V>d</V>} />
            </>
          ),
          substituted: (
            <>
              {SIZE} · {SCREEN} / {object} = <b>{fmt(r.width, 1)} cm</b>
            </>
          ),
          variables: [
            { symbol: <V>h</V>, name: k('f.h'), unit: 'cm', value: String(SIZE) },
            { symbol: <V>D</V>, name: k('f.D'), unit: 'cm', value: String(SCREEN) },
            { symbol: <V>d</V>, name: k('f.d'), unit: 'cm', value: String(object) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={2} />
          {lampZ.map((z) => (
            <group key={z}>
              <Ball at={[x0, Y, z * scale]} r={0.06} color="#ffd36b" glow={1} />
              {[-1, 1].map((side) => {
                // A ray grazing one edge of the ball, continued to the screen.
                const end = z + ((side * SIZE) / 2 - z) * (SCREEN / object)
                return <Line key={side} points={[[x0, Y, z * scale], [xs, Y, end * scale]]} color="#ffb347" lineWidth={1.5} />
              })}
            </group>
          ))}
          <Ball at={[xo, Y, 0]} r={(SIZE / 2) * scale} color="#3f86c9" />
          <Block at={[xs + 0.03, Y, 0]} size={[0.02, 0.4, 1.8]} color="#f5f6f8" />
          {r.outer > r.umbra && <Block at={[xs + 0.015, Y, 0]} size={[0.012, 0.42, r.outer * scale]} color="#8a93a6" />}
          {r.umbra > 0 && <Block at={[xs + 0.002, Y, 0]} size={[0.012, 0.44, r.umbra * scale]} color="#1c212b" />}
          <Label3D lines={[label]} position={[0.2, 1.5, 0]} height={0.14} />
        </>
      }
      camera={{ position: [-1, 3.1, 2.1], target: [0.2, 0.6, 0] }}
      label={label}
      hint={k(n === 1 ? 'hintOne' : r.umbra > 0 ? 'hintTwo' : 'hintNoUmbra')}
      onReset={() => {
        setObject(20)
        setGap(4)
      }}
      values={{ near: fmt(shadow(SIZE, 10, SCREEN, 1, 4).width, 0), far: fmt(shadow(SIZE, 40, SCREEN, 1, 4).width, 0) }}
    />
  )
}
