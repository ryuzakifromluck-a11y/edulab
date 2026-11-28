import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { ramp } from '../../../engines/grade6/machines'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { RampScene } from '../shared/Ramp'

const ID = 'inclined-plane'
const SCREEN_TIME = 4

export default function InclinedPlaneExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [mass, setMassState] = useState(20)
  const [height, setHeightState] = useState(1)
  const [length, setLengthState] = useState(3)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = (set: (v: number) => void) => (v: number) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const r = ramp(mass, height, length)
  const table = Array.from({ length: 17 }, (_, i) => {
    const l = 1 + i * 0.25
    return { l, f: ramp(mass, height, l).effort, w: ramp(mass, height, l).weight }
  })
  const label = `F = ${fmt(r.effort, 1)} N`

  return (
    <G6Lab
      id={ID}
      equipment={['inclined-plane', 'dynamometer']}
      params={[slider('length', length, fresh(setLengthState), 1, 5, 0.25, 'm'), slider('height', height, fresh(setHeightState), 0.2, 1, 0.1, 'm'), slider('mass', mass, fresh(setMassState), 5, 100, 5, 'kg')]}
      measurements={[
        { id: 'weight', label: k('m.weight'), value: fmt(r.weight, 0), unit: 'N' },
        { id: 'effort', label: k('m.effort'), value: fmt(r.effort, 1), unit: 'N', tone: 'accent' },
        { id: 'gain', label: k('m.gain'), value: fmt(r.gain, 1), unit: '×' },
        { id: 'angle', label: k('m.angle'), value: fmt(r.angle, 0), unit: '°' },
        { id: 'work', label: k('m.work'), value: fmt(r.effort * length * u, 0), unit: 'J' },
      ]}
      charts={[lineChart({ id: 'force', title: k('chart.force'), caption: k('chart.forceCaption'), data: table, x: 'l', xLabel: k('p.length'), yLabel: k('axis.force'), series: [{ key: 'f', name: k('m.effort') }, { key: 'w', name: k('m.weight') }], dot: { x: length, y: r.effort }, filename: 'edulab-inclined-plane' })]}
      formulas={[
        {
          id: 'ramp',
          title: k('f.title'),
          expression: (
            <>
              <V>F</V> = <V>P</V> · <Frac n={<V>h</V>} d={<V>l</V>} />
            </>
          ),
          substituted: (
            <>
              {fmt(r.weight, 0)} · {fmt(height, 1)} / {fmt(length, 2)} = <b>{fmt(r.effort, 1)} N</b>
            </>
          ),
          variables: [
            { symbol: <V>P</V>, name: k('f.P'), unit: 'N', value: fmt(r.weight, 0) },
            { symbol: <V>h</V>, name: k('f.h'), unit: 'm', value: fmt(height, 1) },
            { symbol: <V>l</V>, name: k('f.l'), unit: 'm', value: fmt(length, 2) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          <RampScene height={height} length={length} progress={u} color="#8a5a34" note={label} />
        </>
      }
      camera={{ position: [0, 1.2, 3.6], target: [0, 0.7, 0] }}
      label={label}
      hint={clock.done ? k('done', { j: fmt(r.useful, 0) }) : k('hintStart')}
      hintTone={clock.done ? 'ok' : 'info'}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ w: fmt(r.weight, 0), f: fmt(r.effort, 0), l: fmt(length, 2), h: fmt(height, 1) }}
    />
  )
}
