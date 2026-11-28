import { create } from 'zustand'
import { CHEMISTRY_ITEM_BY_ID, type ChemistryItem } from '../data/chemistryItems'
import { DROP_ML, DROPPER_ML, emptyMass, HEATERS, labRole, SUPPORTS, vesselCapacity, worldSize, type LabRole } from '../lib/chemistry/lab/labItems'
import { addTo, emptyMixture, heatStep, ignite, isEmpty, portion, ROOM_TEMP, soluteMass, split, type Mixture, type ReactionEvent } from '../lib/chemistry/lab/mixture'
import { RULE_BY_ID, type EffectPlace } from '../lib/chemistry/lab/rules'
import { reagentFor, type SolidSource } from '../lib/chemistry/lab/species'
import type { EffectId } from '../lib/chemistry/reactionCatalog'
import { playSound } from '../lib/chemistry/soundManager'

/**
 * State of the Chemistry Virtual Laboratory: the objects on the bench (with their positions,
 * rotation, size and contents), the view (zoom and pan), running visual effects and the reaction
 * log. Objects are placed in "world" pixels on a fixed-size bench; the view scales it.
 */

export const WORLD = { w: 2400, h: 1350 }
/** Bench surface height (world px from the top) where items stand by default. */
export const TABLE_Y = 1150
export const MAX_OBJECTS = 60
export const ZOOM = { min: 0.3, max: 2.5 }

export interface LabObject {
  key: number
  itemId: string
  /** Centre in world px. */
  x: number
  y: number
  /** Degrees, clockwise. */
  rotation: number
  /** Size multiplier. */
  scale: number
  z: number
  contents?: Mixture
  /** Burners: flame lit. */
  lit?: boolean
  /** Stopwatch: ms counted so far and when it was last started. */
  watch?: { elapsed: number; since: number | null }
  /** Balance: tare in grams. */
  tare?: number
}

export interface ActiveEffect {
  id: number
  objectKey: number
  effect: EffectId
  at: EffectPlace
  color?: string
  until: number
}

export interface LogEntry {
  id: number
  ruleId: string
  objectKey: number
  itemId: string
  time: number
}

export interface LabSettings {
  /** mL poured from a bottle or vessel in one go. */
  pourMl: number
  /** g of solid added with the spatula. */
  solidG: number
  showLabels: boolean
  showGrid: boolean
  snap: boolean
}

export type LabTool = 'select' | 'pan'

/** What the user is applying to a target: an item from the library or an object on the bench. */
export type LabSource = { kind: 'item'; itemId: string } | { kind: 'object'; key: number }

/** Outcome of an action: an i18n key (and its values) for the status line. */
export interface InteractionResult {
  ok: boolean
  message: string
  params?: Record<string, string | number | undefined>
}

export interface SavedLab {
  id: string
  name: string
  savedAt: number
  objects: LabObject[]
}

interface LabState {
  objects: LabObject[]
  nextKey: number
  selected: number | null
  zoom: number
  pan: { x: number; y: number }
  tool: LabTool
  settings: LabSettings
  effects: ActiveEffect[]
  log: LogEntry[]
  libraryOpen: boolean
  /** Experiment name shown in the toolbar and used when saving. */
  name: string

  setName: (name: string) => void
  add: (itemId: string, at?: { x: number; y: number }) => LabObject | null
  move: (key: number, x: number, y: number) => void
  setTransform: (key: number, patch: Partial<Pick<LabObject, 'rotation' | 'scale'>>) => void
  remove: (key: number) => void
  duplicate: (key: number) => void
  toFront: (key: number) => void
  select: (key: number | null) => void
  clear: () => void
  setZoom: (zoom: number, around?: { x: number; y: number }) => void
  setPan: (pan: { x: number; y: number }) => void
  setTool: (tool: LabTool) => void
  setSettings: (patch: Partial<LabSettings>) => void
  setLibraryOpen: (open: boolean) => void
  /** Uses a source on a target object (pour, add, fill the dropper, light…). */
  apply: (source: LabSource, targetKey: number) => InteractionResult
  /** Snaps an object onto a support or into a vessel if it was dropped on one. */
  settle: (key: number) => void
  toggleLit: (key: number) => void
  empty: (key: number) => void
  dispense: (key: number, ml: number) => InteractionResult
  toggleWatch: (key: number) => void
  resetWatch: (key: number) => void
  setTare: (key: number, grams: number) => void
  /** Advances heating, boiling and timed effects by dt seconds. */
  tick: (dt: number) => void
  load: (objects: LabObject[], name?: string) => void
  dismissLog: () => void
}

