import { useState } from 'react'
import { V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { bitsLifted, PAPER_BITS, RUBBED, rubbedCharge, SIGN, type Rubbed } from '../../../engines/grade6/electricity'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'

const ID = 'electrification'
const COLOR: Record<Rubbed, string> = { comb: '#2f6fb5', ebonite: '#262b36', glass: '#cfe7f2' }

export default function ElectrificationExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [object, setObject] = useState<Rubbed>('comb')
  const [rubs, setRubs] = useState(10)
  const [distance, setDistance] = useState(3)

  const q = rubbedCharge(rubs)
  const lifted = bitsLifted(rubs, distance)
  const sign = rubs === 0 ? '0' : SIGN[object] > 0 ? '+' : '−'
  const height = 0.1 + distance * 0.11
  const table = Array.from({ length: 21 }, (_, i) => ({ rubs: i, q: rubbedCharge(i), bits: bitsLifted(i, distance) }))
  const label = k('label', { n: lifted, total: PAPER_BITS })

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[slider('rubs', rubs, setRubs, 0, 20, 1, ''), slider('distance', distance, setDistance, 1, 10, 1, 'cm'), pick('object', object, setObject, RUBBED)]}
      measurements={[
        { id: 'q', label: k('m.charge'), value: fmt(q, 0), unit: 'nC' },
        { id: 'sign', label: k('m.sign'), value: sign, tone: 'accent', sub: k(`rubWith.${object}`) },
        { id: 'bits', label: k('m.bits'), value: `${lifted} / ${PAPER_BITS}`, tone: 'accent' },
      ]}
      charts={[
        lineChart({ id: 'charge', title: k('chart.charge'), caption: k('chart.chargeCaption'), data: table, x: 'rubs', xLabel: k('p.rubs'), yLabel: k('axis.charge'), series: [{ key: 'q', name: k('m.charge') }], dot: { x: rubs, y: q }, filename: 'edulab-charging' }),
        lineChart({ id: 'bits', title: k('chart.bits'), caption: k('chart.bitsCaption'), data: table, x: 'rubs', xLabel: k('p.rubs'), yLabel: k('axis.bits'), series: [{ key: 'bits', name: k('m.bits') }], dot: { x: rubs, y: lifted }, filename: 'edulab-paper-bits' }),
      ]}
      formulas={[
        {
          id: 'sum',
          title: k('f.title'),
          expression: (
            <>
              <V>q</V>₁ + <V>q</V>₂ = 0
            </>
          ),
          substituted: (
            <>
              {sign === '−' ? '−' : '+'}
              {fmt(q, 0)} nC <b>{sign === '−' ? '+' : '−'}{fmt(q, 0)} nC</b> = 0
            </>
          ),
          variables: [{ symbol: <V>q</V>, name: k('f.q'), unit: 'nC', value: fmt(q, 0) }],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={2.6} depth={1.4} />
          <Block at={[0, height + 0.06, 0]} size={[1.1, 0.12, 0.12]} color={COLOR[object]} />
          {object === 'comb' && Array.from({ length: 18 }, (_, i) => <Block key={i} at={[-0.5 + i * 0.059, height - 0.05, 0]} size={[0.018, 0.1, 0.06]} color={COLOR.comb} />)}
          {Array.from({ length: PAPER_BITS }, (_, i) => {
            const up = i < lifted
            const x = -0.5 + ((i * 7) % PAPER_BITS) * 0.09
            return <Block key={i} at={[x, up ? height - 0.1 : 0.012, up ? 0.02 : -0.2 + (i % 4) * 0.13]} size={[0.07, 0.012, 0.05]} color="#ffe08a" />
          })}
          <Label3D lines={[label]} position={[0, height + 0.45, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.2, 2.7], target: [0, 0.5, 0] }}
      label={label}
      hint={k(rubs === 0 ? 'hintZero' : lifted === 0 ? 'hintFar' : 'hint')}
      onReset={() => {
        setRubs(0)
        setDistance(3)
      }}
      values={{ near: bitsLifted(20, 3), far: bitsLifted(20, 8) }}
    />
  )
}
