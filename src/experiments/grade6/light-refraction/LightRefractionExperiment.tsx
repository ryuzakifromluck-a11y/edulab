import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { rad } from '../../../engines/grade6/common'
import { INDEX, lightSpeed, MEDIA, refract, type Medium } from '../../../engines/grade6/light'
import { fmt, fmtInt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'

const ID = 'light-refraction'
const WAYS = ['into', 'out'] as const
type Way = (typeof WAYS)[number]
const COLOR: Record<Medium, string> = { water: '#3f86c9', glass: '#8fd0c4', diamond: '#cfd8ff' }
const Y = 0.9
const R = 0.8

export default function LightRefractionExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [medium, setMedium] = useState<Medium>('water')
  const [way, setWay] = useState<Way>('into')
  const [angle, setAngle] = useState(40)

  const into = way === 'into'
  const g = refract(angle, medium, into)
  const a = rad(angle)
  // Air is above the boundary, the other substance below it.
  const from: [number, number, number] = [-R * Math.sin(a), Y + (into ? 1 : -1) * R * Math.cos(a), 0]
  const mirrored: [number, number, number] = [R * Math.sin(a), from[1], 0]
  const to: [number, number, number] | null = g === null ? null : [R * Math.sin(rad(g)), Y + (into ? -1 : 1) * R * Math.cos(rad(g)), 0]
  const table = Array.from({ length: 17 }, (_, i) => {
    const x = i * 5
    return { a: x, same: x, ...Object.fromEntries(MEDIA.map((m) => [m, refract(x, m, into) ?? 90])) } as Record<string, number>
  })
  const label = g === null ? k('total') : `α = ${angle}°, γ = ${fmt(g, 0)}°`

  return (
    <G6Lab
      id={ID}
      equipment={['glass-prism', 'beaker']}
      params={[slider('angle', angle, setAngle, 0, 80, 1, '°'), pick('medium', medium, setMedium, MEDIA), pick('way', way, setWay, WAYS)]}
      measurements={[
        { id: 'a', label: k('m.incidence'), value: String(angle), unit: '°' },
        { id: 'g', label: k('m.refraction'), value: g === null ? '—' : fmt(g, 1), unit: '°', tone: 'accent' },
        { id: 'turn', label: k('m.turn'), value: g === null ? '—' : fmt(Math.abs(g - angle), 1), unit: '°' },
        { id: 'speed', label: k('m.speed'), value: fmtInt(lightSpeed(medium)), unit: 'km/s' },
      ]}
      charts={[lineChart({ id: 'angles', title: k('chart.angles'), caption: k(into ? 'chart.intoCaption' : 'chart.outCaption'), data: table, x: 'a', xLabel: k('p.angle'), yLabel: k('axis.refraction'), series: MEDIA.map((m) => ({ key: m, name: k(`opts.medium.${m}`) })), dot: g === null ? undefined : { x: angle, y: g }, filename: 'edulab-refraction' })]}
      formulas={[
        {
          id: 'snell',
          title: k('f.title'),
          expression: (
            <>
              <Frac n={<>sin <V>α</V></>} d={<>sin <V>γ</V></>} /> = <V>n</V>
            </>
          ),
          substituted: (
            <>
              n = <b>{INDEX[medium]}</b>
            </>
          ),
          variables: [{ symbol: <V>n</V>, name: k('f.n'), unit: '', value: String(INDEX[medium]) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.2} />
          <Block at={[0, Y - 0.43, -0.06]} size={[2.2, 0.85, 0.1]} color={COLOR[medium]} opacity={0.45} />
          <Line points={[[0, Y - 0.85, 0], [0, Y + 0.85, 0]]} color="#8a93a6" lineWidth={1} dashed dashSize={0.06} gapSize={0.04} />
          <Line points={[from, [0, Y, 0]]} color="#e5534b" lineWidth={4} />
          {/* Part of the light is always reflected; all of it past the critical angle. */}
          <Line points={[[0, Y, 0], mirrored]} color="#e5534b" lineWidth={g === null ? 4 : 1.5} />
          {to && <Line points={[[0, Y, 0], to]} color="#ff9f43" lineWidth={3} />}
          <Label3D lines={[label]} position={[0, 1.95, 0]} height={0.13} />
        </>
      }
      camera={{ position: [0, 1.1, 3.1], target: [0, 0.95, 0] }}
      label={label}
      hint={k(g === null ? 'hintTotal' : angle === 0 ? 'hintZero' : `hint.${way}`)}
      onReset={() => setAngle(40)}
      values={{ water: fmt(refract(45, 'water', true)!, 0), glass: fmt(refract(45, 'glass', true)!, 0) }}
    />
  )
}
