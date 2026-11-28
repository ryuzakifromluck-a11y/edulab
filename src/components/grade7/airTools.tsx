/** Interactive tools of chapter IV: what air is made of, what a fire needs and the parts of a flame. */
import { clsx } from 'clsx'
import { useState } from 'react'
import { AIR_GASES, FLAME_ZONES, fireState, FUELS, roomOxygen, type FireState, type Fuel } from '../../data/grade7Chemistry/air'
import type { Tri } from '../../data/grade7Chemistry/types'
import { ParamSlider } from '../lab/controls'
import { useTri } from './useTri'

const T = {
  composition: ['Dry air by volume', 'Quruq havoning hajmiy tarkibi', 'Состав сухого воздуха по объёму'],
  squares: ['Each square is 1 % of the air (the smallest parts share the last one).', 'Har bir kvadrat havoning 1 % i (eng kichik qismlar oxirgisida).', 'Каждый квадрат — 1 % воздуха (самые малые части делят последний).'],
  room: ['Oxygen in a room', 'Xonadagi kislorod', 'Кислород в комнате'],
  length: ['Length', 'Uzunligi', 'Длина'],
  width: ['Width', 'Eni', 'Ширина'],
  height: ['Height', 'Balandligi', 'Высота'],
  fuel: ['Fuel', 'Yonuvchi modda', 'Горючее'],
  present: ['Fuel is there', 'Yonuvchi modda bor', 'Горючее есть'],
  oxygen: ['Oxygen in the air', 'Havodagi kislorod', 'Кислород в воздухе'],
  temperature: ['Temperature of the fuel', 'Moddaning harorati', 'Температура вещества'],
  ignition: ['Catches fire at about', 'Yonish harorati taxminan', 'Воспламеняется примерно при'],
  model: ['A model with rounded values. Never try it for real.', 'Yaxlitlangan qiymatli model. Hech qachon oʻzingiz sinab koʻrmang.', 'Модель с округлёнными значениями. Никогда не пробуйте по-настоящему.'],
} satisfies Record<string, Tri>

const STATES: Record<FireState, Tri> = {
  noFuel: ['No fire: there is nothing to burn.', 'Olov yoʻq: yonadigan modda yoʻq.', 'Огня нет: гореть нечему.'],
  noOxygen: ['No fire: below about 15 % oxygen a flame cannot live.', 'Olov yoʻq: kislorod 15 % dan kam boʻlsa yonish boʻlmaydi.', 'Огня нет: при кислороде ниже 15 % горение невозможно.'],
  tooCold: ['No fire yet: the fuel has not reached its ignition temperature.', 'Hali olov yoʻq: modda yonish haroratigacha qizimagan.', 'Огня пока нет: вещество не достигло температуры воспламенения.'],
  burning: ['It burns.', 'Yonmoqda.', 'Горит.'],
  fierce: ['It burns fiercely: with much oxygen the fire is very hard to put out.', 'Shiddat bilan yonmoqda: kislorod koʻp boʻlsa olovni oʻchirish juda qiyin.', 'Горит бурно: при избытке кислорода потушить очень трудно.'],
}

const chip = (active: boolean) => clsx('rounded-lg border px-3 py-1.5 text-sm font-medium', active ? 'border-brand bg-brand-soft text-ink' : 'border-line text-muted hover:text-ink')

