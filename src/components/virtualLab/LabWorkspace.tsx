import { clsx } from 'clsx'
import { useEffect, useRef, useState, type DragEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { CHEMISTRY_ITEM_BY_ID } from '../../data/chemistryItems'
import { labRole } from '../../lib/chemistry/lab/labItems'
import { phOf, ROOM_TEMP } from '../../lib/chemistry/lab/mixture'
import { pick } from '../../lib/chemistry/types'
import {
  balanceGross,
  itemOf,
  roleOf,
  targetAt,
  useVirtualLab,
  vesselUnder,
  WORLD,
  type InteractionResult,
  type LabObject,
} from '../../store/virtualLab'
import { ITEM_DRAG_TYPE } from '../lab/chemistryItemFormat'
import { LabObjectView, type HandleKind } from './LabObjectView'

type Gesture =
  | { kind: 'pan'; startX: number; startY: number; pan: { x: number; y: number }; moved: boolean }
  | { kind: 'move'; key: number; dx: number; dy: number; origin: { x: number; y: number }; startX: number; startY: number; moved: boolean }
  | { kind: 'rotate'; key: number; cx: number; cy: number }
  | { kind: 'resize'; key: number; cx: number; cy: number; dist: number; scale: number }

const fmt = (v: number, digits: number, lang: string) => new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v)