// ---------------------------------------------------------------------------------------------
// Geometry helpers (rotation is ignored for hit tests; items are mostly upright).

export const itemOf = (o: LabObject): ChemistryItem | undefined => CHEMISTRY_ITEM_BY_ID[o.itemId]
export const roleOf = (o: LabObject): LabRole => {
  const item = itemOf(o)
  return item ? labRole(item) : 'prop'
}

export function boxOf(o: LabObject) {
  const item = itemOf(o)
  const s = item ? worldSize(item) : { w: 60, h: 60 }
  const w = s.w * o.scale
  const h = s.h * o.scale
  return { left: o.x - w / 2, right: o.x + w / 2, top: o.y - h / 2, bottom: o.y + h / 2, w, h }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const clampPos = (x: number, y: number) => ({ x: clamp(x, 20, WORLD.w - 20), y: clamp(y, 20, WORLD.h - 20) })

/** The topmost object at a world point, optionally skipping one. */
export function objectAt(objects: LabObject[], x: number, y: number, skip?: number) {
  let hit: LabObject | null = null
  for (const o of objects) {
    if (o.key === skip) continue
    const b = boxOf(o)
    if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom && (!hit || o.z > hit.z)) hit = o
  }
  return hit
}

/** The topmost object at a world point that `item` can be used on (looks behind stands and the like). */
export function targetAt(objects: LabObject[], x: number, y: number, item: ChemistryItem, skip?: number) {
  return objectAt(
    objects.filter((o) => canReceive(o, item)),
    x,
    y,
    skip,
  )
}

/** How strongly a lit burner heats a vessel: the vessel must sit just above the flame. */
export function heatingOf(objects: LabObject[], vessel: LabObject) {
  const v = boxOf(vessel)
  let best: { max: number; strength: number } | null = null
  for (const o of objects) {
    if (!o.lit) continue
    const spec = HEATERS[o.itemId]
    if (!spec) continue
    const b = boxOf(o)
    const flameX = b.left + spec.flame[0] * b.w
    const flameY = b.top + spec.flame[1] * b.h
    const gap = flameY - v.bottom
    if (Math.abs(vessel.x - flameX) > Math.max(30, v.w / 2) || gap < -v.h * 0.6 || gap > 140) continue
    const strength = clamp(1 - Math.max(0, gap - 20) / 140, 0.15, 1)
    if (!best || strength > best.strength) best = { max: spec.max, strength }
  }
  return best
}

/** The vessel a probe (thermometer, pH meter) is dipped into, if any. */
export function vesselUnder(objects: LabObject[], probe: LabObject) {
  const b = boxOf(probe)
  const tipY = b.bottom - b.h * 0.04
  let hit: LabObject | null = null
  for (const o of objects) {
    if (o.key === probe.key || roleOf(o) !== 'vessel') continue
    const v = boxOf(o)
    if (probe.x >= v.left && probe.x <= v.right && tipY >= v.top && tipY <= v.bottom && (!hit || o.z > hit.z)) hit = o
  }
  return hit
}

/** Objects resting on a balance pan. */
export function onBalance(objects: LabObject[], balance: LabObject) {
  const b = boxOf(balance)
  const panY = b.top + b.h * SUPPORTS.balance.top
  return objects.filter((o) => {
    if (o.key === balance.key) return false
    const ob = boxOf(o)
    return Math.abs(ob.bottom - panY) < 12 && o.x > b.left && o.x < b.right
  })
}

