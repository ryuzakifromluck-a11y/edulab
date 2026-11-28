import { clsx } from 'clsx'
import {
  BringToFront,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eraser,
  FlipHorizontal2,
  FolderOpen,
  Hand,
  Maximize,
  Maximize2,
  Minimize,
  Minus,
  Pencil,
  MousePointer2,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Save,
  Settings,
  Shrink,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChemistryItem } from '../../data/chemistryItems'
import { announce } from '../../lib/announce'
import { labRole } from '../../lib/chemistry/lab/labItems'
import { stopAllSounds } from '../../lib/chemistry/soundManager'
import { pick } from '../../lib/chemistry/types'
import { useFullscreen } from '../../lib/hooks'
import { boxOf, itemOf, persistCurrent, TABLE_Y, useVirtualLab, WORLD, ZOOM, type InteractionResult } from '../../store/virtualLab'
import { SoundControls } from '../chemistry/SoundControls'
import { LabInspector } from './LabInspector'
import { LabLibrary } from './LabLibrary'
import { LabWorkspace } from './LabWorkspace'
import { ModelBadge, ReactionPanel } from './ReactionPanel'
import { SaveDialog } from './SaveDialog'

const POUR_OPTIONS = [1, 2, 5, 10, 20, 50]
const SOLID_OPTIONS = [0.1, 0.5, 1, 2, 5]

/**
 * The Chemistry Virtual Laboratory: a top toolbar, the zoomable bench with the selected object's
 * inspector and the reaction panel floating over it, the equipment library on the right and the
 * view and editing controls along the bottom.
 */
