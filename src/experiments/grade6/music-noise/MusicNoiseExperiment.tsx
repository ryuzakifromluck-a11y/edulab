import { Line } from '@react-three/drei'
import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Sup, V } from '../../../components/lab/FormulaExplorer'
import { ABSORB, HARMFUL_DB, remaining, WALLS, type Wall } from '../../../engines/grade6/sound'
import { mulberry32 } from '../../../engines/grade6/common'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'
import { ToneButton } from '../shared/Tone'

const ID = 'music-noise'
const KINDS = ['music', 'noise'] as const
type Kind = (typeof KINDS)[number]
const COLOR: Record<Wall, string> = { concrete: '#9aa0aa', brick: '#b04a35', glass: '#bfe3ff', carpet: '#7b4a8c', wool: '#e9d98a' }

export default function MusicNoiseExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [kind, setKind] = useState<Kind>('music')
  const [wall, setWall] = useState<Wall>('concrete')
  const [bounces, setBounces] = useState(5)
  const [level, setLevel] = useState(60)

  const left = remaining(wall, bounces)
  const harmful = level > HARMFUL_DB
  const rand = mulberry32(7)
  const trace = Array.from({ length: 161 }, (_, i) => {
    const y = kind === 'music' ? Math.sin(i / 5) * 0.7 + Math.sin(i / 2.5) * 0.3 : rand() * 2 - 1
    return [-1.2 + (2.4 * i) / 160, 0.85 + y * (level / 120) * 0.4, 0.05] as [number, number, number]
  })
  const table = Array.from({ length: 21 }, (_, i) => ({ n: i, ...Object.fromEntries(WALLS.map((w) => [w, remaining(w, i)])) }) as Record<string, number>)
  const label = `${fmt(left, 0)} %`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('wall', wall, setWall, WALLS), slider('bounces', bounces, setBounces, 1, 20, 1, ''), slider('level', level, setLevel, 30, 120, 5, 'dB'), pick('kind', kind, setKind, KINDS)]}
      actions={<ToneButton label={k('listen')} frequency={440} volume={0.04 + (level - 30) / 600} partials={[1, 0.4, 0.2]} noise={kind === 'noise'} />}
      measurements={[
        { id: 'alpha', label: k('m.alpha'), value: fmt(ABSORB[wall], 2) },
        { id: 'left', label: k('m.left'), value: fmt(left, 1), unit: '%', tone: 'accent' },
        { id: 'level', label: k('m.level'), value: String(level), unit: 'dB' },
        { id: 'safe', label: k('m.safe'), value: k(harmful ? 'harmful' : 'safe'), tone: harmful ? 'warn' : 'default' },
      ]}
      charts={[lineChart({ id: 'left', title: k('chart.left'), caption: k('chart.leftCaption'), data: table, x: 'n', xLabel: k('p.bounces'), yLabel: k('axis.left'), series: [{ key: 'concrete', name: k('opts.wall.concrete') }, { key: 'carpet', name: k('opts.wall.carpet') }, { key: 'wool', name: k('opts.wall.wool') }], dot: { x: bounces, y: left }, filename: 'edulab-absorption' })]}
      formulas={[
        {
          id: 'left',
          title: k('f.title'),
          expression: (
            <>
              <V>E</V> = <V>E</V>₀ · (1 − <V>α</V>)<Sup>n</Sup>
            </>
          ),
          substituted: (
            <>
              100 % · (1 − {ABSORB[wall]})<Sup>{bounces}</Sup> = <b>{fmt(left, 1)} %</b>
            </>
          ),
          variables: [
            { symbol: <V>α</V>, name: k('f.alpha'), unit: '', value: String(ABSORB[wall]) },
            { symbol: <V>n</V>, name: k('f.n'), unit: '', value: String(bounces) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.2} depth={1.4} />
          <Block at={[-1.4, 0.75, 0]} size={[0.14, 1.4, 0.8]} color={COLOR[wall]} />
          <Block at={[1.4, 0.75, 0]} size={[0.14, 1.4, 0.8]} color={COLOR[wall]} />
          <Line points={trace} color={harmful ? '#e5534b' : '#3f86c9'} lineWidth={2} />
          <Label3D lines={[label]} position={[0, 1.7, 0]} height={0.15} />
        </>
      }
      camera={{ position: [0, 1.2, 3.4], target: [0, 0.85, 0] }}
      label={label}
      hint={harmful ? k('hintLoud') : k(`hint.${kind}`)}
      hintTone={harmful ? 'warn' : 'info'}
      onReset={() => {
        setBounces(5)
        setLevel(60)
      }}
      values={{ concrete: fmt(remaining('concrete', 5), 0), wool: fmt(remaining('wool', 5), 0) }}
    />
  )
}
