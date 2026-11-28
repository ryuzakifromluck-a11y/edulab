import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { loudness, OVERTONES, TIMBRES, wave, type Timbre } from '../../../engines/grade6/sound'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'
import { ToneButton } from '../shared/Tone'

const ID = 'sound-pitch-loudness'
/** The picture shows 20 ms of the vibration. */
const WINDOW = 0.02

export default function PitchLoudnessExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [frequency, setFrequency] = useState(200)
  const [amplitude, setAmplitude] = useState(60)
  const [timbre, setTimbre] = useState<Timbre>('fork')

  const period = 1000 / frequency
  const db = loudness(amplitude)
  const table = Array.from({ length: 201 }, (_, i) => {
    const ms = i / 10
    return { ms, y: wave(timbre, frequency, amplitude, ms / 1000) }
  })
  const trace = Array.from({ length: 401 }, (_, i) => {
    const t = (WINDOW * i) / 400
    return [-1.4 + (2.8 * i) / 400, 0.9 + (wave(timbre, frequency, amplitude, t) / 100) * 0.55, 0.02] as [number, number, number]
  })
  const label = `${frequency} Hz`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[slider('frequency', frequency, setFrequency, 100, 1000, 10, 'Hz'), slider('amplitude', amplitude, setAmplitude, 5, 100, 5, '%'), pick('timbre', timbre, setTimbre, TIMBRES)]}
      actions={<ToneButton label={k('listen')} frequency={frequency} volume={0.25 * (amplitude / 100)} partials={OVERTONES[timbre]} />}
      measurements={[
        { id: 'f', label: k('m.f'), value: String(frequency), unit: 'Hz', tone: 'accent' },
        { id: 'T', label: k('m.period'), value: fmt(period, 2), unit: 'ms' },
        { id: 'a', label: k('m.amplitude'), value: String(amplitude), unit: '%' },
        { id: 'db', label: k('m.db'), value: fmt(db, 0), unit: 'dB', tone: 'accent' },
        { id: 'pitch', label: k('m.pitch'), value: k(frequency < 300 ? 'low' : frequency < 600 ? 'middle' : 'high') },
      ]}
      charts={[lineChart({ id: 'wave', title: k('chart.wave'), caption: k('chart.waveCaption'), data: table, x: 'ms', xLabel: k('axis.time'), yLabel: k('axis.amplitude'), series: [{ key: 'y', name: k(`opts.timbre.${timbre}`) }], filename: 'edulab-waveform' })]}
      formulas={[
        {
          id: 'period',
          title: k('f.title'),
          expression: (
            <>
              <V>T</V> = <Frac n="1" d={<V>ν</V>} />
            </>
          ),
          substituted: (
            <>
              1 / {frequency} Hz = <b>{fmt(period, 2)} ms</b>
            </>
          ),
          variables: [{ symbol: <V>ν</V>, name: k('f.f'), unit: 'Hz', value: String(frequency) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={1.2} />
          {/* An oscilloscope screen. */}
          <Block at={[0, 0.9, -0.08]} size={[3, 1.4, 0.1]} color="#0f1a14" />
          <Line points={[[-1.4, 0.9, 0], [1.4, 0.9, 0]]} color="#365c46" lineWidth={1} />
          <Line points={trace} color="#7dffb2" lineWidth={2} />
          <Label3D lines={[label]} position={[0, 1.82, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.1, 3.2], target: [0, 0.95, 0] }}
      label={label}
      hint={k(`hint.${timbre}`)}
      onReset={() => {
        setFrequency(200)
        setAmplitude(60)
      }}
      values={{ soft: fmt(loudness(10), 0), loud: fmt(loudness(100), 0) }}
    />
  )
}