/** Mass of an object for the balance (g): glass plus contents (1 mL of solution ≈ 1 g). */
export function massOf(o: LabObject) {
  const item = itemOf(o)
  if (!item) return 0
  const glass = item.capacity || o.contents ? emptyMass(item) : labRole(item) === 'reagent' ? 120 : 60
  return glass + (o.contents ? o.contents.volume + soluteMass(o.contents) : 0)
}

/** What a balance shows before tare: everything standing on its pan. */
export const balanceGross = (objects: LabObject[], balance: LabObject) => onBalance(objects, balance).reduce((g, o) => g + massOf(o), 0)

// ---------------------------------------------------------------------------------------------
// Saving

const SAVES_KEY = 'edulab-vlab-saves-v1'
const CURRENT_KEY = 'edulab-vlab-current-v1'

const readJson = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** Keeps only objects whose item still exists and whose fields look right. */
export function sanitize(raw: unknown): LabObject[] {
  if (!Array.isArray(raw)) return []
  const out: LabObject[] = []
  for (const o of raw.slice(0, MAX_OBJECTS) as Partial<LabObject>[]) {
    if (!o || typeof o.itemId !== 'string' || !CHEMISTRY_ITEM_BY_ID[o.itemId]) continue
    const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d)
    const c = o.contents
    out.push({
      key: out.length + 1,
      itemId: o.itemId,
      ...clampPos(num(o.x, WORLD.w / 2), num(o.y, TABLE_Y - 100)),
      rotation: num(o.rotation, 0) % 360,
      scale: clamp(num(o.scale, 1), 0.3, 3),
      z: out.length + 1,
      contents:
        c && typeof c === 'object'
          ? { volume: Math.max(0, num(c.volume, 0)), temperature: num(c.temperature, ROOM_TEMP), species: typeof c.species === 'object' && c.species ? { ...c.species } : {} }
          : undefined,
      lit: o.lit === true,
      watch: o.watch ? { elapsed: num(o.watch.elapsed, 0), since: null } : undefined,
      tare: o.tare ? num(o.tare, 0) : undefined,
    })
  }
  return out
}

export const listSaves = (): SavedLab[] => readJson<SavedLab[]>(SAVES_KEY, []).filter((s) => s && typeof s.id === 'string')

export function saveLab(name: string, objects: LabObject[]): SavedLab | null {
  const entry: SavedLab = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, name: name.trim().slice(0, 80), savedAt: Date.now(), objects }
  const saves = [entry, ...listSaves()].slice(0, 30)
  return writeJson(SAVES_KEY, saves) ? entry : null
}

export function deleteSave(id: string) {
  writeJson(
    SAVES_KEY,
    listSaves().filter((s) => s.id !== id),
  )
}

export const persistCurrent = (objects: LabObject[]) => writeJson(CURRENT_KEY, objects)
const restoreCurrent = () => sanitize(readJson<unknown>(CURRENT_KEY, []))

// ---------------------------------------------------------------------------------------------

let effectId = 1
let logId = 1

const initialObjects = typeof window === 'undefined' ? [] : restoreCurrent()