export default function VirtualLab() {
  const { t, i18n } = useTranslation()
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const lab = useVirtualLab.getState
  const objects = useVirtualLab((s) => s.objects)
  const selectedObj = useVirtualLab((s) => s.objects.find((o) => o.key === s.selected) ?? null)
  const libraryOpen = useVirtualLab((s) => s.libraryOpen)
  const tool = useVirtualLab((s) => s.tool)
  const zoom = useVirtualLab((s) => s.zoom)
  const name = useVirtualLab((s) => s.name)
  const busy = useVirtualLab((s) => s.effects.length > 0 || s.objects.some((o) => o.lit || (o.contents && Math.abs(o.contents.temperature - 20) > 0.05)))
  const [toast, setToast] = useState<{ text: string; ok: boolean; id: number } | null>(null)
  const [dialog, setDialog] = useState<'save' | 'open' | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const { isFullscreen, toggle: toggleFullscreen, supported: fullscreenSupported } = useFullscreen(root)

  const onResult = useCallback(
    (r: InteractionResult) => {
      const text = t(r.message, r.params)
      setToast({ text, ok: r.ok, id: Date.now() })
      announce(text, r.ok ? 'polite' : 'assertive')
    },
    [t],
  )

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(id)
  }, [toast])

  // Heating, boiling and effects advance four times a second while anything is going on.
  useEffect(() => {
    if (!busy) return
    const id = window.setInterval(() => lab().tick(0.25), 250)
    return () => window.clearInterval(id)
  }, [busy, lab])

  // The bench survives a reload.
  useEffect(() => {
    const id = window.setTimeout(() => persistCurrent(objects), 600)
    return () => window.clearTimeout(id)
  }, [objects])

  // Save straight away when leaving the page or the tab.
  useEffect(() => {
    const save = () => persistCurrent(lab().objects)
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('pagehide', save)
      save()
      stopAllSounds()
    }
  }, [lab])

  /** Zooms so the occupied part of the bench (or the default bench area) fills the view. */
  const fit = useCallback(() => {
    const el = stage.current
    if (!el) return
    const { objects: objs } = lab()
    let region = { left: WORLD.w / 2 - 600, right: WORLD.w / 2 + 600, top: TABLE_Y - 520, bottom: TABLE_Y + 60 }
    if (objs.length) {
      const boxes = objs.map(boxOf)
      region = {
        left: Math.min(...boxes.map((b) => b.left)) - 80,
        right: Math.max(...boxes.map((b) => b.right)) + 80,
        top: Math.min(...boxes.map((b) => b.top)) - 100,
        bottom: Math.max(TABLE_Y + 40, ...boxes.map((b) => b.bottom + 40)),
      }
      // Don't zoom right in on a single small item.
      const cx = (region.left + region.right) / 2
      const half = Math.max(450, (region.right - region.left) / 2)
      region.left = cx - half
      region.right = cx + half
      region.top = Math.min(region.top, region.bottom - 500)
    }
    const { width, height } = el.getBoundingClientRect()
    const z = Math.min(ZOOM.max, Math.max(ZOOM.min, Math.min(width / (region.right - region.left), height / (region.bottom - region.top))))
    useVirtualLab.setState({ zoom: z, pan: { x: width / 2 - ((region.left + region.right) / 2) * z, y: height / 2 - ((region.top + region.bottom) / 2) * z } })
  }, [lab])

  // Fit once, as soon as the stage has its real size; after that the user controls the view.
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width < 50 || entry.contentRect.height < 50) return
      fit()
      ro.disconnect()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [fit])

  const zoomBy = (factor: number) => {
    const el = stage.current
    const r = el?.getBoundingClientRect()
    lab().setZoom(lab().zoom * factor, r ? { x: r.width / 2, y: r.height / 2 } : undefined)
  }

  const viewCentre = () => {
    const r = stage.current?.getBoundingClientRect()
    const { pan, zoom } = lab()
    if (!r) return { x: WORLD.w / 2, y: TABLE_Y - 100 }
    return { x: (r.width / 2 - pan.x) / zoom, y: (r.height / 2 - pan.y) / zoom }
  }

  const addItem = (item: ChemistryItem) => {
    const c = viewCentre()
    const { w, h } = boxOf({ key: 0, itemId: item.id, x: 0, y: 0, rotation: 0, scale: 1, z: 0 })
    // Items placed by tapping go to the nearest free spot on the bench, so they don't pile up.
    const taken = lab().objects.map(boxOf)
    const free = (x: number) => taken.every((b) => x + w / 2 + 10 < b.left || x - w / 2 - 10 > b.right)
    const offsets = Array.from({ length: 24 }, (_, i) => (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 60)
    const x = c.x + (offsets.find((d) => free(c.x + d)) ?? 0)
    const obj = lab().add(item.id, { x, y: TABLE_Y - h / 2 })
    if (!obj) return onResult({ ok: false, message: 'vlab.msg.benchFull' })
    lab().settle(obj.key)
    announce(t('vlab.msg.placed', { name: pick(item.name, i18n.language) }))
  }

  const useOn = (item: ChemistryItem, targetKey: number) => onResult(lab().apply({ kind: 'item', itemId: item.id }, targetKey))

  const sel = selectedObj
  const transform = (patch: { rotation?: number; scale?: number }) => sel && lab().setTransform(sel.key, patch)

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement
    if (el.closest('input, textarea, select, dialog, [contenteditable="true"]')) return
    const { selected, move, remove, duplicate, select } = lab()
    const o = lab().objects.find((x) => x.key === selected)
    const step = e.shiftKey ? 25 : 5
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (o && arrows[e.key] && el.closest('[data-vlab-stage]')) {
      e.preventDefault()
      move(o.key, o.x + arrows[e.key][0], o.y + arrows[e.key][1])
    } else if (o && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault()
      remove(o.key)
    } else if (o && (e.key === 'q' || e.key === 'e')) {
      transform({ rotation: o.rotation + (e.key === 'q' ? -15 : 15) })
    } else if (o && (e.key === ']' || e.key === '[')) {
      transform({ scale: o.scale * (e.key === ']' ? 1.1 : 1 / 1.1) })
    } else if (o && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault()
      duplicate(o.key)
    } else if (e.key === '+' || e.key === '=') {
      zoomBy(1.2)
    } else if (e.key === '-') {
      zoomBy(1 / 1.2)
    } else if (e.key === '0') {
      fit()
    } else if (e.key === 'Escape' && selected !== null) {
      select(null)
    }
  }

  return (
    <div ref={root} onKeyDown={onKeyDown} className="flex flex-col bg-[#262b35] text-white lg:h-[calc(100dvh-7.1rem)] lg:min-h-[38rem]">
      {/* Top toolbar: experiment name in the middle, actions on the right, like a lab notebook. */}
      <div role="toolbar" aria-label={t('vlab.toolbar.label')} className="flex shrink-0 flex-wrap items-center gap-x-1 gap-y-1 border-b border-white/10 bg-[#262b35] px-2 py-1 sm:px-3">
        <h2 className="hidden text-base font-semibold sm:block">{t('vlab.title')}</h2>
        <div className="order-last flex w-full justify-center sm:order-none sm:w-auto sm:flex-1">
          <label className="flex max-w-xs items-center gap-1.5 rounded-lg px-2 py-1 focus-within:bg-black/20 hover:bg-black/15">
            <span className="sr-only">{t('vlab.toolbar.name')}</span>
            <input
              value={name}
              onChange={(e) => lab().setName(e.target.value)}
              placeholder={t('vlab.toolbar.untitled')}
              maxLength={80}
              className="w-48 bg-transparent text-center text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <Pencil className="h-3.5 w-3.5 shrink-0 text-white/50" aria-hidden />
          </label>
        </div>
        {confirmClear ? (
          <span className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-2 py-1 text-xs">
            {t('vlab.toolbar.clearConfirm')}
            <ToolButton
              danger
              onClick={() => {
                lab().clear()
                setConfirmClear(false)
                announce(t('vlab.toolbar.cleared'))
              }}
              label={t('vlab.toolbar.clearYes')}
            />
            <ToolButton onClick={() => setConfirmClear(false)} label={t('vlab.toolbar.cancel')} />
          </span>
        ) : (
          <>
            <SettingsMenu />
            <ToolButton stacked icon={<RefreshCw className="h-5 w-5" />} label={t('vlab.controls.fit')} onClick={fit} />
            <ToolButton stacked icon={<Eraser className="h-5 w-5" />} label={t('vlab.toolbar.clear')} disabled={!objects.length} onClick={() => setConfirmClear(true)} />
            <ToolButton stacked icon={<Save className="h-5 w-5" />} label={t('vlab.toolbar.save')} onClick={() => setDialog('save')} />
            <ToolButton stacked icon={<FolderOpen className="h-5 w-5" />} label={t('vlab.toolbar.open')} onClick={() => setDialog('open')} />
            <ToolButton
              stacked
              icon={libraryOpen ? <PanelRightClose className="h-5 w-5" /> : <PanelRightOpen className="h-5 w-5" />}
              label={t('vlab.toolbar.storage')}
              pressed={libraryOpen}
              onClick={() => lab().setLibraryOpen(!libraryOpen)}
            />
            {fullscreenSupported && (
              <ToolButton stacked icon={isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />} label={isFullscreen ? t('lab.exitFullscreen') : t('lab.fullscreen')} onClick={() => void toggleFullscreen()} />
            )}
          </>
        )}
      </div>

      <div className="flex flex-col lg:min-h-0 lg:flex-1 lg:flex-row">
        <div className="flex h-[70dvh] min-h-[24rem] min-w-0 flex-col lg:h-auto lg:min-h-0 lg:flex-1">
          <div ref={stage} data-vlab-stage className="relative min-h-0 flex-1">
            <LabWorkspace onResult={onResult} />
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-3 p-3">
              <div className="flex items-start justify-between gap-3">{sel && itemOf(sel) ? <LabInspector obj={sel} onResult={onResult} /> : <span />}</div>
              <div className="flex items-end justify-between gap-3">
                <ReactionPanel />
              </div>
            </div>
            <button
              type="button"
              onClick={() => lab().setLibraryOpen(!libraryOpen)}
              aria-label={t('vlab.toolbar.storage')}
              aria-expanded={libraryOpen}
              className="absolute top-1/2 right-1 hidden h-12 w-8 -translate-y-1/2 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white lg:grid"
            >
              {libraryOpen ? <ChevronRight className="h-7 w-7" aria-hidden /> : <ChevronLeft className="h-7 w-7" aria-hidden />}
            </button>
            {toast && (
              <p
                key={toast.id}
                role="status"
                className={clsx(
                  'pointer-events-none absolute top-3 left-1/2 max-w-[80%] -translate-x-1/2 rounded-full px-4 py-1.5 text-center text-xs font-medium shadow-lg',
                  toast.ok ? 'bg-[#2ccfb5] text-[#0b1f1c]' : 'bg-amber-400 text-black',
                )}
              >
                {toast.text}
              </p>
            )}
          </div>
        {/* Bottom controls */}
        <div role="toolbar" aria-label={t('vlab.controls.label')} className="flex shrink-0 flex-wrap items-center gap-1 border-t border-white/10 bg-[#262b35] px-2 py-1.5">
          <Segment>
            <ToolButton icon={<MousePointer2 className="h-4 w-4" />} label={t('vlab.controls.select')} iconOnly pressed={tool === 'select'} onClick={() => lab().setTool('select')} />
            <ToolButton icon={<Hand className="h-4 w-4" />} label={t('vlab.controls.pan')} iconOnly pressed={tool === 'pan'} onClick={() => lab().setTool('pan')} />
          </Segment>
          <Segment>
            <ToolButton icon={<ZoomOut className="h-4 w-4" />} label={t('vlab.controls.zoomOut')} iconOnly onClick={() => zoomBy(1 / 1.2)} />
            <span className="w-12 text-center text-xs text-white/70 tabular-nums" aria-live="polite">
              {Math.round(zoom * 100)}%
            </span>
            <ToolButton icon={<ZoomIn className="h-4 w-4" />} label={t('vlab.controls.zoomIn')} iconOnly onClick={() => zoomBy(1.2)} />
            <ToolButton icon={<Maximize2 className="h-4 w-4" />} label={t('vlab.controls.fit')} iconOnly onClick={fit} />
          </Segment>
          <Segment>
            <ToolButton icon={<RotateCcw className="h-4 w-4" />} label={t('vlab.controls.rotateLeft')} iconOnly disabled={!sel} onClick={() => sel && transform({ rotation: sel.rotation - 15 })} />
            <ToolButton icon={<RotateCw className="h-4 w-4" />} label={t('vlab.controls.rotateRight')} iconOnly disabled={!sel} onClick={() => sel && transform({ rotation: sel.rotation + 15 })} />
            <ToolButton icon={<FlipHorizontal2 className="h-4 w-4" />} label={t('vlab.controls.upright')} iconOnly disabled={!sel || !sel.rotation} onClick={() => transform({ rotation: 0 })} />
            <ToolButton icon={<Minus className="h-4 w-4" />} label={t('vlab.controls.smaller')} iconOnly disabled={!sel} onClick={() => sel && transform({ scale: sel.scale / 1.1 })} />
            <ToolButton icon={<Plus className="h-4 w-4" />} label={t('vlab.controls.bigger')} iconOnly disabled={!sel} onClick={() => sel && transform({ scale: sel.scale * 1.1 })} />
            <ToolButton icon={<Shrink className="h-4 w-4" />} label={t('vlab.controls.resetSize')} iconOnly disabled={!sel || sel.scale === 1} onClick={() => transform({ scale: 1 })} />
          </Segment>
          <Segment>
            <ToolButton icon={<BringToFront className="h-4 w-4" />} label={t('vlab.controls.front')} iconOnly disabled={!sel} onClick={() => sel && lab().toFront(sel.key)} />
            <ToolButton icon={<Copy className="h-4 w-4" />} label={t('vlab.controls.duplicate')} iconOnly disabled={!sel} onClick={() => sel && lab().duplicate(sel.key)} />
            <ToolButton icon={<Trash2 className="h-4 w-4" />} label={t('vlab.controls.remove')} iconOnly danger disabled={!sel} onClick={() => sel && lab().remove(sel.key)} />
          </Segment>
          <p id="vlab-help" className="ml-auto hidden max-w-xl text-[11px] leading-tight text-white/45 xl:block">
            {t('vlab.controls.help')}
          </p>
          {sel && <span className="sr-only">{t('vlab.controls.selected', { name: pick(itemOf(sel)?.name ?? { en: '', uz: '', ru: '' }, i18n.language), role: t(`vlab.roles.${labRole(itemOf(sel)!)}`) })}</span>}
        </div>
        </div>
        {libraryOpen && (
          <aside aria-label={t('vlab.library.label')} className="h-[28rem] shrink-0 border-t border-white/10 lg:h-auto lg:w-[22rem] lg:border-t-0 lg:border-l xl:w-[24rem]">
            <LabLibrary onAdd={addItem} onUse={useOn} />
          </aside>
        )}
      </div>

      {dialog && <SaveDialog mode={dialog} onClose={() => setDialog(null)} />}
    </div>
  )
}