export function AirTool() {
  const s = useTri()
  const [length, setLength] = useState(4)
  const [width, setWidth] = useState(4)
  const [height, setHeight] = useState(3)
  // 78 squares of nitrogen, 21 of oxygen, 1 for everything else.
  const squares = [...Array(78).fill(AIR_GASES[0].color), ...Array(21).fill(AIR_GASES[1].color), AIR_GASES[2].color] as string[]
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="text-sm font-semibold text-ink">{s(T.composition)}</h3>
        <div className="mt-3 grid w-60 grid-cols-10 gap-1" aria-hidden>
          {squares.map((color, i) => (
            <span key={i} className="h-5 w-5 rounded-sm" style={{ backgroundColor: color }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-col gap-1 text-sm text-ink">
          {AIR_GASES.map((gas) => (
            <li key={gas.percent} className="flex items-center gap-2">
              <span aria-hidden className="h-3 w-3 rounded-sm" style={{ backgroundColor: gas.color }} />
              {s(gas.name)} — <b className="tabular">{gas.percent} %</b>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">{s(T.squares)}</p>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-ink">{s(T.room)}</h3>
        <ParamSlider label={s(T.length)} value={length} min={2} max={12} step={1} unit="m" onChange={setLength} />
        <ParamSlider label={s(T.width)} value={width} min={2} max={10} step={1} unit="m" onChange={setWidth} />
        <ParamSlider label={s(T.height)} value={height} min={2} max={5} step={1} unit="m" onChange={setHeight} />
        <p className="tabular rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink" role="status">
          {length} · {width} · {height} = {length * width * height} m³ · 0.21 = <b>{roomOxygen(length, width, height).toFixed(2)} m³ O₂</b>
        </p>
      </div>
    </div>
  )
}

export function FireTool() {
  const s = useTri()
  const [hasFuel, setHasFuel] = useState(true)
  const [fuel, setFuel] = useState<Fuel>('paper')
  const [oxygen, setOxygen] = useState(21)
  const [temperature, setTemperature] = useState(20)
  const state = fireState(hasFuel, fuel, oxygen, temperature)
  const alight = state === 'burning' || state === 'fierce'
  const size = state === 'fierce' ? 1.35 : 1
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s(T.fuel)}>
          <span className="text-sm font-semibold text-ink">{s(T.fuel)}:</span>
          {(Object.keys(FUELS) as Fuel[]).map((f) => (
            <button key={f} type="button" aria-pressed={fuel === f} className={chip(fuel === f)} onClick={() => setFuel(f)}>
              {s(FUELS[f].name)}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={hasFuel} onChange={(e) => setHasFuel(e.target.checked)} />
          {s(T.present)}
        </label>
        <ParamSlider label={s(T.oxygen)} value={oxygen} min={0} max={40} step={1} unit="%" onChange={setOxygen} />
        <ParamSlider label={s(T.temperature)} value={temperature} min={20} max={400} step={10} unit="°C" onChange={setTemperature} />
        <p className="text-xs text-muted">
          {s(T.ignition)} {FUELS[fuel].ignition} °C. {s(T.model)}
        </p>
      </div>
      <div className="flex flex-col items-center gap-2">
        <svg viewBox="0 0 160 160" className="h-44 w-44" role="img" aria-label={s(STATES[state])}>
          {alight && (
            <g transform={`translate(80 120) scale(${size}) translate(-80 -120)`}>
              <path d="M80 20 C100 55 118 75 110 100 C104 122 56 122 50 100 C42 75 62 55 80 20Z" fill="#f97316" />
              <path d="M80 60 C92 80 100 92 95 105 C90 118 70 118 65 105 C60 92 70 80 80 60Z" fill="#facc15" />
            </g>
          )}
          {hasFuel && <rect x={35} y={120} width={90} height={14} rx={5} fill={fuel === 'paper' ? '#e5e7eb' : fuel === 'petrol' ? '#b45309' : '#fde68a'} />}
          <rect x={25} y={134} width={110} height={8} rx={3} fill="#6b7280" />
        </svg>
        <p role="status" className={clsx('rounded-xl px-3 py-2 text-center text-sm', alight ? 'bg-warn-soft text-warn' : 'bg-surface-2 text-muted')}>
          {s(STATES[state])}
        </p>
      </div>
    </div>
  )
}

const ZONE_PATHS = ['M80 15 C100 55 125 85 115 118 C106 148 54 148 45 118 C35 85 60 55 80 15Z', 'M80 55 C96 80 108 100 101 120 C94 142 66 142 59 120 C52 100 64 80 80 55Z', 'M80 100 C90 112 96 122 92 130 C87 140 73 140 68 130 C64 122 70 112 80 100Z']
const ZONE_COLORS = ['#fb923c', '#facc15', '#60a5fa']

export function FlameTool() {
  const s = useTri()
  const [zone, setZone] = useState(0)
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 160 190" className="h-56 w-48" aria-hidden>
        {ZONE_PATHS.map((d, i) => (
          <path key={i} d={d} fill={ZONE_COLORS[i]} opacity={zone === i ? 1 : 0.45} stroke={zone === i ? '#ffffff' : 'none'} strokeWidth={2} onClick={() => setZone(i)} className="cursor-pointer" />
        ))}
        <rect x={77} y={134} width={6} height={20} fill="#9ca3af" />
        <path d="M45 155 h70 l12 28 H33z" fill="#93c5fd" opacity={0.5} />
      </svg>
      <div className="flex min-w-60 flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {FLAME_ZONES.map((z, i) => (
            <button key={i} type="button" aria-pressed={zone === i} className={chip(zone === i)} onClick={() => setZone(i)}>
              {s(z.name)}
            </button>
          ))}
        </div>
        <p role="status" className="rounded-xl bg-surface-2 px-4 py-3 text-sm leading-relaxed text-ink">
          {s(FLAME_ZONES[zone].text)}
        </p>
      </div>
    </div>
  )
}
