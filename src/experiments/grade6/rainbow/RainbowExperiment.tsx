import { Line } from '@react-three/drei'
import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { rad } from '../../../engines/grade6/common'
import { BOW, bowTop } from '../../../engines/grade6/light'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball } from '../shared/shapes'

const ID = 'rainbow'
const COLORS = ['#e5383b', '#ff8c1a', '#ffd60a', '#38b000', '#48cae4', '#1d4ed8', '#7b2cbf']

export default function RainbowExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [sun, setSun] = useState(15)

  const red = bowTop('red', sun)
  const violet = bowTop('violet', sun)
  /** One colour of the bow as seen looking away from the Sun. */
  const arc = (angle: number) => {
    const radius = angle * 0.035
    // The centre of the circle is as far below the horizon as the Sun is above it.
    const drop = sun * 0.035
    const points: [number, number, number][] = []
    for (let i = 0; i <= 90; i++) {
      const t = Math.PI * (i / 90)
      const y = radius * Math.sin(t) - drop
      if (y >= 0) points.push([radius * Math.cos(t), y, 0])
    }
    return points
  }
  const table = Array.from({ length: 11 }, (_, i) => ({ s: i * 5, red: bowTop('red', i * 5), violet: bowTop('violet', i * 5) }))
  const seen = red > 0
  const label = seen ? `${fmt(red, 1)}°` : k('none')

  return (
    <G6Lab
      id={ID}
      equipment={['glass-prism']}
      params={[slider('sun', sun, setSun, 0, 50, 1, '°')]}
      measurements={[
        { id: 'seen', label: k('m.seen'), value: k(seen ? 'yes' : 'no'), tone: 'accent' },
        { id: 'red', label: k('m.red'), value: fmt(red, 1), unit: '°' },
        { id: 'violet', label: k('m.violet'), value: fmt(violet, 1), unit: '°' },
        { id: 'order', label: k('m.order'), value: k('orderValue') },
      ]}
      charts={[lineChart({ id: 'height', title: k('chart.height'), caption: k('chart.heightCaption'), data: table, x: 's', xLabel: k('p.sun'), yLabel: k('axis.height'), series: [{ key: 'red', name: k('m.red'), color: '#e5383b' }, { key: 'violet', name: k('m.violet'), color: '#7b2cbf' }], dot: { x: sun, y: red }, filename: 'edulab-rainbow' })]}
      formulas={[
        {
          id: 'top',
          title: k('f.title'),
          expression: (
            <>
              <V>h</V> = 42° − <V>s</V>
            </>
          ),
          substituted: (
            <>
              {BOW.red}° − {sun}° = <b>{fmt(red, 1)}°</b>
            </>
          ),
          variables: [{ symbol: <V>s</V>, name: k('f.s'), unit: '°', value: String(sun) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.6} depth={1.6} color="#3f6b3a" />
          {COLORS.map((color, i) => {
            const points = arc(BOW.red - (i * (BOW.red - BOW.violet)) / 6 - i * 0.9)
            return points.length > 1 ? <Line key={color} points={points} color={color} lineWidth={5} /> : null
          })}
          {/* The Sun, behind the viewer, drawn in the corner. */}
          <Ball at={[-1.55, 0.25 + Math.sin(rad(sun)) * 1.4, 0.4]} r={0.12} color="#ffd36b" glow={1} />
          <Label3D lines={[label]} position={[0.9, 1.75, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 0.9, 3.8], target: [0, 0.75, 0] }}
      label={label}
      hint={k(seen ? 'hint' : 'hintHigh')}
      onReset={() => setSun(15)}
      values={{ low: fmt(bowTop('red', 5), 0), high: fmt(bowTop('red', 30), 0) }}
    />
  )
}
