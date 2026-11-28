import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { pinholeImage } from '../../../engines/grade6/light'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Bar, Block } from '../shared/shapes'

const ID = 'light-straight-line'
/** Scene units per centimetre. */
const CM = 0.02
const AXIS = 0.75

export default function StraightLineExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [height, setHeight] = useState(20)
  const [distance, setDistance] = useState(60)
  const [length, setLength] = useState(20)

  const img = pinholeImage(height, distance, length)
  const hole = 0.1
  const ox = hole - distance * CM
  const sx = hole + length * CM
  const half = (height * CM) / 2
  const halfImg = (img * CM) / 2
  const table = Array.from({ length: 17 }, (_, i) => ({ d: 20 + i * 5, h: pinholeImage(height, 20 + i * 5, length) }))
  const label = `h' = ${fmt(img, 1)} cm`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[slider('distance', distance, setDistance, 20, 100, 5, 'cm'), slider('length', length, setLength, 5, 40, 5, 'cm'), slider('height', height, setHeight, 5, 30, 1, 'cm')]}
      measurements={[
        { id: 'img', label: k('m.image'), value: fmt(img, 1), unit: 'cm', tone: 'accent' },
        { id: 'way', label: k('m.way'), value: k('inverted') },
        { id: 'ratio', label: k('m.ratio'), value: fmt(img / height, 2), unit: '×' },
        { id: 'd', label: k('p.distance'), value: String(distance), unit: 'cm' },
      ]}
      charts={[lineChart({ id: 'img', title: k('chart.image'), caption: k('chart.imageCaption'), data: table, x: 'd', xLabel: k('p.distance'), yLabel: k('axis.image'), series: [{ key: 'h', name: k('m.image') }], dot: { x: distance, y: img }, filename: 'edulab-pinhole' })]}
      formulas={[
        {
          id: 'similar',
          title: k('f.title'),
          expression: (
            <>
              <Frac n={<><V>h</V>′</>} d={<V>h</V>} /> = <Frac n={<V>L</V>} d={<V>d</V>} />
            </>
          ),
          substituted: (
            <>
              {height} · {length} / {distance} = <b>{fmt(img, 1)} cm</b>
            </>
          ),
          variables: [
            { symbol: <V>h</V>, name: k('f.h'), unit: 'cm', value: String(height) },
            { symbol: <V>L</V>, name: k('f.L'), unit: 'cm', value: String(length) },
            { symbol: <V>d</V>, name: k('f.d'), unit: 'cm', value: String(distance) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.6} depth={1.2} />
          {/* The object: a candle-like arrow. */}
          <Bar from={[ox, AXIS - half, 0]} to={[ox, AXIS + half, 0]} r={0.02} color="#e5534b" />
          <Ball at={[ox, AXIS + half, 0]} r={0.05} color="#ffb347" glow={1} />
          {/* The box: front wall with a hole, and the screen at the back. */}
          <Block at={[hole, AXIS + 0.22, 0]} size={[0.02, 0.4, 0.4]} color="#3a4256" />
          <Block at={[hole, AXIS - 0.22, 0]} size={[0.02, 0.4, 0.4]} color="#3a4256" />
          <Block at={[sx, AXIS, 0]} size={[0.02, 0.85, 0.4]} color="#f5f6f8" opacity={0.75} />
          <Line points={[[ox, AXIS + half, 0], [sx, AXIS - halfImg, 0]]} color="#ffb347" lineWidth={2} />
          <Line points={[[ox, AXIS - half, 0], [sx, AXIS + halfImg, 0]]} color="#e5534b" lineWidth={2} />
          <Bar from={[sx - 0.02, AXIS + halfImg, 0]} to={[sx - 0.02, AXIS - halfImg, 0]} r={0.016} color="#e5534b" />
          <Ball at={[sx - 0.02, AXIS - halfImg, 0]} r={0.035} color="#ffb347" />
          <Label3D lines={[label]} position={[0.6, 1.5, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1, 3.6], target: [-0.2, 0.75, 0] }}
      label={label}
      hint={k('hint')}
      onReset={() => {
        setHeight(20)
        setDistance(60)
        setLength(20)
      }}
      values={{ img: fmt(pinholeImage(20, 60, 20), 1) }}
    />
  )
}
