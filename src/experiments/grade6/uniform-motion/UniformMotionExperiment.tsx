import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, Sub, V } from '../../../components/lab/FormulaExplorer'
import { covered, INTERVALS, intervalDistances, PROFILES, speedFactor, type Profile } from '../../../engines/grade6/motion'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Car, Road, roadX } from '../shared/Road'

const ID = 'uniform-motion'
const SCREEN_TIME = 6

export default function UniformMotionExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [profile, setProfileState] = useState<Profile>('stops')
  const [distance, setDistanceState] = useState(200)
  const [time, setTimeState] = useState(20)
  const clock = useRunClock(SCREEN_TIME)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const u = clock.time / SCREEN_TIME
  const average = distance / time
  const now = u === 0 ? 0 : clock.done ? average * speedFactor(profile, 1) : average * speedFactor(profile, u)
  const parts = intervalDistances(profile, distance)
  const passed = Math.min(INTERVALS, Math.floor(u * INTERVALS + 1e-9))
  const table = Array.from({ length: 51 }, (_, i) => {
    const x = i / 50
    return { t: x * time, s: distance * covered(profile, x), v: average * speedFactor(profile, x), avg: average }
  })
  const label = `${fmt(u * time, 1)} s · ${fmt(distance * covered(profile, u), 0)} m`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('profile', profile, fresh(setProfileState), PROFILES), slider('distance', distance, fresh(setDistanceState), 100, 400, 20, 'm'), slider('time', time, fresh(setTimeState), 10, 60, 5, 's')]}
      measurements={[
        { id: 'now', label: k('m.now'), value: fmt(now, 1), unit: 'm/s' },
        { id: 'avg', label: k('m.avg'), value: fmt(average, 1), unit: 'm/s', tone: 'accent' },
        { id: 'way', label: k('m.way'), value: fmt(distance * covered(profile, u), 0), unit: 'm' },
        { id: 'last', label: k('m.last'), value: passed ? fmt(parts[passed - 1], 0) : '—', unit: 'm', sub: k('m.lastSub', { dt: fmt(time / INTERVALS, 0) }) },
        { id: 'pieces', label: k('m.pieces'), value: parts.slice(0, passed).map((v) => fmt(v, 0)).join(' · ') || '—', unit: 'm' },
      ]}
      charts={[
        lineChart({ id: 'way', title: k('chart.way'), caption: k('chart.wayCaption'), data: table, x: 't', xLabel: k('axis.time'), yLabel: k('axis.way'), series: [{ key: 's', name: k('m.way') }], dot: { x: u * time, y: distance * covered(profile, u) }, filename: 'edulab-motion-way' }),
        lineChart({ id: 'speed', title: k('chart.speed'), caption: k('chart.speedCaption'), data: table, x: 't', xLabel: k('axis.time'), yLabel: k('axis.speed'), series: [{ key: 'v', name: k('m.now') }, { key: 'avg', name: k('m.avg') }], filename: 'edulab-motion-speed' }),
      ]}
      formulas={[
        {
          id: 'avg',
          title: k('f.title'),
          expression: (
            <>
              <V>v</V>
              <Sub>avg</Sub> = <Frac n={<V>s</V>} d={<V>t</V>} />
            </>
          ),
          substituted: (
            <>
              {distance} m / {time} s = <b>{fmt(average, 1)} m/s</b>
            </>
          ),
          variables: [
            { symbol: <V>s</V>, name: k('f.s'), unit: 'm', value: String(distance) },
            { symbol: <V>t</V>, name: k('f.t'), unit: 's', value: String(time) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={4.2} depth={1.6} />
          <Road distance={distance} />
          {/* Where the car was at the end of each equal time interval. */}
          {Array.from({ length: passed }, (_, i) => (
            <mesh key={i} position={[roadX(covered(profile, (i + 1) / INTERVALS)), 0.03, 0.18]}>
              <sphereGeometry args={[0.035, 12, 10]} />
              <meshStandardMaterial color="#ff9f43" />
            </mesh>
          ))}
          <Car fraction={covered(profile, u)} color="#27a06b" />
          <Label3D lines={[label]} position={[0, 0.85, 0]} height={0.18} />
        </>
      }
      camera={{ position: [0, 1.5, 3.3], target: [0, 0.25, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(`hint.${profile}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ s: distance, t: time, v: fmt(average, 1) }}
    />
  )
}
