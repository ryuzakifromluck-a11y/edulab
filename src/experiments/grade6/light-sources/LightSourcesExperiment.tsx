import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { filamentPower, filamentTemperature, sourceKind, SOURCES, type Source } from '../../../engines/grade6/light'
import { fmt, fmtInt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, hide, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Bar, Block } from '../shared/shapes'

const ID = 'light-sources'

/** Colour of a hot filament: deep red when cool, yellow-white when hot. */
const glowColor = (T: number) => {
  const u = Math.min(1, Math.max(0, (T - 1100) / 1600))
  return `rgb(255, ${Math.round(70 + 165 * u)}, ${Math.round(20 + 150 * u * u)})`
}

function Model({ source, percent }: { source: Source; percent: number }) {
  if (source === 'sun') return <Ball at={[0, 0.9, 0]} r={0.45} color="#ffd36b" glow={1} />
  if (source === 'moon')
    return (
      <>
        <Ball at={[0.1, 0.85, 0]} r={0.35} color="#b8c2d1" />
        <Ball at={[-1.2, 1.2, 0.3]} r={0.14} color="#ffd36b" glow={1} />
        <Bar from={[-1.05, 1.17, 0.27]} to={[-0.3, 0.95, 0.15]} r={0.008} color="#ffd36b" />
      </>
    )
  if (source === 'firefly')
    return (
      <>
        <Ball at={[0, 0.8, 0]} r={0.09} color="#3a4256" />
        <Ball at={[0.12, 0.76, 0]} r={0.07} color="#b8ff5a" glow={1} />
        <Block at={[-0.02, 0.9, 0.08]} size={[0.16, 0.01, 0.1]} color="#cfe7f2" opacity={0.6} />
      </>
    )
  const color = source === 'led' ? '#eaf4ff' : glowColor(filamentTemperature(percent))
  return (
    <>
      <Block at={[0, 0.18, 0]} size={[0.25, 0.3, 0.25]} color="#5b6378" />
      <Ball at={[0, 0.65, 0]} r={source === 'led' ? 0.2 : 0.3} color={color} glow={source === 'led' ? 0.9 : Math.max(0.15, percent / 100)} />
    </>
  )
}

export default function LightSourcesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [source, setSource] = useState<Source>('filament')
  const [percent, setPercent] = useState(100)
  const lamp = source === 'filament'

  const T = filamentTemperature(percent)
  const table = Array.from({ length: 19 }, (_, i) => {
    const p = 10 + i * 5
    return { p, t: filamentTemperature(p), w: filamentPower(p) }
  })
  const label = k(`opts.source.${source}`)

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('source', source, setSource, SOURCES), hide(!lamp, slider('percent', percent, setPercent, 10, 100, 5, '%'))]}
      measurements={[
        { id: 'kind', label: k('m.kind'), value: k(`kinds.${sourceKind(source)}`), tone: 'accent' },
        { id: 'own', label: k('m.own'), value: k(source === 'moon' ? 'no' : 'yes') },
        { id: 'temp', label: k('m.temp'), value: lamp ? fmtInt(T) : '—', unit: 'K' },
        { id: 'power', label: k('m.power'), value: lamp ? fmt(filamentPower(percent), 0) : '—', unit: 'W' },
      ]}
      charts={[
        lineChart({ id: 'temp', title: k('chart.temp'), caption: k('chart.tempCaption'), data: table, x: 'p', xLabel: k('p.percent'), yLabel: k('axis.temp'), series: [{ key: 't', name: k('m.temp') }], dot: lamp ? { x: percent, y: T } : undefined, filename: 'edulab-filament-temperature' }),
        lineChart({ id: 'power', title: k('chart.power'), caption: k('chart.powerCaption'), data: table, x: 'p', xLabel: k('p.percent'), yLabel: k('axis.power'), series: [{ key: 'w', name: k('m.power') }], dot: lamp ? { x: percent, y: filamentPower(percent) } : undefined, filename: 'edulab-filament-power' }),
      ]}
      formulas={[
        {
          id: 'filament',
          title: k('f.title'),
          expression: (
            <>
              <V>T</V> ≈ 2700 · (<V>u</V>/100)<sup>0.38</sup>
            </>
          ),
          substituted: (
            <>
              2700 · ({percent}/100)<sup>0.38</sup> = <b>{fmtInt(T)} K</b>
            </>
          ),
          variables: [{ symbol: <V>u</V>, name: k('f.u'), unit: '%', value: String(percent) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.6} />
          <Model source={source} percent={percent} />
          <Label3D lines={[label]} position={[0, 1.65, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.2, 3.2], target: [0, 0.8, 0] }}
      label={label}
      hint={k(`hint.${source}`)}
      onReset={() => setPercent(100)}
      values={{ full: fmtInt(filamentTemperature(100)), low: fmtInt(filamentTemperature(30)) }}
    />
  )
}