const watchText = (ms: number) => {
  const s = ms / 1000
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`
}

/**
 * The bench: a large dark worktop the user zooms and pans, with every placed object on it.
 * Handles dragging objects (and using them on each other by dropping one onto another), the
 * rotate/resize handles, panning the view and items dropped in from the library.
 */
export function LabWorkspace({ onResult }: { onResult: (r: InteractionResult) => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const objects = useVirtualLab((s) => s.objects)
  const effects = useVirtualLab((s) => s.effects)
  const selected = useVirtualLab((s) => s.selected)
  const zoom = useVirtualLab((s) => s.zoom)
  const pan = useVirtualLab((s) => s.pan)
  const tool = useVirtualLab((s) => s.tool)
  const settings = useVirtualLab((s) => s.settings)
  const lab = useVirtualLab.getState
  const viewport = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const [hoverTarget, setHoverTarget] = useState<number | null>(null)
  const [pouring, setPouring] = useState<{ key: number; dir: number } | null>(null)
  const [panning, setPanning] = useState(false)
  // Running stopwatches redraw ten times a second.
  const watching = objects.some((o) => o.watch?.since != null)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!watching) return
    const id = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(id)
  }, [watching])

  const toWorld = (clientX: number, clientY: number) => {
    const r = viewport.current!.getBoundingClientRect()
    const { pan: p, zoom: z } = lab()
    return { x: (clientX - r.left - p.x) / z, y: (clientY - r.top - p.y) / z }
  }

  // Ctrl/⌘ + wheel zooms around the cursor (a plain wheel keeps scrolling the page).
  useEffect(() => {
    const el = viewport.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const { zoom: z, setZoom } = lab()
      setZoom(z * Math.exp(-e.deltaY * 0.0015), { x: e.clientX - r.left, y: e.clientY - r.top })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [lab])

  const pour = (key: number, target: LabObject, from: LabObject) => {
    setPouring({ key, dir: target.x >= from.x ? 1 : -1 })
    window.setTimeout(() => setPouring((p) => (p?.key === key ? null : p)), 650)
  }

  const onObjectPointerDown = (e: PointerEvent<HTMLElement>, obj: LabObject, handle: HandleKind) => {
    if (e.button !== 0 || lab().tool === 'pan') return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    viewport.current?.focus({ preventScroll: true })
    lab().select(obj.key)
    const p = toWorld(e.clientX, e.clientY)
    if (handle === 'rotate') gesture.current = { kind: 'rotate', key: obj.key, cx: obj.x, cy: obj.y }
    else if (handle === 'resize') gesture.current = { kind: 'resize', key: obj.key, cx: obj.x, cy: obj.y, dist: Math.max(10, Math.hypot(p.x - obj.x, p.y - obj.y)), scale: obj.scale }
    else gesture.current = { kind: 'move', key: obj.key, dx: p.x - obj.x, dy: p.y - obj.y, origin: { x: obj.x, y: obj.y }, startX: e.clientX, startY: e.clientY, moved: false }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.button !== 1) return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { kind: 'pan', startX: e.clientX, startY: e.clientY, pan: lab().pan, moved: false }
    setPanning(true)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current
    if (!g) return
    const { move, setTransform, setPan, objects: objs } = lab()
    if (g.kind === 'pan') {
      if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) > 3) g.moved = true
      setPan({ x: g.pan.x + e.clientX - g.startX, y: g.pan.y + e.clientY - g.startY })
      return
    }
    const p = toWorld(e.clientX, e.clientY)
    if (g.kind === 'rotate') {
      let deg = (Math.atan2(p.y - g.cy, p.x - g.cx) * 180) / Math.PI + 90
      if (lab().settings.snap) deg = Math.round(deg / 5) * 5
      setTransform(g.key, { rotation: deg })
      return
    }
    if (g.kind === 'resize') {
      setTransform(g.key, { scale: Math.round(((g.scale * Math.hypot(p.x - g.cx, p.y - g.cy)) / g.dist) * 20) / 20 })
      return
    }
    if (!g.moved && Math.hypot(e.clientX - g.startX, e.clientY - g.startY) < 4) return
    g.moved = true
    move(g.key, p.x - g.dx, p.y - g.dy)
    const self = objs.find((o) => o.key === g.key)
    const item = self && itemOf(self)
    setHoverTarget(item ? (targetAt(objs, p.x, p.y, item, g.key)?.key ?? null) : null)
  }

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current
    gesture.current = null
    setPanning(false)
    setHoverTarget(null)
    if (!g) return
    if (g.kind === 'pan') {
      if (!g.moved && (e.target as HTMLElement).closest('[data-object]') === null) lab().select(null)
      return
    }
    if (g.kind !== 'move' || !g.moved) return
    const { objects: objs, apply, move, settle } = lab()
    const p = toWorld(e.clientX, e.clientY)
    const self = objs.find((o) => o.key === g.key)
    const item = self && itemOf(self)
    const under = item ? targetAt(objs, p.x, p.y, item, g.key) : null
    if (self && under && item) {
      // Using one object on another: it goes back to where it was, with a short pour.
      move(g.key, g.origin.x, g.origin.y)
      pour(g.key, under, { ...self, ...g.origin })
      onResult(apply({ kind: 'object', key: g.key }, under.key))
      return
    }
    if (lab().settings.snap && self) move(g.key, Math.round(self.x / 5) * 5, Math.round(self.y / 5) * 5)
    settle(g.key)
  }

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes(ITEM_DRAG_TYPE)) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    const id = e.dataTransfer.getData(ITEM_DRAG_TYPE)
    const item = CHEMISTRY_ITEM_BY_ID[id]
    if (!item) return
    e.preventDefault()
    const p = toWorld(e.clientX, e.clientY)
    const { objects: objs, apply, add, settle } = lab()
    const role = labRole(item)
    const under = role === 'reagent' || role === 'matches' ? targetAt(objs, p.x, p.y, item) : null
    if (under) {
      onResult(apply({ kind: 'item', itemId: id }, under.key))
      return
    }
    const obj = add(id, p)
    if (!obj) onResult({ ok: false, message: 'vlab.msg.benchFull' })
    else settle(obj.key)
  }

  const reading = (o: LabObject): string | null => {
    switch (roleOf(o)) {
      case 'thermometer': {
        const v = vesselUnder(objects, o)
        return `${fmt(v?.contents?.temperature ?? ROOM_TEMP, 1, lang)} °C`
      }
      case 'ph-meter': {
        const v = vesselUnder(objects, o)
        const ph = v?.contents ? phOf(v.contents) : null
        return ph === null ? 'pH —' : `pH ${fmt(ph, 2, lang)}`
      }
      case 'balance': {
        const grams = balanceGross(objects, o) - (o.tare ?? 0)
        return `${fmt(grams, 2, lang)} g`
      }
      case 'stopwatch': {
        const w = o.watch
        return w ? watchText(w.elapsed + (w.since != null ? Math.max(0, now - w.since) : 0)) : null
      }
      default:
        return null
    }
  }

  const volumeLabel = (o: LabObject) => {
    const c = o.contents
    if (!c || roleOf(o) !== 'vessel') return null
    const parts = [t('vlab.units.mL', { value: fmt(c.volume, c.volume < 10 ? 1 : 0, lang) })]
    if (Math.abs(c.temperature - ROOM_TEMP) >= 1) parts.push(`${fmt(c.temperature, 0, lang)} °C`)
    return parts.join(' · ')
  }

  const grid = 50 * zoom
  return (
    <div
      ref={viewport}
      tabIndex={-1}
      role="application"
      aria-label={t('vlab.workspace.label')}
      aria-describedby="vlab-help"
      className={clsx('relative h-full w-full touch-none overflow-hidden bg-[#323845] outline-none select-none', tool === 'pan' || panning ? 'cursor-grabbing' : 'cursor-default')}
      style={
        settings.showGrid
          ? {
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
              backgroundSize: `${grid}px ${grid}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`,
            }
          : undefined
      }
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        gesture.current = null
        setPanning(false)
        setHoverTarget(null)
      }}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: WORLD.w, height: WORLD.h, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
                {objects.map((o) => {
          const item = itemOf(o)
          if (!item) return null
          return (
            <LabObjectView
              key={o.key}
              obj={o}
              item={item}
              name={pick(item.name, lang)}
              selected={selected === o.key}
              target={hoverTarget === o.key}
              tilt={pouring?.key === o.key ? pouring.dir * 40 : 0}
              effects={effects.filter((f) => f.objectKey === o.key)}
              reading={reading(o)}
              showLabel={settings.showLabels}
              volumeLabel={volumeLabel(o)}
              onPointerDown={onObjectPointerDown}
            />
          )
        })}
      </div>
      {!objects.length && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center p-8">
          <p className="max-w-md rounded-2xl border border-dashed border-white/15 bg-black/25 px-6 py-5 text-center text-sm leading-relaxed text-white/70">{t('vlab.workspace.empty')}</p>
        </div>
      )}
    </div>
  )
}