export const useVirtualLab = create<LabState>((set, get) => {
  const update = (key: number, patch: (o: LabObject) => Partial<LabObject>) =>
    set((s) => ({ objects: s.objects.map((o) => (o.key === key ? { ...o, ...patch(o) } : o)) }))

  /** Shows the effects of reactions, logs them and plays their sounds. */
  const report = (target: LabObject, events: ReactionEvent[]) => {
    if (!events.length) return
    const now = Date.now()
    const effects: ActiveEffect[] = []
    const log: LogEntry[] = []
    for (const e of events) {
      const rule = RULE_BY_ID[e.ruleId]
      if (!rule) continue
      // Small heat-driven steps repeat every tick: log each reaction only once while it runs.
      const last = get().log[0]
      const repeat = last && last.ruleId === rule.id && last.objectKey === target.key && now - last.time < 4000
      if (!repeat) log.push({ id: logId++, ruleId: rule.id, objectKey: target.key, itemId: target.itemId, time: now })
      for (const fx of rule.effects ?? []) {
        effects.push({ id: effectId++, objectKey: target.key, effect: fx.effect, at: fx.at, color: fx.color, until: now + fx.seconds * 1000 })
      }
      if (rule.sound && !repeat) playSound(rule.sound, { volume: 0.7 })
    }
    set((s) => ({
      log: [...log.reverse(), ...s.log].slice(0, 50),
      effects: [...s.effects.filter((f) => !effects.some((n) => n.objectKey === f.objectKey && n.effect === f.effect)), ...effects],
    }))
  }

  const setContents = (key: number, contents: Mixture) => update(key, () => ({ contents }))

  /** Adds a portion to a vessel and reacts it. */
  const fill = (target: LabObject, added: Mixture): InteractionResult => {
    const item = itemOf(target)!
    const current = target.contents ?? emptyMixture()
    const room = vesselCapacity(item) - current.volume
    if (added.volume > 0 && room <= 0.01) return { ok: false, message: 'vlab.msg.full' }
    let portionIn = added
    if (added.volume > room) portionIn = split(added, room).taken
    const r = addTo(current, portionIn)
    setContents(target.key, r.mixture)
    report(target, r.events)
    return { ok: true, message: 'vlab.msg.done' }
  }

  const sourceAmount = (item: ChemistryItem) => {
    const r = reagentFor(item.id)!
    const { pourMl, solidG } = get().settings
    return r.kind === 'solution' ? pourMl : r.kind === 'solid' ? solidG : 100
  }

  return {
    objects: initialObjects,
    nextKey: initialObjects.length + 1,
    selected: null,
    zoom: 0.6,
    pan: { x: 0, y: 0 },
    tool: 'select',
    settings: { pourMl: 10, solidG: 1, showLabels: true, showGrid: false, snap: true },
    effects: [],
    log: [],
    libraryOpen: true,
    name: '',

    setName: (name) => set({ name: name.slice(0, 80) }),
    add: (itemId, at) => {
      const item = CHEMISTRY_ITEM_BY_ID[itemId]
      const { objects, nextKey } = get()
      if (!item || objects.length >= MAX_OBJECTS) return null
      const h = worldSize(item).h
      const p = clampPos(at?.x ?? WORLD.w / 2, at?.y ?? TABLE_Y - h / 2)
      const z = Math.max(0, ...objects.map((o) => o.z)) + 1
      const role = labRole(item)
      const obj: LabObject = {
        key: nextKey,
        itemId,
        ...p,
        rotation: 0,
        scale: 1,
        z,
        contents: role === 'vessel' || role === 'dropper' ? emptyMixture() : undefined,
        lit: role === 'heater' ? false : undefined,
        watch: role === 'stopwatch' ? { elapsed: 0, since: null } : undefined,
      }
      set({ objects: [...objects, obj], nextKey: nextKey + 1, selected: obj.key })
      return obj
    },
    move: (key, x, y) => update(key, () => clampPos(x, y)),
    setTransform: (key, patch) =>
      update(key, (o) => ({
        rotation: patch.rotation !== undefined ? ((patch.rotation % 360) + 360) % 360 : o.rotation,
        scale: patch.scale !== undefined ? clamp(patch.scale, 0.3, 3) : o.scale,
      })),
    remove: (key) => set((s) => ({ objects: s.objects.filter((o) => o.key !== key), selected: s.selected === key ? null : s.selected, effects: s.effects.filter((f) => f.objectKey !== key) })),
    duplicate: (key) => {
      const src = get().objects.find((o) => o.key === key)
      if (!src || get().objects.length >= MAX_OBJECTS) return
      const copy = get().add(src.itemId, { x: src.x + 40, y: src.y })
      if (copy) update(copy.key, () => ({ rotation: src.rotation, scale: src.scale, contents: src.contents ? { ...src.contents, species: { ...src.contents.species } } : undefined }))
    },
    toFront: (key) => update(key, () => ({ z: Math.max(0, ...get().objects.map((o) => o.z)) + 1 })),
    select: (key) => set({ selected: key }),
    clear: () => set({ objects: [], selected: null, effects: [], log: [], name: '' }),
    setZoom: (zoom, around) => {
      const { zoom: z0, pan } = get()
      const z = clamp(zoom, ZOOM.min, ZOOM.max)
      // Keep the world point under `around` (screen px in the viewport) in place.
      const a = around ?? { x: 0, y: 0 }
      set({ zoom: z, pan: { x: a.x - ((a.x - pan.x) * z) / z0, y: a.y - ((a.y - pan.y) * z) / z0 } })
    },
    setPan: (pan) => set({ pan }),
    setTool: (tool) => set({ tool }),
    setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
    setLibraryOpen: (libraryOpen) => set({ libraryOpen }),

    apply: (source, targetKey) => {
      const state = get()
      const target = state.objects.find((o) => o.key === targetKey)
      if (!target) return { ok: false, message: 'vlab.msg.nothing' }
      const targetRole = roleOf(target)
      const srcObj = source.kind === 'object' ? state.objects.find((o) => o.key === source.key) : undefined
      const srcItem = source.kind === 'item' ? CHEMISTRY_ITEM_BY_ID[source.itemId] : srcObj && itemOf(srcObj)
      if (!srcItem) return { ok: false, message: 'vlab.msg.nothing' }
      const srcRole = labRole(srcItem)

      // Lighting burners and testing gases with a lit splint.
      if (srcRole === 'matches') {
        if (targetRole === 'heater') {
          if (!target.lit) {
            update(target.key, () => ({ lit: true }))
            playSound('match')
          }
          return { ok: true, message: 'vlab.msg.lit' }
        }
        if (targetRole === 'vessel' && target.contents) {
          playSound('match')
          const r = ignite(target.contents)
          if (!r.events.length) return { ok: false, message: 'vlab.msg.nothingBurns' }
          setContents(target.key, r.mixture)
          report(target, r.events)
          return { ok: true, message: 'vlab.msg.splint' }
        }
        return { ok: false, message: 'vlab.msg.cannot' }
      }

      // Flame test: a salt or metal held in a lit burner colours the flame.
      if (targetRole === 'heater') {
        const r = reagentFor(srcItem.id)
        if (!target.lit) return { ok: false, message: 'vlab.msg.lightFirst' }
        if (r?.kind === 'solid' && (r as SolidSource).flame) {
          const now = Date.now()
          set((s) => ({
            effects: [...s.effects.filter((f) => !(f.objectKey === target.key && f.at === 'above')), { id: effectId++, objectKey: target.key, effect: 'fire', at: 'above', color: (r as SolidSource).flame, until: now + 5000 }],
            log: [{ id: logId++, ruleId: 'flame-test', objectKey: target.key, itemId: srcItem.id, time: now }, ...s.log].slice(0, 50),
          }))
          playSound('whoosh')
          return { ok: true, message: 'vlab.msg.flameTest' }
        }
        return { ok: false, message: 'vlab.msg.cannot' }
      }

      // Filling the dropper.
      if (targetRole === 'dropper' && (srcRole === 'reagent' || srcRole === 'vessel')) {
        const current = target.contents ?? emptyMixture()
        const room = DROPPER_ML - current.volume
        if (room <= 0.01) return { ok: false, message: 'vlab.msg.full' }
        if (srcRole === 'reagent') {
          const r = reagentFor(srcItem.id)!
          if (r.kind !== 'solution') return { ok: false, message: 'vlab.msg.cannot' }
          const res = addTo(current, portion(r, room))
          setContents(target.key, res.mixture)
          report(target, res.events)
        } else {
          const from = srcObj?.contents
          if (!from || from.volume <= 0.01) return { ok: false, message: 'vlab.msg.emptySource' }
          const { taken, rest } = split(from, room)
          setContents(srcObj!.key, rest)
          const res = addTo(current, taken)
          setContents(target.key, res.mixture)
          report(target, res.events)
        }
        playSound('drip')
        return { ok: true, message: 'vlab.msg.dropperFilled' }
      }

      if (targetRole !== 'vessel') return { ok: false, message: 'vlab.msg.cannot' }

      // A dropper: squeeze a few drops in, or suck liquid up when empty.
      if (srcRole === 'dropper' && srcObj) {
        const held = srcObj.contents ?? emptyMixture()
        if (held.volume <= 0.01) {
          const from = target.contents
          if (!from || from.volume <= 0.01) return { ok: false, message: 'vlab.msg.emptySource' }
          const { taken, rest } = split(from, DROPPER_ML)
          setContents(target.key, rest)
          setContents(srcObj.key, taken)
          playSound('drip')
          return { ok: true, message: 'vlab.msg.dropperFilled' }
        }
        const { taken, rest } = split(held, DROP_ML)
        setContents(srcObj.key, rest)
        playSound('drip')
        const res = fill(get().objects.find((o) => o.key === target.key)!, taken)
        return res.ok ? { ok: true, message: 'vlab.msg.drops', params: { count: Math.round(taken.volume * 20) } } : res
      }

      // A reagent from a bottle, jar or the library.
      if (srcRole === 'reagent') {
        const r = reagentFor(srcItem.id)!
        const amount = sourceAmount(srcItem)
        playSound(r.kind === 'solution' ? 'drip' : r.kind === 'gas' ? 'bubble' : 'click')
        const res = fill(target, portion(r, amount))
        return res.ok ? { ok: true, message: `vlab.msg.add.${r.kind}`, params: { amount } } : res
      }

      // Pouring from one vessel into another.
      if (srcRole === 'vessel' && srcObj) {
        const from = srcObj.contents
        if (!from || isEmpty(from)) return { ok: false, message: 'vlab.msg.emptySource' }
        const { taken, rest } = split(from, state.settings.pourMl)
        setContents(srcObj.key, rest)
        playSound('drip')
        const res = fill(get().objects.find((o) => o.key === target.key)!, taken)
        if (!res.ok) setContents(srcObj.key, from)
        return res.ok ? { ok: true, message: 'vlab.msg.poured', params: { amount: Math.round(taken.volume * 10) / 10 } } : res
      }
      return { ok: false, message: 'vlab.msg.cannot' }
    },

    settle: (key) => {
      const { objects, settings } = get()
      const o = objects.find((x) => x.key === key)
      if (!o) return
      const b = boxOf(o)
      const role = roleOf(o)
      // Probes snap into the vessel they are dropped on, tip near the bottom.
      if (role === 'thermometer' || role === 'ph-meter') {
        const v = objectAt(objects, o.x, b.bottom, key)
        if (v && roleOf(v) === 'vessel') {
          const vb = boxOf(v)
          update(key, () => ({ x: v.x + vb.w * 0.12, y: vb.bottom - vb.h * 0.08 - b.h / 2, z: v.z + 1 }))
        }
        return
      }
      if (!settings.snap) return
      // Anything else dropped onto a support stands on it.
      for (const s of [...objects].sort((a, c) => c.z - a.z)) {
        if (s.key === key || !SUPPORTS[s.itemId]) continue
        const sb = boxOf(s)
        const surface = sb.top + sb.h * SUPPORTS[s.itemId].top
        if (o.x < sb.left || o.x > sb.right || Math.abs(b.bottom - surface) > Math.max(40, b.h * 0.35)) continue
        update(key, () => ({ x: Math.abs(o.x - s.x) < sb.w * 0.2 ? s.x : o.x, y: surface - b.h / 2, z: Math.max(o.z, s.z + 1) }))
        return
      }
    },

    toggleLit: (key) => {
      const o = get().objects.find((x) => x.key === key)
      if (!o || roleOf(o) !== 'heater') return
      playSound(o.lit ? 'whoosh' : 'match')
      update(key, () => ({ lit: !o.lit }))
      if (o.lit) set((s) => ({ effects: s.effects.filter((f) => !(f.objectKey === key && f.at === 'above')) }))
    },
    empty: (key) => update(key, (o) => (o.contents ? { contents: emptyMixture() } : {})),
    dispense: (key, ml) => {
      const { objects } = get()
      const burette = objects.find((o) => o.key === key)
      if (!burette?.contents || burette.contents.volume <= 0.001) return { ok: false, message: 'vlab.msg.emptySource' }
      const b = boxOf(burette)
      // The flask under the tap.
      const target = objects
        .filter((o) => o.key !== key && roleOf(o) === 'vessel')
        .filter((o) => {
          const v = boxOf(o)
          return Math.abs(o.x - burette.x) < v.w / 2 && v.top >= b.bottom - 40 && v.top - b.bottom < 260
        })
        .sort((a, c) => boxOf(a).top - boxOf(c).top)[0]
      if (!target) return { ok: false, message: 'vlab.msg.noVesselBelow' }
      const { taken, rest } = split(burette.contents, ml)
      setContents(key, rest)
      playSound('drip', { volume: 0.5 })
      const res = fill(target, taken)
      return res.ok ? { ok: true, message: 'vlab.msg.dispensed', params: { amount: Math.round(taken.volume * 100) / 100 } } : res
    },
    toggleWatch: (key) =>
      update(key, (o) => {
        const w = o.watch ?? { elapsed: 0, since: null }
        const now = Date.now()
        return { watch: w.since === null ? { elapsed: w.elapsed, since: now } : { elapsed: w.elapsed + now - w.since, since: null } }
      }),
    resetWatch: (key) => update(key, () => ({ watch: { elapsed: 0, since: null } })),
    setTare: (key, grams) => update(key, () => ({ tare: grams })),

    tick: (dt) => {
      const now = Date.now()
      const { objects } = get()
      const reports: [LabObject, ReactionEvent[]][] = []
      const boiling: number[] = []
      let changed = false
      const next = objects.map((o) => {
        if (!o.contents || roleOf(o) !== 'vessel') return o
        const heat = heatingOf(objects, o)
        const c = o.contents
        if (!heat && Math.abs(c.temperature - ROOM_TEMP) < 0.05) return o
        const r = heatStep(c, dt, heat)
        if (r.boiling) boiling.push(o.key)
        if (r.events.length) reports.push([o, r.events])
        changed = true
        return { ...o, contents: r.mixture }
      })
      const live = get().effects.filter((f) => f.until > now)
      const vapour: ActiveEffect[] = boiling
        .filter((k) => !live.some((f) => f.objectKey === k && f.effect === 'vapor'))
        .map((k) => ({ id: effectId++, objectKey: k, effect: 'vapor', at: 'above', until: now + 1500 }))
      const refreshed = live.map((f) => (f.effect === 'vapor' && boiling.includes(f.objectKey) ? { ...f, until: now + 1500 } : f))
      if (changed || vapour.length || live.length !== get().effects.length) set({ objects: changed ? next : objects, effects: [...refreshed, ...vapour] })
      for (const [o, events] of reports) report(o, events)
    },

    load: (objects, name) => {
      const clean = sanitize(objects)
      set({ objects: clean, nextKey: clean.length + 1, selected: null, effects: [], log: [], name: name ?? get().name })
    },
    dismissLog: () => set({ log: [] }),
  }
})

/** Whether using `source` on `target` does something (used to highlight drop targets). */
export const canReceive = (target: LabObject, source: ChemistryItem) => {
  const tr = roleOf(target)
  const sr = labRole(source)
  if (sr === 'matches') return tr === 'heater' || tr === 'vessel'
  if (tr === 'heater') return sr === 'reagent' && reagentFor(source.id)?.kind === 'solid'
  if (tr === 'dropper') return sr === 'reagent' || sr === 'vessel'
  if (tr === 'vessel') return sr === 'reagent' || sr === 'vessel' || sr === 'dropper'
  return false
}