function Segment({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-0.5 rounded-lg bg-black/20 p-0.5">{children}</div>
}

function ToolButton({
  icon,
  label,
  onClick,
  disabled,
  pressed,
  iconOnly,
  danger,
  stacked,
}: {
  icon?: ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  pressed?: boolean
  iconOnly?: boolean
  danger?: boolean
  /** Big icon with a small label underneath (top toolbar). */
  stacked?: boolean
}) {
  if (stacked) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={pressed}
        title={label}
        className={clsx(
          'flex min-w-14 flex-col items-center gap-0.5 rounded-lg px-1.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#2ccfb5] disabled:cursor-not-allowed disabled:opacity-35',
          pressed ? 'bg-[#2ccfb5]/15 text-[#6be3cf]' : 'text-white/85 hover:bg-white/10',
        )}
      >
        <span aria-hidden>{icon}</span>
        <span className="max-w-[7rem] truncate">{label}</span>
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={iconOnly ? label : undefined}
      title={label}
      className={clsx(
        'inline-flex h-8 items-center gap-1.5 rounded-md text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#2ccfb5] disabled:cursor-not-allowed disabled:opacity-35',
        iconOnly ? 'w-8 justify-center' : 'px-2.5',
        pressed ? 'bg-[#2ccfb5]/20 text-[#6be3cf]' : danger ? 'text-red-300 hover:bg-red-500/15' : 'text-white/85 hover:bg-white/10',
      )}
    >
      {icon && <span aria-hidden>{icon}</span>}
      {!iconOnly && <span className={icon ? 'hidden md:inline' : undefined}>{label}</span>}
    </button>
  )
}

