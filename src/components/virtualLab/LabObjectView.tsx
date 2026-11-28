import { clsx } from 'clsx'
import { RotateCw } from 'lucide-react'
import { memo, type PointerEvent } from 'react'
import type { ChemistryItem } from '../../data/chemistryItems'
import { HEATERS, VESSEL_SHAPES, vesselCapacity, worldSize } from '../../lib/chemistry/lab/labItems'
import { EFFECTS } from '../../lib/chemistry/reactionCatalog'
import type { ActiveEffect, LabObject } from '../../store/virtualLab'
import { ItemPicture } from '../chemistry/ItemPicture'
import { EffectCanvas } from './EffectCanvas'
import { VesselContents } from './VesselContents'

export type HandleKind = 'move' | 'rotate' | 'resize'

/**
 * One object on the bench, positioned in world pixels. Draws the item, its contents, burner
 * flames and running effects, a name tag, an instrument reading and, when selected, the rotate
 * and resize handles. Pointer handling lives in the workspace, which reads `data-handle`.
 */
export const LabObjectView = memo(function LabObjectView({
  obj,
  item,
  name,
  selected,
  target,
  tilt,
  effects,
  reading,
  showLabel,
  volumeLabel,
  onPointerDown,
}: {
  obj: LabObject
  item: ChemistryItem
  name: string
  selected: boolean
  /** Highlight as a place the dragged item can be used on. */
  target: boolean
  /** Extra rotation while pouring (degrees). */
  tilt: number
  effects: ActiveEffect[]
  reading: string | null
  showLabel: boolean
  volumeLabel: string | null
  onPointerDown: (e: PointerEvent<HTMLElement>, obj: LabObject, handle: HandleKind) => void
}) {
  const size = worldSize(item)
  const w = size.w * obj.scale
  const h = size.h * obj.scale
  const shape = VESSEL_SHAPES[item.id]
  const heater = HEATERS[item.id]
  const flameTest = effects.find((f) => f.at === 'above' && heater)
  const burnerFlame = item.id === 'bunsen-burner' ? 'bunsen-inner' : 'spirit-fire-blue'

  const effectBox = (f: ActiveEffect) => {
    const def = EFFECTS[f.effect]
    if (heater) {
      const ew = w * 0.5
      const eh = (ew * def.px.h) / def.px.w
      return { left: heater.flame[0] * w - ew / 2, top: heater.flame[1] * h - eh * 0.92, width: ew, height: eh }
    }
    const ew = w * (f.at === 'inside' ? 0.75 : 0.9)
    const eh = Math.min((ew * def.px.h) / def.px.w, f.at === 'inside' ? h * 0.8 : h * 1.4)
    const bottom = shape ? shape.bottom * h : h
    const mouth = shape ? shape.mouth * h : 0
    const surface = shape && obj.contents ? bottom - Math.min(1, obj.contents.volume / vesselCapacity(item)) * (shape.bottom - shape.top) * h : bottom
    const y = f.at === 'inside' ? bottom - eh : f.at === 'surface' ? surface - eh * 0.85 : mouth - eh * 0.95
    return { left: (w - ew) / 2, top: y, width: ew, height: eh }
  }

  return (
    <div
      data-object={obj.key}
      className="absolute"
      style={{ left: obj.x - w / 2, top: obj.y - h / 2, width: w, height: h, zIndex: obj.z, transform: `rotate(${obj.rotation + tilt}deg)`, transformOrigin: tilt ? '50% 30%' : '50% 50%', transition: 'transform 0.35s ease' }}
    >
      <div
        className={clsx('absolute inset-0 cursor-grab touch-none rounded-md active:cursor-grabbing', target && 'outline-2 outline-offset-4 outline-[#2ccfb5] outline-dashed')}
        onPointerDown={(e) => onPointerDown(e, obj, 'move')}
      >
        {shape && obj.contents && !shape.front && <VesselContents item={item} shape={shape} contents={obj.contents} capacity={vesselCapacity(item)} />}
        <ItemPicture item={item} className="pointer-events-none absolute inset-0 h-full w-full select-none" animate={item.category === 'reaction'} />
        {shape && obj.contents && shape.front && <VesselContents item={item} shape={shape} contents={obj.contents} capacity={vesselCapacity(item)} />}
      </div>

      {heater && obj.lit && !flameTest && <Flame box={effectBox({ effect: burnerFlame, at: 'above' } as ActiveEffect)} effect={burnerFlame} />}
      {effects.map((f) => (
        <Flame key={f.id} box={effectBox(f)} effect={f.effect} color={f.color} />
      ))}

      {(showLabel || selected) && (
        <div className="pointer-events-none absolute top-full left-1/2 mt-1 flex -translate-x-1/2 flex-col items-center gap-0.5" style={{ transform: `translateX(-50%) rotate(${-obj.rotation - tilt}deg)` }}>
          <span className="max-w-44 truncate rounded bg-black/60 px-1.5 py-0.5 text-[11px] whitespace-nowrap text-white">{name}</span>
          {volumeLabel && <span className="rounded bg-black/40 px-1 text-[10px] whitespace-nowrap text-white/85 tabular-nums">{volumeLabel}</span>}
        </div>
      )}
      {reading && (
        <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md border border-[#2ccfb5]/60 bg-[#0b1f1c] px-1.5 py-0.5 font-mono text-xs whitespace-nowrap text-[#6be3cf] shadow" style={{ transform: `translateX(-50%) rotate(${-obj.rotation}deg)` }}>
          {reading}
        </span>
      )}

      {selected && (
        <>
          <div className="pointer-events-none absolute -inset-1.5 rounded-lg border-2 border-[#2ccfb5]" />
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            data-handle="rotate"
            onPointerDown={(e) => onPointerDown(e, obj, 'rotate')}
            className="absolute -top-9 left-1/2 grid h-6 w-6 -translate-x-1/2 cursor-grab touch-none place-items-center rounded-full border-2 border-[#2ccfb5] bg-[#151b26] text-[#6be3cf]"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            data-handle="resize"
            onPointerDown={(e) => onPointerDown(e, obj, 'resize')}
            className="absolute -right-3 -bottom-3 h-5 w-5 cursor-nwse-resize touch-none rounded-sm border-2 border-[#2ccfb5] bg-[#151b26]"
          />
        </>
      )}
    </div>
  )
})

function Flame({ box, effect, color }: { box: { left: number; top: number; width: number; height: number }; effect: ActiveEffect['effect']; color?: string }) {
  return (
    <div className="pointer-events-none absolute" style={box}>
      <EffectCanvas effect={effect} color={color} className="h-full w-full" />
    </div>
  )
}
