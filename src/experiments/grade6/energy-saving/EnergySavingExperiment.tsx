import { useState } from 'react'
import { Frac, V } from '../../../components/lab/FormulaExplorer'
import { Label3D } from '../../../components/lab/Label3D'
import { APPLIANCES, monthly, WATTS, type Appliance } from '../../../engines/grade6/electricity'
import { fmt, fmtInt } from '../../../lib/format'
import { Bench, LabLights } from '../../shared/three'
import { G6Lab, pick, slider, useExpText, useLineChart } from '../shared/LabKit'
import { Block } from '../shared/shapes'

const ID = 'energy-saving'
const COLOR: Record<Appliance, string> = { led: '#27a06b', bulb: '#ffd36b', tv: '#262b36', fridge: '#dfeaf2', iron: '#3f86c9', kettle: '#c0c6d2' }

export default function EnergySavingExperiment() {
  const k = useExpText(ID)
  const lineChart = useLineChart()
  const [appliance, setAppliance] = useState<Appliance>('bulb')
  const [count, setCount] = useState(4)
  const [hours, setHours] = useState(5)
  const [tariff, setTariff] = useState(600)

  const r = monthly(appliance, count, hours, tariff)
  const led = monthly('led', count, hours, tariff)
  const table = Array.from({ length: 13 }, (_, i) => ({ h: i * 2, now: monthly(appliance, count, i * 2, tariff).kwh, led: monthly('led', count, i * 2, tariff).kwh }))
  const label = `${fmt(r.kwh, 1)} kWh`
  // The meter bar grows with the energy used in a month (square root, so small loads still show).
  const bar = 0.05 + Math.min(1.5, Math.sqrt(r.kwh) / 14)

  return (
    <G6Lab
      id={ID}
      equipment={[]}
      params={[pick('appliance', appliance, setAppliance, APPLIANCES), slider('hours', hours, setHours, 0, 24, 1, 'h'), slider('count', count, setCount, 1, 10, 1, ''), slider('tariff', tariff, setTariff, 100, 2000, 50, k('currency'))]}
      measurements={[
        { id: 'power', label: k('m.power'), value: fmtInt(r.power), unit: 'W' },
        { id: 'kwh', label: k('m.kwh'), value: fmt(r.kwh, 1), unit: 'kWh', tone: 'accent' },
        { id: 'cost', label: k('m.cost'), value: fmtInt(r.cost), unit: k('currency'), tone: 'accent' },
        { id: 'year', label: k('m.year'), value: fmtInt(r.kwh * 12), unit: 'kWh' },
        { id: 'led', label: k('m.led'), value: appliance === 'bulb' ? fmtInt(r.cost - led.cost) : '—', unit: k('currency') },
      ]}
      charts={[lineChart({ id: 'kwh', title: k('chart.kwh'), caption: k('chart.kwhCaption'), data: table, x: 'h', xLabel: k('p.hours'), yLabel: k('axis.kwh'), series: appliance === 'led' ? [{ key: 'now', name: k('opts.appliance.led') }] : [{ key: 'now', name: k(`opts.appliance.${appliance}`) }, { key: 'led', name: k('opts.appliance.led') }], dot: { x: hours, y: r.kwh }, filename: 'edulab-energy-use' })]}
      formulas={[
        {
          id: 'energy',
          title: k('f.title'),
          expression: (
            <>
              <V>E</V> = <Frac n={<><V>N</V> · <V>t</V></>} d="1000" />
            </>
          ),
          substituted: (
            <>
              {fmtInt(r.power)} · ({hours} · 30) / 1000 = <b>{fmt(r.kwh, 1)} kWh</b>
            </>
          ),
          variables: [
            { symbol: <V>N</V>, name: k('f.n'), unit: 'W', value: String(WATTS[appliance]) },
            { symbol: <V>t</V>, name: k('f.t'), unit: 'h', value: String(hours * 30) },
          ],
          explanation: k('f.explain'),
        },
      ]}
      scene={
        <>
          <LabLights />
          <Bench width={3} depth={1.4} />
          {Array.from({ length: count }, (_, i) => (
            <Block key={i} at={[-1.1 + (i % 5) * 0.28, 0.12 + Math.floor(i / 5) * 0.3, 0]} size={[0.2, 0.22, 0.2]} color={COLOR[appliance]} />
          ))}
          {/* The electricity meter. */}
          <Block at={[0.85, bar / 2, 0]} size={[0.3, bar, 0.3]} color="#e5534b" />
          <Label3D lines={[label]} position={[0.85, bar + 0.18, 0]} height={0.13} />
          <Label3D lines={[`${k(`opts.appliance.${appliance}`)} × ${count}`]} position={[-0.55, 0.9, 0]} height={0.11} />
        </>
      }
      camera={{ position: [0, 1.3, 3.2], target: [0, 0.6, 0] }}
      label={label}
      hint={k(appliance === 'bulb' ? 'hintBulb' : 'hint')}
      onReset={() => {
        setCount(4)
        setHours(5)
        setTariff(600)
      }}
      values={{ bulb: fmt(monthly('bulb', 4, 5, 600).kwh, 0), led: fmt(monthly('led', 4, 5, 600).kwh, 0) }}
    />
  )
}
