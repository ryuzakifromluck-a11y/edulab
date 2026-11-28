import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { ramp, RAMP_MU, RAMP_SURFACES, type RampSurface } from '../../../engines/grade6/machines'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { RampScene } from '../shared/Ramp'

const ID = 'machine-efficiency'
const SCREEN_TIME = 4
const COLOR: Record<RampSurface, string> = { smooth: '#b9c6d6', wood: '#8a5a34', rough: '#5c4a3a' }

export default function EfficiencyExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [surface, setSurfaceState] = useState<RampSurface>('wood')
  const [mass, setMassState] = useState(1)
  const [height, setHeightState] = useState(0.4)
  const [length, setLengthState] = useState(1)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const r = ramp(mass, height, length, RAMP_MU[surface])
  const table = Array.from({ length: 15 }, (_, i) => {
    const h = 0.1 + i * 0.05
    return { h: Math.round(h * 100) / 100, smooth: ramp(mass, h, length, RAMP_MU.smooth).efficiency, wood: ramp(mass, h, length, RAMP_MU.wood).efficiency, rough: ramp(mass, h, length, RAMP_MU.rough).efficiency }
  })
  const label = `η = ${fmt(r.efficiency, 0)} %`

  return (
    <G6Lab
      id={ID}
      equipment={['inclined-plane', 'dynamometer']}
      params={[pick('surface', surface, fresh(setSurfaceState), RAMP_SURFACES), slider('height', height, fresh(setHeightState), 0.1, 0.8, 0.05, 'm'), slider('length', length, fresh(setLengthState), 1, 2, 0.1, 'm'), slider('mass', mass, fresh(setMassState), 0.5, 5, 0.5, 'kg')]}
      measurements={[
        { id: 'effort', label: k('m.effort'), value: fmt(r.effort, 1), unit: 'N' },
        { id: 'useful', label: k('m.useful'), value: fmt(r.useful, 2), unit: 'J' },
        { id: 'total', label: k('m.total'), value: fmt(r.total, 2), unit: 'J' },
        { id: 'lost', label: k('m.lost'), value: fmt(r.total - r.useful, 2), unit: 'J' },
        { id: 'eta', label: k('m.eta'), value: fmt(r.efficiency, 0), unit: '%', tone: 'accent' },
      ]}
      charts={[lineChart({ id: 'eta', title: k('chart.eta'), caption: k('chart.etaCaption'), data: table, x: 'h', xLabel: k('p.height'), yLabel: k('axis.eta'), series: RAMP_SURFACES.map((s) => ({ key: s, name: k(`opts.surface.${s}`) })), dot: { x: height, y: r.efficiency }, filename: 'edulab-efficiency' })]}
      formulas={[
        {
          id: 'eta',
          title: k('f.title'),
          expression: (
            <>
              <V>η</V> = <Frac n={<><V>P</V> · <V>h</V></>} d={<><V>F</V> · <V>l</V></>} /> · 100 %
            </>
          ),
          substituted: (
            <>
              {fmt(r.useful, 2)} / {fmt(r.total, 2)} · 100 % = <b>{fmt(r.efficiency, 0)} %</b>
            </>
          ),
          variables: [
            { symbol: <V>P</V>, name: k('f.P'), unit: 'N', value: fmt(r.weight, 1) },
            { symbol: <V>F</V>, name: k('f.F'), unit: 'N', value: fmt(r.effort, 1) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          <RampScene height={height} length={length} progress={u} color={COLOR[surface]} note={label} />
        </>
      }
      camera={{ position: [0, 1.2, 3.6], target: [0, 0.7, 0] }}
      label={label}
      hint={clock.done ? k('done', { eta: fmt(r.efficiency, 0) }) : k('hintStart')}
      hintTone={clock.done ? 'ok' : 'info'}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ useful: fmt(r.useful, 1), total: fmt(r.total, 1), eta: fmt(r.efficiency, 0) }}
    />
  )
}
