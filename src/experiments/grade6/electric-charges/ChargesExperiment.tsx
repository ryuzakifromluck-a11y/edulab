import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { chargeForce, lean, pairAction, PAIRS, type Pair } from '../../../engines/grade6/electricity'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Ball, Bar, Block } from '../shared/shapes'

const ID = 'electric-charges'
const SIGNS: Record<Pair, [string, string]> = { plusPlus: ['+', '+'], minusMinus: ['−', '−'], plusMinus: ['+', '−'], plusZero: ['+', '0'] }
const COLOR: Record<string, string> = { '+': '#e5534b', '−': '#3f86c9', '0': '#aab2c0' }
const THREAD = 1.1

export default function ChargesExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [pair, setPair] = useState<Pair>('plusPlus')
  const [charge, setCharge] = useState(50)
  const [distance, setDistance] = useState(10)

  const action = pairAction(pair)
  const F = chargeForce(pair, charge, distance)
  const angle = lean(F)
  // The threads lean apart or together; drawn no more than 40° and never through each other.
  const half = 0.25 + distance * 0.025
  const drawn = (Math.min(40, angle) * Math.PI) / 180
  const sway = action === 'repel' ? drawn : -Math.min(drawn, Math.asin(Math.max(0, half - 0.1) / THREAD))
  const table = Array.from({ length: 26 }, (_, i) => ({ r: i + 5, f: chargeForce(pair, charge, i + 5) }))
  const label = `${k(`action.${action}`)} · ${fmt(F, 2)} mN`

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('pair', pair, setPair, PAIRS), slider('charge', charge, setCharge, 10, 100, 5, 'nC'), slider('distance', distance, setDistance, 5, 30, 1, 'cm')]}
      measurements={[
        { id: 'action', label: k('m.action'), value: k(`action.${action}`), tone: 'accent' },
        { id: 'force', label: k('m.force'), value: fmt(F, 2), unit: 'mN' },
        { id: 'angle', label: k('m.angle'), value: fmt(angle, 0), unit: '°' },
        { id: 'r', label: k('p.distance'), value: String(distance), unit: 'cm' },
      ]}
      charts={[lineChart({ id: 'force', title: k('chart.force'), caption: k('chart.forceCaption'), data: table, x: 'r', xLabel: k('p.distance'), yLabel: k('axis.force'), series: [{ key: 'f', name: k('m.force') }], dot: { x: distance, y: F }, filename: 'edulab-charge-force' })]}
      formulas={[
        {
          id: 'force',
          title: k('f.title'),
          expression: (
            <>
              <V>F</V> ∝ <Frac n={<><V>q</V>₁ · <V>q</V>₂</>} d={<><V>r</V>²</>} />
            </>
          ),
          substituted: (
            <>
              {charge} nC, {distance} cm → <b>{fmt(F, 2)} mN</b>
            </>
          ),
          variables: [
            { symbol: <V>q</V>, name: k('f.q'), unit: 'nC', value: String(charge) },
            { symbol: <V>r</V>, name: k('f.r'), unit: 'cm', value: String(distance) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.4} />
          <Block at={[0, 1.65, 0]} size={[2.4, 0.08, 0.12]} color="#8a5a34" />
          {[-1, 1].map((side, i) => {
            const sign = SIGNS[pair][i]
            const x = side * half + side * Math.sin(sway) * THREAD
            const y = 1.6 - Math.cos(sway) * THREAD
            return (
              <group key={side}>
                <Bar from={[side * half, 1.6, 0]} to={[x, y, 0]} r={0.006} color="#d9dde4" />
                <Ball at={[x, y, 0]} r={0.09} color={COLOR[sign]} />
                <Label3D lines={[sign]} position={[x, y - 0.25, 0]} height={0.15} />
              </group>
            )
          })}
          <Label3D lines={[label]} position={[0, 1.95, 0]} height={0.14} />
        </>
      }
      camera={{ position: [0, 1.2, 3.5], target: [0, 1.05, 0] }}
      label={label}
      hint={k(`hint.${pair}`)}
      onReset={() => {
        setCharge(50)
        setDistance(10)
      }}
      values={{ near: fmt(chargeForce('plusPlus', 50, 10), 2), far: fmt(chargeForce('plusPlus', 50, 20), 2) }}
    />
  )
}