function SettingsMenu() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const settings = useVirtualLab((s) => s.settings)
  const setSettings = useVirtualLab((s) => s.setSettings)
  const ref = useRef<HTMLDivElement>(null)
  const num = (v: number) => new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(v)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const select = 'h-8 rounded-md border border-white/10 bg-[#0f131b] px-2 text-xs text-white'
  return (
    <div ref={ref} className="relative">
      <ToolButton stacked icon={<Settings className="h-5 w-5" />} label={t('vlab.toolbar.settings')} pressed={open} onClick={() => setOpen((o) => !o)} />
      {open && (
        <div role="group" aria-label={t('vlab.toolbar.settings')} className="absolute top-full right-0 z-50 mt-1 flex w-72 flex-col gap-3 rounded-xl border border-white/10 bg-[#151b26] p-3 text-xs shadow-2xl">
          <label className="flex items-center justify-between gap-2">
            {t('vlab.settings.pour')}
            <select className={select} value={settings.pourMl} onChange={(e) => setSettings({ pourMl: Number(e.target.value) })}>
              {POUR_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {t('vlab.units.mL', { value: num(v) })}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center justify-between gap-2">
            {t('vlab.settings.solid')}
            <select className={select} value={settings.solidG} onChange={(e) => setSettings({ solidG: Number(e.target.value) })}>
              {SOLID_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {t('vlab.units.g', { value: num(v) })}
                </option>
              ))}
            </select>
          </label>
          {(['showLabels', 'showGrid', 'snap'] as const).map((k) => (
            <label key={k} className="flex items-center justify-between gap-2">
              {t(`vlab.settings.${k}`)}
              <input type="checkbox" className="h-4 w-4 accent-[#2ccfb5]" checked={settings[k]} onChange={(e) => setSettings({ [k]: e.target.checked })} />
            </label>
          ))}
          <div className="text-ink">
            <SoundControls />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <ModelBadge model="textbook" />
            <ModelBadge model="demo" />
          </div>
          <p className="leading-snug text-white/50">{t('vlab.model.note')}</p>
        </div>
      )}
    </div>
  )
}
