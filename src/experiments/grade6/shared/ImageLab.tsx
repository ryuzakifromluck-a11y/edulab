/** Shared page for images in spherical mirrors and thin lenses: same formula, different sides. */
import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { dioptres, image } from '../../../engines/grade6/light'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from './LabKit'
import { Bar, Block } from './shapes'

type P = [number, number, number]
const Y = 0.85

export function ImageLab({ id, kinds, mirror }: { id: string; kinds: readonly [string, string]; mirror: boolean }) {
  const k = useExpText(id)
  const lineChart = useLineChart()
  const [type, setType] = useState<string>(kinds[0])
  const [distance, setDistance] = useState(60)
  const [focal, setFocal] = useState(20)

  const F = type === kinds[0] ? focal : -focal
  const r = image(distance, F)
  const finite = Number.isFinite(r.f)
  // A mirror sends light back to the object's side; a lens lets it through.
  const side = mirror ? -1 : 1
  const imageAt = side * r.f
  // Fit object, image and foci across about 3.4 units.
  const reach = Math.max(distance, finite ? Math.min(Math.abs(r.f), 150) : 0, focal * 2, 40)
  const cm = 1.6 / reach
  const H = 0.3
  const hImage = finite ? Math.max(-0.8, Math.min(0.8, H * r.m)) : 0
  const ox = -distance * cm
  const top: P = [ox, Y + H, 0]
  const tip: P = [imageAt * cm, Y + hImage, 0]
  const clampX = (x: number) => Math.max(-1.9, Math.min(1.9, x))
  /** The outgoing ray from `hit` towards (or away from) the image point, 1.8 units long. */
  const out = (hit: P): P => {
    const forward = side // +x for a lens, −x for a mirror
    const slope = finite ? (tip[1] - hit[1]) / (tip[0] - hit[0]) : -H / (distance * cm)
    const x = clampX(hit[0] + forward * 1.8)
    return [x, hit[1] + slope * (x - hit[0]), 0]
  }
  const parallelHit: P = [0, Y + H, 0]
  const centreHit: P = [0, Y, 0]
  const fits = finite && Math.abs(tip[0]) <= 2.2

  const table = Array.from({ length: 19 }, (_, i) => {
    const d = 10 + i * 5
    const q = image(d, F)
    return { d, size: Number.isFinite(q.m) ? Math.min(6, Math.abs(q.m)) : 6 }
  })
  const label = k(`kinds.${r.kind}`)

  return (
    <G6Lab
      id={id}
      equipment={mirror ? ['plane-mirror'] : ['convex-lens']}
      params={[pick('type', type, setType, kinds), slider('distance', distance, setDistance, 10, 100, 5, 'cm'), slider('focal', focal, setFocal, 10, 40, 5, 'cm')]}
      measurements={[
        { id: 'kind', label: k('m.kind'), value: label, tone: 'accent' },
        { id: 'f', label: k('m.f'), value: finite ? fmt(Math.abs(r.f), 1) : '∞', unit: 'cm' },
        { id: 'm', label: k('m.m'), value: finite ? fmt(Math.abs(r.m), 2) : '∞', unit: '×' },
        { id: 'way', label: k('m.way'), value: finite ? k(r.m < 0 ? 'inverted' : 'upright') : '—' },
        { id: 'power', label: k('m.power'), value: fmt(dioptres(F), 1), unit: mirror ? '1/m' : 'D' },
      ]}
      charts={[lineChart({ id: 'size', title: k('chart.size'), caption: k('chart.sizeCaption'), data: table, x: 'd', xLabel: k('p.distance'), yLabel: k('axis.size'), series: [{ key: 'size', name: k('m.m') }], dot: finite ? { x: distance, y: Math.min(6, Math.abs(r.m)) } : undefined, filename: `edulab-${id}` })]}
      formulas={[
        {
          id: 'thin',
          title: k('f.title'),
          expression: (
            <>
              <Frac n="1" d={<V>d</V>} /> + <Frac n="1" d={<V>f</V>} /> = <Frac n="1" d={<V>F</V>} />
            </>
          ),
          substituted: (
            <>
              1/{distance} + 1/{finite ? fmt(r.f, 1) : '∞'} = <b>1/{F}</b>
            </>
          ),
          variables: [
            { symbol: <V>d</V>, name: k('f.d'), unit: 'cm', value: String(distance) },
            { symbol: <V>f</V>, name: k('f.f'), unit: 'cm', value: finite ? fmt(r.f, 1) : '∞' },
            { symbol: <V>F</V>, name: k('f.F'), unit: 'cm', value: String(F) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={4.2} depth={1.2} />
          <Line points={[[-2, Y, 0], [2, Y, 0]]} color="#8a93a6" lineWidth={1} />
          {mirror ? <Block at={[0.03, Y, 0]} size={[0.04, 1.2, 0.4]} color="#b8c2d1" metal /> : <Block at={[0, Y, 0]} size={[type === kinds[0] ? 0.1 : 0.04, 1.2, 0.4]} color="#9fd4f0" opacity={0.5} />}
          {/* Focus points. */}
          {(mirror ? [F > 0 ? -1 : 1] : [-1, 1]).map((s) => (
            <group key={s}>
              <Block at={[s * focal * cm, Y, 0]} size={[0.025, 0.07, 0.025]} color="#27a06b" />
              <Label3D lines={['F']} position={[s * focal * cm, Y - 0.14, 0]} height={0.09} />
            </group>
          ))}
          <Bar from={[ox, Y, 0]} to={top} r={0.025} color="#3f86c9" />
          <Line points={[top, parallelHit]} color="#ff9f43" lineWidth={2} />
          <Line points={[parallelHit, out(parallelHit)]} color="#ff9f43" lineWidth={2} />
          <Line points={[top, centreHit]} color="#e5534b" lineWidth={2} />
          <Line points={[centreHit, out(centreHit)]} color="#e5534b" lineWidth={2} />
          {finite && r.f < 0 && fits && (
            <>
              {/* A virtual image is where the rays seem to come from. */}
              <Line points={[parallelHit, tip]} color="#ff9f43" lineWidth={1} dashed dashSize={0.05} gapSize={0.04} />
              <Line points={[centreHit, tip]} color="#e5534b" lineWidth={1} dashed dashSize={0.05} gapSize={0.04} />
            </>
          )}
          {fits && <Bar from={[tip[0], Y, 0]} to={tip} r={0.025} color={r.f > 0 ? '#e5534b' : '#c58bd9'} />}
          <Label3D lines={[label]} position={[0, 1.85, 0]} height={0.13} />
        </>
      }
      camera={{ position: [0, 1.1, 3.9], target: [0, 0.9, 0] }}
      label={label}
      hint={k(F < 0 ? 'hintDiverge' : r.kind === 'none' ? 'hintFocus' : r.f > 0 ? 'hintReal' : 'hintVirtual')}
      onReset={() => {
        setDistance(60)
        setFocal(20)
      }}
    />
  )
}
