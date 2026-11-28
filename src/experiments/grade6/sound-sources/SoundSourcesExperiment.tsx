import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import type { Group } from 'three'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { rulerFrequency, soundRange } from '../../../engines/grade6/sound'
import { fmt, fmtInt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'
import { ToneButton } from '../shared/Tone'

const ID = 'sound-sources'
const CM = 0.05

/** The free end of the ruler swings; the picture is slowed so the eye can follow. */
function Ruler({ length, push, frequency }: { length: number; push: number; frequency: number }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * Math.min(40, frequency / 2)) * (push / 100) * 0.25
  })
  const L = length * CM
  return (
    <group ref={ref} position={[-0.4, 0.84, 0]}>
      <Block at={[L / 2, 0, 0]} size={[L, 0.03, 0.2]} color="#d9dde4" metal />
    </group>
  )
}

export default function SoundSourcesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [length, setLength] = useState(10)
  const [push, setPush] = useState(50)

  const f = rulerFrequency(length)
  const range = soundRange(f)
  const table = Array.from({ length: 26 }, (_, i) => ({ l: i + 5, f: rulerFrequency(i + 5), limit: 16 }))
  const label = `${fmt(f, f < 100 ? 1 : 0)} Hz`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[slider('length', length, setLength, 5, 30, 1, 'cm'), slider('push', push, setPush, 10, 100, 10, '%')]}
      actions={<ToneButton label={k(range === 'audible' ? 'listen' : 'silent')} frequency={f} volume={0.25 * (push / 100)} partials={[1, 0.4, 0.2]} disabled={range !== 'audible'} />}
      measurements={[
        { id: 'f', label: k('m.f'), value: fmt(f, f < 100 ? 1 : 0), unit: 'Hz', tone: 'accent' },
        { id: 'n', label: k('m.n'), value: fmtInt(f * 10) },
        { id: 'T', label: k('m.period'), value: fmt(1000 / f, 1), unit: 'ms' },
        { id: 'range', label: k('m.range'), value: k(`range.${range}`) },
      ]}
      charts={[lineChart({ id: 'f', title: k('chart.f'), caption: k('chart.fCaption'), data: table, x: 'l', xLabel: k('p.length'), yLabel: k('axis.f'), series: [{ key: 'f', name: k('m.f') }, { key: 'limit', name: k('chart.limit') }], dot: { x: length, y: f }, filename: 'edulab-ruler' })]}
      formulas={[
        {
          id: 'frequency',
          title: k('f.title'),
          expression: (
            <>
              <V>ν</V> = <V>N</V> / <V>t</V>
            </>
          ),
          substituted: (
            <>
              {fmtInt(f * 10)} / 10 s = <b>{fmt(f, 1)} Hz</b>
            </>
          ),
          variables: [{ symbol: <V>N</V>, name: k('f.n'), unit: '', value: fmtInt(f * 10) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          {/* The desk edge and the clamp holding the ruler. */}
          <Block at={[-0.95, 0.4, 0]} size={[1.1, 0.8, 0.6]} color="#8a5a34" />
          <Block at={[-0.55, 0.9, 0]} size={[0.3, 0.1, 0.3]} color="#3a4256" />
          <Ruler length={length} push={push} frequency={f} />
          <Label3D lines={[label]} position={[0.3, 1.5, 0]} height={0.16} />
        </>
      }
      camera={{ position: [0, 1.2, 3.3], target: [0, 0.75, 0] }}
      label={label}
      hint={k(`hint.${range}`)}
      onReset={() => {
        setLength(10)
        setPush(50)
      }}
      values={{ short: fmtInt(rulerFrequency(10)), long: fmt(rulerFrequency(30), 0) }}
    />
  )
}
