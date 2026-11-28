import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { echoSpeed, echoTime, heardApart, PLACES, type Place } from '../../../engines/grade6/sound'
import { fmt, fmtInt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Ball, Block } from '../shared/shapes'

const ID = 'echo'

export default function EchoExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [place, setPlaceState] = useState<Place>('cliff')
  const [distance, setDistanceState] = useState(170)
  const [temp, setTempState] = useState(20)
  const v = echoSpeed(place, temp)
  const total = echoTime(distance, v)
  // The sound is shown at its real speed, but never in less than two seconds.
  const slow = total < 2 ? total / 2 : 1
  const clock = useRunClock(total, slow)
  const fresh = <T,>(set: (x: T) => void) => (x: T) => {
    set(x)
    clock.restart()
  }

  const u = total > 0 ? clock.time / total : 0
  const sea = place === 'sea'
  const way = u < 0.5 ? u * 2 : 2 - u * 2
  const pulse: [number, number, number] = sea ? [0, 1.35 - way * 1.2, 0] : [-1.3 + way * 2.6, 0.5, 0]
  const table = Array.from({ length: 21 }, (_, i) => ({ d: i * 50, t: echoTime(i * 50, v) }))
  const label = `${fmt(clock.time, 2)} s`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('place', place, fresh(setPlaceState), PLACES), slider('distance', distance, fresh(setDistanceState), 5, 1000, 5, 'm'), slider('temp', temp, fresh(setTempState), -20, 40, 5, '°C')]}
      measurements={[
        { id: 'v', label: k('m.v'), value: fmtInt(v), unit: 'm/s' },
        { id: 't', label: k('m.t'), value: fmt(total, 2), unit: 's', tone: 'accent' },
        { id: 'path', label: k('m.path'), value: fmtInt(2 * distance), unit: 'm' },
        { id: 'heard', label: k('m.heard'), value: k(heardApart(total) ? 'apart' : 'merged'), tone: 'accent' },
      ]}
      charts={[lineChart({ id: 'time', title: k('chart.time'), caption: k('chart.timeCaption'), data: table, x: 'd', xLabel: k('p.distance'), yLabel: k('axis.time'), series: [{ key: 't', name: k('m.t') }], dot: { x: distance, y: total }, filename: 'edulab-echo' })]}
      formulas={[
        {
          id: 'depth',
          title: k('f.title'),
          expression: (
            <>
              <V>s</V> = <Frac n={<><V>v</V> · <V>t</V></>} d="2" />
            </>
          ),
          substituted: (
            <>
              {fmtInt(v)} · {fmt(total, 2)} / 2 = <b>{distance} m</b>
            </>
          ),
          variables: [
            { symbol: <V>v</V>, name: k('f.v'), unit: 'm/s', value: fmtInt(v) },
            { symbol: <V>t</V>, name: k('f.t'), unit: 's', value: fmt(total, 2) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={1.2} />
          {sea ? (
            <>
              <Block at={[0, 0.75, -0.15]} size={[2.4, 1.3, 0.1]} color="#3f86c9" opacity={0.45} />
              <Block at={[0, 1.48, 0]} size={[0.7, 0.18, 0.3]} color="#e5534b" />
              <Block at={[0, 0.06, 0]} size={[2.4, 0.12, 0.5]} color="#a06a3b" />
            </>
          ) : (
            <>
              <Ball at={[-1.45, 0.5, 0]} r={0.13} color="#3f86c9" />
              <Block at={[-1.45, 0.2, 0]} size={[0.14, 0.4, 0.14]} color="#3f86c9" />
              <Block at={[1.5, 0.7, 0]} size={[0.25, 1.4, 0.8]} color="#7d6a55" />
            </>
          )}
          {u > 0 && u < 1 && <Ball at={pulse} r={0.08} color="#ff9f43" glow={0.8} />}
          <Label3D lines={[label]} position={[0.6, 1.8, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.2, 3.5], target: [0, 0.85, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(heardApart(total) ? 'hintApart' : 'hintMerged')}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ d: distance, t: fmt(total, 2) }}
    />
  )
}
