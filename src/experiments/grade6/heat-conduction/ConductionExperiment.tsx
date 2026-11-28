import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { CONDUCTIVITY, matchFalls, RODS, rodTemperature, WAX_MELTS, type Rod } from '../../../engines/grade6/heat'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Ball, Bar } from '../shared/shapes'

const ID = 'heat-conduction'
const COLOR: Record<Rod, string> = { copper: '#c9743a', aluminium: '#d5dae2', iron: '#6b7280', wood: '#8a5a34' }
/** One second on screen is 15 s of heating; a run lasts ten minutes. */
const LAPSE = 15
const RUN = 600 / LAPSE

export default function ConductionExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [flame, setFlameState] = useState(400)
  const [distance, setDistanceState] = useState(10)
  const [chosen, setChosen] = useState<Rod>('copper')
  const clock = useRunClock(RUN)
  const fresh = (set: (v: number) => void) => (v: number) => {
    set(v)
    clock.restart()
  }

  const t = clock.time * LAPSE
  const x = distance / 100
  const falls = Object.fromEntries(RODS.map((r) => [r, matchFalls(r, x, flame)])) as Record<Rod, number>
  const time = (r: Rod) => (falls[r] > 3600 ? '> 1 h' : `${fmt(falls[r], 0)} s`)
  const table = Array.from({ length: 31 }, (_, i) => {
    const s = i * 20
    return { s, ...(Object.fromEntries(RODS.map((r) => [r, rodTemperature(r, x, s, flame)])) as Record<Rod, number>) }
  })
  const label = `${fmt(t, 0)} s`

  return (
    <G6Lab
      id={ID}
      equipment={['thermometer']}
      params={[slider('distance', distance, fresh(setDistanceState), 5, 20, 1, 'cm'), slider('flame', flame, fresh(setFlameState), 200, 600, 50, '°C'), pick('rod', chosen, setChosen, RODS)]}
      measurements={RODS.map((r) => ({
        id: r,
        label: k(`opts.rod.${r}`),
        value: fmt(rodTemperature(r, x, t, flame), 0),
        unit: '°C',
        sub: t >= falls[r] ? k('m.fell', { s: time(r) }) : k('m.stuck'),
        tone: r === chosen ? ('accent' as const) : undefined,
      }))}
      charts={[lineChart({ id: 'temp', title: k('chart.temp'), caption: k('chart.tempCaption'), data: table, x: 's', xLabel: k('axis.time'), yLabel: k('axis.temp'), series: RODS.slice(0, 3).map((r) => ({ key: r, name: k(`opts.rod.${r}`) })), filename: 'edulab-conduction' })]}
      formulas={[
        {
          id: 'flow',
          title: k('f.title'),
          expression: (
            <>
              <V>Q</V> ∝ <V>λ</V> · <Frac n={<>Δ<V>t</V></>} d={<V>l</V>} />
            </>
          ),
          substituted: (
            <>
              λ = <b>{CONDUCTIVITY[chosen]} W/(m·K)</b>
            </>
          ),
          variables: [{ symbol: <V>λ</V>, name: k('f.lambda'), unit: 'W/(m·K)', value: String(CONDUCTIVITY[chosen]) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.8} />
          {RODS.map((r, i) => {
            const z = -0.6 + i * 0.4
            const matchX = -1 + (distance / 20) * 1.8
            const fallen = t >= falls[r]
            return (
              <group key={r}>
                <Bar from={[-1.1, 0.7, z]} to={[1.1, 0.7, z]} r={0.04} color={COLOR[r]} />
                {fallen ? (
                  <Bar from={[matchX - 0.05, 0.03, z]} to={[matchX + 0.2, 0.03, z + 0.05]} r={0.012} color="#e6d58a" />
                ) : (
                  <>
                    <Ball at={[matchX, 0.64, z]} r={0.03} color="#f2d58a" />
                    <Bar from={[matchX, 0.64, z]} to={[matchX, 0.34, z]} r={0.012} color="#e6d58a" />
                  </>
                )}
                <Label3D lines={[k(`opts.rod.${r}`)]} position={[1.45, 0.7, z]} height={0.09} />
              </group>
            )
          })}
          {/* Burner under the hot ends. */}
          <Bar from={[-1.05, 0.5, -0.65]} to={[-1.05, 0.5, 0.65]} r={0.035} color="#5b6378" />
          {RODS.map((r, i) => (
            <mesh key={r} position={[-1.05, 0.6, -0.6 + i * 0.4]}>
              <coneGeometry args={[0.05, 0.08 + flame / 6000, 12]} />
              <meshStandardMaterial color="#ff9f43" emissive="#ff7a18" emissiveIntensity={0.9} />
            </mesh>
          ))}
          <Label3D lines={[label]} position={[0, 1.35, 0]} height={0.16} />
        </>
      }
      camera={{ position: [0, 1.9, 3.1], target: [0.1, 0.55, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k('hint', { c: WAX_MELTS })}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ cu: time('copper'), al: time('aluminium'), fe: time('iron'), cm: distance }}
    />
  )
}
