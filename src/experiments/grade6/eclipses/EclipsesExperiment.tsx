import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { eclipseKind, lunarCover, SHADOW_RADIUS, solarCover } from '../../../engines/grade6/light'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, hide, pick, slider, useExpText, useLineChart } from '../shared/LabKit'

const ID = 'eclipses'
const BODIES = ['solar', 'lunar'] as const
type Body = (typeof BODIES)[number]

function Disc({ x, r, z, color }: { x: number; r: number; z: number; color: string }) {
  return (
    <mesh position={[x, 1, z]}>
      <circleGeometry args={[r, 48]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

export default function EclipsesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [body, setBody] = useState<Body>('solar')
  const [offset, setOffset] = useState(0.8)
  const [moon, setMoon] = useState(1.02)
  const solar = body === 'solar'

  // Positions are in radii of the covered disc's neighbour: the Sun's (solar) or the Moon's (lunar).
  const x = solar ? offset : offset * 2
  const cover = solar ? solarCover(x, moon) : lunarCover(x)
  const kind = solar ? eclipseKind(cover, moon, x) : cover > 99.9 ? 'total' : cover > 0 ? 'partial' : 'none'
  const unit = 0.5
  const table = Array.from({ length: 41 }, (_, i) => {
    const o = -2.5 + i * 0.125
    return { o: Math.round(o * 1000) / 1000, cover: solar ? solarCover(o, moon) : lunarCover(o * 2) }
  })
  const label = k(`kinds.${kind}`)

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('body', body, setBody, BODIES), slider('offset', offset, setOffset, -2.5, 2.5, 0.1, ''), hide(!solar, slider('moon', moon, setMoon, 0.92, 1.08, 0.01, '×'))]}
      measurements={[
        { id: 'kind', label: k('m.kind'), value: label, tone: 'accent' },
        { id: 'cover', label: k(solar ? 'm.sun' : 'm.moon'), value: fmt(cover, 0), unit: '%' },
        { id: 'order', label: k('m.order'), value: k(`order.${body}`) },
      ]}
      charts={[lineChart({ id: 'cover', title: k('chart.cover'), caption: k('chart.coverCaption'), data: table, x: 'o', xLabel: k('p.offset'), yLabel: k('axis.cover'), series: [{ key: 'cover', name: k(`opts.body.${body}`) }], dot: { x: offset, y: cover }, filename: 'edulab-eclipse' })]}
      formulas={[
        {
          id: 'saros',
          title: k('f.title'),
          expression: (
            <>
              <V>T</V> ≈ 6585
            </>
          ),
          substituted: (
            <>
              6585 / 365.26 = <b>{fmt(6585 / 365.26, 2)}</b>
            </>
          ),
          variables: [{ symbol: <V>T</V>, name: k('f.T'), unit: k('f.days'), value: '6585' }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.2} />
          {/* The view from the Earth. */}
          <mesh position={[0, 1, -0.1]}>
            <planeGeometry args={[3.4, 1.9]} />
            <meshBasicMaterial color={solar && kind === 'total' ? '#0b1020' : solar ? '#5b8fd0' : '#0b1020'} />
          </mesh>
          {solar ? (
            <>
              {kind === 'total' && <Disc x={0} r={unit * 1.35} z={-0.05} color="#8fa3c8" />}
              <Disc x={0} r={unit} z={0} color="#ffd36b" />
              <Disc x={x * unit} r={unit * moon} z={0.02} color="#141824" />
            </>
          ) : (
            <>
              <Disc x={0} r={SHADOW_RADIUS * 0.28} z={-0.02} color="#2a1c22" />
              <Disc x={x * 0.28} r={0.28} z={0} color="#d9dde4" />
              {/* The part of the Moon inside the shadow glows dull red. */}
              {kind === 'total' && <Disc x={x * 0.28} r={0.28} z={0.01} color="#a4462f" />}
              {kind === 'partial' && <Disc x={x * 0.28} r={0.28 * Math.sqrt(cover / 100)} z={0.01} color="#a4462f" />}
            </>
          )}
          <Label3D lines={[label]} position={[0, 1.75, 0.2]} height={0.13} />
        </>
      }
      camera={{ position: [0, 1.05, 3.1], target: [0, 1, 0] }}
      label={label}
      hint={k(`hint.${body}`)}
      onReset={() => {
        setOffset(0)
        setMoon(1.02)
      }}
      values={{ half: fmt(solarCover(1, 1), 0) }}
    />
  )
}
