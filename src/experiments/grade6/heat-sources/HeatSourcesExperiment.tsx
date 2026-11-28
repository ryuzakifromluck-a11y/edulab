import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { METHODS, ROOM, SOURCE, warmedBy, type Method } from '../../../engines/grade6/heat'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart, useRunClock } from '../shared/LabKit'
import { Bar, Block } from '../shared/shapes'

const ID = 'heat-sources'
/** Strokes made per second on screen. */
const RATE = 5

/** Blend from cold grey-blue to hot red. */
const warmth = (T: number) => {
  const u = Math.min(1, (T - ROOM) / 80)
  return `rgb(${Math.round(120 + 135 * u)}, ${Math.round(140 - 80 * u)}, ${Math.round(170 - 130 * u)})`
}

function Work({ method, done, temperature }: { method: Method; done: number; temperature: number }) {
  const swing = Math.sin(done * Math.PI)
  const color = warmth(temperature)
  if (method === 'rub')
    return (
      <>
        <Block at={[0, 0.12, 0]} size={[1.2, 0.2, 0.5]} color="#8a5a34" />
        <Block at={[swing * 0.35, 0.3, 0]} size={[0.4, 0.14, 0.4]} color={color} />
      </>
    )
  if (method === 'hammer')
    return (
      <>
        <Block at={[0, 0.2, 0]} size={[0.8, 0.35, 0.5]} color="#3a4256" metal />
        <Block at={[0, 0.41, 0]} size={[0.4, 0.07, 0.3]} color={color} metal />
        <group position={[0.75, 0.55, 0]} rotation-z={-Math.abs(swing) * 0.7}>
          <Bar from={[0, 0, 0]} to={[-0.7, 0, 0]} r={0.03} color="#8a5a34" />
          <Block at={[-0.72, 0, 0]} size={[0.18, 0.28, 0.2]} color="#5b6378" metal />
        </group>
      </>
    )
  return (
    <group position={[0, 0.6, 0]}>
      {[-1, 1].map((side) => (
        <group key={side} rotation-z={side * swing * 0.45}>
          <Bar from={[0, 0, 0]} to={[side * 0.75, 0, 0]} r={0.025} color={Math.abs(side) ? '#aab2c0' : color} />
        </group>
      ))}
      <Bar from={[-0.12, 0, 0]} to={[0.12, 0, 0]} r={0.035} color={color} />
    </group>
  )
}

export default function HeatSourcesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [method, setMethodState] = useState<Method>('rub')
  const [strokes, setStrokesState] = useState(20)
  const clock = useRunClock(strokes / RATE)
  const fresh = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    clock.restart()
  }

  const done = clock.time * RATE
  const now = warmedBy(method, done)
  const table = Array.from({ length: 11 }, (_, i) => ({ n: i * 10, rub: warmedBy('rub', i * 10).temperature, hammer: warmedBy('hammer', i * 10).temperature, bend: warmedBy('bend', i * 10).temperature }))
  const label = `${fmt(now.temperature, 0)} °C`
  const s = SOURCE[method]

  return (
    <G6Lab
      id={ID}
      equipment={['thermometer']}
      params={[pick('method', method, fresh(setMethodState), METHODS), slider('strokes', strokes, fresh(setStrokesState), 5, 100, 5, '')]}
      measurements={[
        { id: 'done', label: k('m.done'), value: fmt(Math.floor(done), 0) },
        { id: 'work', label: k('m.work'), value: fmt(now.work, 0), unit: 'J' },
        { id: 'temp', label: k('m.temp'), value: fmt(now.temperature, 1), unit: '°C', tone: 'accent' },
        { id: 'rise', label: k('m.rise'), value: fmt(now.temperature - ROOM, 1), unit: '°C' },
      ]}
      charts={[lineChart({ id: 'temp', title: k('chart.temp'), caption: k('chart.tempCaption'), data: table, x: 'n', xLabel: k('p.strokes'), yLabel: k('axis.temp'), series: METHODS.map((m) => ({ key: m, name: k(`opts.method.${m}`) })), dot: { x: Math.round(done), y: now.temperature }, filename: 'edulab-heat-sources' })]}
      formulas={[
        {
          id: 'heat',
          title: k('f.title'),
          expression: (
            <>
              Δ<V>t</V> = <Frac n={<V>A</V>} d={<><V>c</V> · <V>m</V></>} />
            </>
          ),
          substituted: (
            <>
              {fmt(now.work, 0)} / ({s.c} · {s.mass}) = <b>{fmt(now.temperature - ROOM, 1)} °C</b>
            </>
          ),
          variables: [
            { symbol: <V>A</V>, name: k('f.A'), unit: 'J', value: fmt(now.work, 0) },
            { symbol: <V>c</V>, name: k('f.c'), unit: 'J/(kg·°C)', value: String(s.c) },
            { symbol: <V>m</V>, name: k('f.m'), unit: 'kg', value: String(s.mass) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.8} depth={1.4} />
          <Work method={method} done={done} temperature={now.temperature} />
          <Label3D lines={[label]} position={[0, 1.2, 0]} height={0.18} />
        </>
      }
      camera={{ position: [0, 1.3, 3], target: [0, 0.55, 0] }}
      label={label}
      hint={clock.time === 0 ? k('hintStart') : k(`hint.${method}`)}
      running={clock.running}
      onToggle={clock.toggle}
      onReset={clock.restart}
      values={{ t: fmt(warmedBy(method, strokes).temperature, 0), n: strokes }}
    />
  )
}
