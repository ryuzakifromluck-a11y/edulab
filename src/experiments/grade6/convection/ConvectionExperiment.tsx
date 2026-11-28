import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { BEAKER_MASS, convection, HEATERS, ROOM, type Heater } from '../../../engines/grade6/heat'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Ball, Block, Glass } from '../shared/shapes'

const ID = 'convection'
/** One second on screen is 15 s; a run lasts three minutes. */
const LAPSE = 15
const RUN = 180 / LAPSE
const DOTS = 28

const tint = (T: number) => {
  const u = Math.min(1, (T - ROOM) / 60)
  return `rgb(${Math.round(60 + 190 * u)}, ${Math.round(130 - 60 * u)}, ${Math.round(210 - 150 * u)})`
}

/** Dye grains: they go round two loops when heated from below, and stay put when heated from above. */
function Grains({ heater, phase, top, bottom }: { heater: Heater; phase: number; top: number; bottom: number }) {
  return (
    <>
      {Array.from({ length: DOTS }, (_, i) => {
        const side = i % 2 ? 1 : -1
        const a = (i / DOTS) * Math.PI * 4
        let x = side * (0.2 + 0.1 * Math.cos(a))
        let y = 0.6 + 0.38 * Math.sin(a)
        if (heater === 'bottom') {
          const b = a + phase * side
          x = side * (0.19 + 0.13 * Math.cos(b))
          y = 0.6 + 0.38 * Math.sin(b)
        }
        return <Ball key={i} at={[x, y, 0.05 * Math.sin(i)]} r={0.025} color={tint(y > 0.6 ? top : bottom)} />
      })}
    </>
  )
}

export default function ConvectionExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [heater, setHeaterState] = useState<Heater>('bottom')
  const [power, setPowerState] = useState(500)
  const clock = useRunClock(RUN)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const t = clock.time * LAPSE
  const now = convection(heater, power, t)
  const table = Array.from({ length: 19 }, (_, i) => ({ s: i * 10, ...convection(heater, power, i * 10) }))
  const label = `${fmt(now.top, 0)} °C / ${fmt(now.bottom, 0)} °C`

  return (
    <G6Lab
      id={ID}
      equipment={['beaker', 'thermometer']}
      params={[pick('heater', heater, fresh(setHeaterState), HEATERS), slider('power', power, fresh(setPowerState), 100, 1000, 100, 'W')]}
      measurements={[
        { id: 'time', label: k('m.time'), value: fmt(t, 0), unit: 's' },
        { id: 'top', label: k('m.top'), value: fmt(now.top, 0), unit: '°C', tone: 'accent' },
        { id: 'bottom', label: k('m.bottom'), value: fmt(now.bottom, 0), unit: '°C', tone: 'accent' },
        { id: 'diff', label: k('m.diff'), value: fmt(now.top - now.bottom, 0), unit: '°C' },
      ]}
      charts={[lineChart({ id: 'temp', title: k('chart.temp'), caption: k('chart.tempCaption'), data: table, x: 's', xLabel: k('axis.time'), yLabel: k('axis.temp'), series: [{ key: 'top', name: k('m.top') }, { key: 'bottom', name: k('m.bottom') }], filename: 'edulab-convection' })]}
      formulas={[
        {
          id: 'heat',
          title: k('f.title'),
          expression: (
            <>
              Δ<V>t</V> = <Frac n={<><V>N</V> · <V>τ</V></>} d={<><V>c</V> · <V>m</V></>} />
            </>
          ),
          substituted: (
            <>
              {power} · {fmt(t, 0)} / (4200 · {BEAKER_MASS}) = <b>{fmt((power * t) / (4200 * BEAKER_MASS), 0)} °C</b>
            </>
          ),
          variables: [
            { symbol: <V>N</V>, name: k('f.N'), unit: 'W', value: String(power) },
            { symbol: <V>τ</V>, name: k('f.t'), unit: 's', value: fmt(t, 0) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.6} depth={1.4} />
          <Glass at={[0, 0.12, 0]} r={0.42} height={1.1} />
          {/* The water, upper and lower halves tinted by temperature. */}
          {[[0.38, now.bottom], [0.82, now.top]].map(([y, T]) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.4, 0.4, 0.44, 32]} />
              <meshStandardMaterial color={tint(T)} transparent opacity={0.28} depthWrite={false} />
            </mesh>
          ))}
          <Grains heater={heater} phase={clock.time * (power / 300)} top={now.top} bottom={now.bottom} />
          <Block at={[0, heater === 'bottom' ? 0.06 : 1.1, 0]} size={[heater === 'bottom' ? 0.8 : 0.6, 0.07, 0.4]} color="#ff7a18" />
          <Label3D lines={[label]} position={[0, 1.55, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.2, 2.9], target: [0, 0.7, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(`hint.${heater}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ bottom: fmt(convection('bottom', power, 180).bottom, 0), top: fmt(convection('top', power, 180).bottom, 0) }}
    />
  )
}
