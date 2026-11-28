import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { toKmh, travelTime } from '../../../engines/grade6/motion'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Car, Road } from '../shared/Road'

const ID = 'distance-time-speed'
/** Every run takes this long on screen; the stopwatch shows the real time. */
const SCREEN_TIME = 6

export default function SpeedExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [speed, setSpeedState] = useState(10)
  const [distance, setDistanceState] = useState(200)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = (set: (v: number) => void) => (v: number) => {
    set(v)
    clock.restart()
  }

  const total = travelTime(distance, speed)
  const t = (clock.time / SCREEN_TIME) * total
  const s = speed * t
  const table = Array.from({ length: 21 }, (_, i) => {
    const time = (total * i) / 20
    return { t: time, s: speed * time, v: speed }
  })
  const label = `${fmt(t, 1)} s · ${fmt(s, 0)} m`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[slider('speed', speed, fresh(setSpeedState), 1, 30, 1, 'm/s'), slider('distance', distance, fresh(setDistanceState), 50, 500, 10, 'm')]}
      measurements={[
        { id: 'time', label: k('m.time'), value: fmt(t, 1), unit: 's', tone: 'accent' },
        { id: 'way', label: k('m.way'), value: fmt(s, 0), unit: 'm' },
        { id: 'speed', label: k('m.speed'), value: String(speed), unit: 'm/s' },
        { id: 'kmh', label: k('m.kmh'), value: fmt(toKmh(speed), 1), unit: 'km/h' },
        { id: 'total', label: k('m.total'), value: fmt(total, 1), unit: 's' },
      ]}
      charts={[
        lineChart({ id: 'way', title: k('chart.way'), caption: k('chart.wayCaption'), data: table, x: 't', xLabel: k('axis.time'), yLabel: k('axis.way'), series: [{ key: 's', name: k('m.way') }], dot: { x: t, y: s }, filename: 'edulab-distance-time' }),
        lineChart({ id: 'speed', title: k('chart.speed'), caption: k('chart.speedCaption'), data: table, x: 't', xLabel: k('axis.time'), yLabel: k('axis.speed'), series: [{ key: 'v', name: k('m.speed') }], filename: 'edulab-speed-time' }),
      ]}
      formulas={[
        {
          id: 'v',
          title: k('f.title'),
          expression: (
            <>
              <V>v</V> = <Frac n={<V>s</V>} d={<V>t</V>} />
            </>
          ),
          substituted: (
            <>
              {distance} m / {fmt(total, 1)} s = <b>{speed} m/s</b>
            </>
          ),
          variables: [
            { symbol: <V>s</V>, name: k('f.s'), unit: 'm', value: String(distance) },
            { symbol: <V>t</V>, name: k('f.t'), unit: 's', value: fmt(total, 1) },
          ],
          explanation: k('f.explain'),
        },
        {
          id: 'units',
          title: k('f.unitsTitle'),
          expression: <>1 m/s = 3.6 km/h</>,
          substituted: (
            <>
              {speed} · 3.6 = <b>{fmt(toKmh(speed), 1)} km/h</b>
            </>
          ),
          variables: [{ symbol: <V>v</V>, name: k('f.v'), unit: 'm/s', value: String(speed) }],
          explanation: k('f.unitsExplain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={4.2} depth={1.6} />
          <Road distance={distance} />
          <Car fraction={s / distance} />
          <Label3D lines={[label]} position={[0, 0.85, 0]} height={0.18} />
        </>
      }
      camera={{ position: [0, 1.5, 3.3], target: [0, 0.25, 0] }}
      label={label}
      hint={clock.done ? k('done', { s: distance, t: fmt(total, 1) }) : k('hintStart')}
      hintTone={clock.done ? 'ok' : 'info'}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ s: distance, t: fmt(total, 1), v: speed, kmh: fmt(toKmh(speed), 1) }}
    />
  )
}
