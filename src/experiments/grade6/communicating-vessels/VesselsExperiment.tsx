import { useState } from 'react'
import { Label3D } from '../../../components/lab/Label3D'
import { Frac, Sub, V } from '../../../components/lab/FormulaExplorer'
import { ADDED, ADDED_DENSITY, DENSITY, TUBE_AREA, TUBES, vessels, type Added, type Tube } from '../../../engines/grade6/pressure'
import { fmt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'

const ID = 'communicating-vessels'
/** Scene units per centimetre. */
const CM = 0.04
const LIQUID_COLOR: Record<Added, string> = { none: '#3f86c9', kerosene: '#e6d58a', oil: '#d9a21f' }

function Column({ r, from, to, color, glass }: { r: number; from: number; to: number; color: string; glass?: boolean }) {
  const h = (to - from) * CM
  if (h <= 0) return null
  return (
    <mesh position={[0, from * CM + h / 2, 0]}>
      <cylinderGeometry args={[r, r, h, 32, 1, glass]} />
      <meshStandardMaterial color={color} transparent opacity={glass ? 0.2 : 0.8} side={glass ? 2 : 0} depthWrite={!glass} />
    </mesh>
  )
}

export default function VesselsExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [tube, setTube] = useState<Tube>('wide')
  const [added, setAdded] = useState<Added>('none')
  const [water, setWater] = useState(15)
  const [column, setColumn] = useState(10)

  const v = vessels(tube, water, added, column)
  const h2 = v.right - v.boundary
  const h1 = v.left - v.boundary
  const rL = 0.14
  const rR = rL * Math.sqrt(TUBE_AREA[tube])
  const tilt = tube === 'slanted' ? -0.45 : 0
  const table = Array.from({ length: 11 }, (_, i) => {
    const c = i * 2
    return { c, kerosene: (c * ADDED_DENSITY.kerosene) / DENSITY.water, oil: (c * ADDED_DENSITY.oil) / DENSITY.water }
  })
  const label = `${fmt(v.left, 1)} cm | ${fmt(v.right, 1)} cm`

  return (
    <G6Lab
      id={ID}
      equipment={['beaker']}
      params={[pick('tube', tube, setTube, TUBES), slider('water', water, setWater, 8, 20, 1, 'cm'), pick('added', added, setAdded, ADDED), slider('column', column, setColumn, 0, 20, 1, 'cm')]}
      measurements={[
        { id: 'left', label: k('m.left'), value: fmt(v.left, 1), unit: 'cm' },
        { id: 'right', label: k('m.right'), value: fmt(v.right, 1), unit: 'cm' },
        { id: 'diff', label: k('m.diff'), value: fmt(v.right - v.left, 1), unit: 'cm', tone: 'accent' },
        { id: 'h1', label: k('m.h1'), value: added === 'none' ? '—' : fmt(h1, 1), unit: 'cm' },
        { id: 'h2', label: k('m.h2'), value: added === 'none' ? '—' : fmt(h2, 1), unit: 'cm' },
      ]}
      charts={[
        lineChart({ id: 'balance', title: k('chart.balance'), caption: k('chart.balanceCaption'), data: table, x: 'c', xLabel: k('axis.column'), yLabel: k('axis.water'), series: [{ key: 'kerosene', name: k('opts.added.kerosene') }, { key: 'oil', name: k('opts.added.oil') }], dot: added === 'none' ? undefined : { x: h2, y: h1 }, filename: 'edulab-communicating-vessels' }),
      ]}
      formulas={[
        {
          id: 'balance',
          title: k('f.title'),
          expression: (
            <>
              <Frac n={<><V>h</V><Sub>1</Sub></>} d={<><V>h</V><Sub>2</Sub></>} /> = <Frac n={<><V>ρ</V><Sub>2</Sub></>} d={<><V>ρ</V><Sub>1</Sub></>} />
            </>
          ),
          substituted:
            added === 'none' || column === 0 ? (
              <>
                {fmt(v.left, 1)} cm = {fmt(v.right, 1)} cm
              </>
            ) : (
              <>
                {fmt(h2, 1)} cm · {ADDED_DENSITY[added]} / {DENSITY.water} = <b>{fmt(h1, 1)} cm</b>
              </>
            ),
          variables: [
            { symbol: <><V>ρ</V><Sub>1</Sub></>, name: k('f.rho1'), unit: 'kg/m³', value: String(DENSITY.water) },
            { symbol: <><V>ρ</V><Sub>2</Sub></>, name: k('f.rho2'), unit: 'kg/m³', value: added === 'none' ? '—' : String(ADDED_DENSITY[added]) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3.4} depth={1.6} />
          <mesh position={[0, 0.07, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.06, 0.06, 1.2, 16]} />
            <meshStandardMaterial color="#3f86c9" />
          </mesh>
          <group position={[-0.6, 0.07, 0]}>
            <Column r={rL + 0.01} from={0} to={34} color="#e8f2f8" glass />
            <Column r={rL} from={0} to={v.left} color={LIQUID_COLOR.none} />
          </group>
          <group position={[0.6, 0.07, 0]} rotation-z={tilt}>
            {/* A slanted tube holds a longer column for the same vertical height. */}
            <group scale-y={1 / Math.cos(tilt)}>
              <Column r={rR + 0.01} from={0} to={34} color="#e8f2f8" glass />
              <Column r={rR} from={0} to={v.boundary} color={LIQUID_COLOR.none} />
              <Column r={rR} from={v.boundary} to={v.right} color={LIQUID_COLOR[added]} />
            </group>
          </group>
          <Label3D lines={[label]} position={[0, 1.55, 0]} height={0.16} />
        </>
      }
      camera={{ position: [0, 1.1, 3.1], target: [0, 0.7, 0] }}
      label={label}
      hint={k(added === 'none' ? 'hint' : 'hintTwo')}
      onReset={() => {
        setAdded('none')
        setWater(15)
        setColumn(10)
      }}
      values={{ h: fmt((10 * ADDED_DENSITY.kerosene) / DENSITY.water, 0) }}
    />
  )
}
