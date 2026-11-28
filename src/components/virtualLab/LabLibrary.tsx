import { clsx } from 'clsx'
import { Cloud, Droplets, Flame, FlaskConical, Gem, Hexagon, LayoutGrid, Pipette, Ruler, Search, Wrench, X, type LucideIcon } from 'lucide-react'
import { useMemo, useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { CHEMISTRY_ITEMS, filterItems, type ChemistryItem } from '../../data/chemistryItems'
import { LAB_CATEGORIES, labCategory, labRole, type LabCategory, type LabRole } from '../../lib/chemistry/lab/labItems'
import { reagentFor } from '../../lib/chemistry/lab/species'
import { pick } from '../../lib/chemistry/types'
import { canReceive, itemOf, useVirtualLab } from '../../store/virtualLab'
import { ItemPicture } from '../chemistry/ItemPicture'
import { formatConcentration, ITEM_DRAG_TYPE } from '../lab/chemistryItemFormat'

const ICON: Record<LabCategory, LucideIcon> = {
  all: LayoutGrid,
  glassware: FlaskConical,
  equipment: Wrench,
  measuring: Ruler,
  solutions: Droplets,
  metals: Hexagon,
  solids: Gem,
  gases: Cloud,
  effects: Flame,
}

/** Library items that can be used straight on the selected object (the rest are placed). */
const USABLE = new Set<LabRole>(['reagent', 'matches'])

const BY_CATEGORY = Object.fromEntries(LAB_CATEGORIES.map((c) => [c, c === 'all' ? CHEMISTRY_ITEMS : CHEMISTRY_ITEMS.filter((i) => labCategory(i) === c)])) as Record<LabCategory, ChemistryItem[]>

/**
 * The equipment and chemicals library on the right of the lab: a vertical rail of category
 * icons, a search box and the item cards. Cards are dragged onto the bench (or tapped to put the
 * item in the middle of the view); reagents can also be poured straight into the selected vessel.
 */
export function LabLibrary({ onAdd, onUse }: { onAdd: (item: ChemistryItem) => void; onUse: (item: ChemistryItem, targetKey: number) => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [category, setCategory] = useState<LabCategory>('all')
  const [q, setQ] = useState('')
  const selectedObj = useVirtualLab((s) => s.objects.find((o) => o.key === s.selected) ?? null)
  const results = useMemo(() => filterItems(BY_CATEGORY[category], 'all', q), [category, q])
  const selectedName = selectedObj && itemOf(selectedObj) ? pick(itemOf(selectedObj)!.name, lang) : ''

  return (
    <div className="flex h-full min-h-0 bg-[#2b313c] text-white">
      <nav aria-label={t('vlab.library.categories')} className="flex w-[4.25rem] shrink-0 flex-col gap-1 overflow-y-auto border-r border-white/10 bg-[#262b35] py-2">
        {LAB_CATEGORIES.map((c) => {
          const Icon = ICON[c]
          const active = c === category
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(c)}
              title={t(`vlab.categories.${c}`)}
              className={clsx(
                'mx-1.5 flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] leading-tight font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#2ccfb5]',
                active ? 'bg-[#2ccfb5]/15 text-[#6be3cf]' : 'text-white/60 hover:bg-white/5 hover:text-white',
              )}
            >
              <span className={clsx('grid h-8 w-8 place-items-center rounded-lg', active ? 'bg-[#2ccfb5] text-[#0b1f1c]' : 'bg-white/5')} aria-hidden>
                <Icon className="h-4 w-4" />
              </span>
              <span className="w-full truncate text-center">{t(`vlab.categories.${c}`)}</span>
            </button>
          )
        })}
      </nav>

      <section aria-labelledby="vlab-library-title" className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col gap-2 border-b border-white/10 p-3">
          <h2 id="vlab-library-title" className="text-sm font-semibold">
            {t(`vlab.categories.${category}`)} <span className="font-normal text-white/50 tabular-nums">· {results.length}</span>
          </h2>
          <label className="relative">
            <span className="sr-only">{t('vlab.library.search')}</span>
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-white/45" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('vlab.library.searchPlaceholder')}
              className="h-9 w-full rounded-lg border border-white/10 bg-[#1f242d] pr-8 pl-8 text-sm text-white placeholder:text-white/40 focus:border-[#2ccfb5] focus:outline-none"
            />
            {q && (
              <button type="button" onClick={() => setQ('')} aria-label={t('vlab.library.clearSearch')} className="absolute top-1/2 right-1.5 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-white/50 hover:text-white">
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            )}
          </label>
          <p className="text-[11px] leading-snug text-white/45">{selectedObj ? t('vlab.library.hintSelected', { name: selectedName }) : t('vlab.library.hint')}</p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2.5" aria-live="polite">
          {results.length ? (
            <ul className="grid grid-cols-2 gap-2">
              {results.map((item) => (
                <li key={item.id}>
                  <LibraryCard item={item} lang={lang} onAdd={onAdd} useOn={selectedObj && USABLE.has(labRole(item)) && canReceive(selectedObj, item) ? () => onUse(item, selectedObj.key) : null} useLabel={t('vlab.library.useOn', { name: selectedName })} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 py-8 text-center text-sm text-white/55">{t('vlab.library.empty')}</p>
          )}
        </div>
      </section>
    </div>
  )
}

function LibraryCard({ item, lang, onAdd, useOn, useLabel }: { item: ChemistryItem; lang: string; onAdd: (item: ChemistryItem) => void; useOn: (() => void) | null; useLabel: string }) {
  const { t } = useTranslation()
  const name = pick(item.name, lang)
  const reagent = reagentFor(item.id)
  const onDragStart = (e: DragEvent) => {
    e.dataTransfer.setData(ITEM_DRAG_TYPE, item.id)
    e.dataTransfer.setData('text/plain', name)
    e.dataTransfer.effectAllowed = 'copy'
  }
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/5 bg-[#363d4a] transition-colors hover:border-[#2ccfb5]/60">
      <button
        type="button"
        draggable
        onDragStart={onDragStart}
        onClick={() => onAdd(item)}
        aria-label={t('vlab.library.addNamed', { name })}
        title={name}
        className="flex flex-1 cursor-grab flex-col text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2ccfb5] active:cursor-grabbing"
      >
        <span className="flex h-24 items-center justify-center bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.08),transparent_70%)] p-2" aria-hidden>
          <ItemPicture item={item} className="max-h-full max-w-full" />
        </span>
        <span className="flex flex-1 flex-col gap-1 px-2 pt-1 pb-2">
          <span className="line-clamp-2 text-center text-xs leading-snug font-medium text-white/90">{name}</span>
          {(item.formula || item.concentration) && (
            <span className="flex flex-wrap justify-center gap-1">
              {item.formula && <span className="rounded bg-[#2ccfb5]/15 px-1 py-px text-[10px] font-semibold text-[#6be3cf]">{item.formula}</span>}
              {item.concentration && <span className="rounded bg-white/5 px-1 py-px text-[10px] text-white/55">{formatConcentration(item.concentration, t, lang)}</span>}
            </span>
          )}
        </span>
      </button>
      {useOn && (
        <button
          type="button"
          onClick={useOn}
          aria-label={`${useLabel}: ${name}`}
          title={useLabel}
          className="absolute top-1 right-1 grid h-7 w-7 place-items-center rounded-lg bg-[#2ccfb5] text-[#0b1f1c] shadow focus-visible:outline-2 focus-visible:outline-white"
        >
          {reagent?.kind === 'solution' ? <Droplets className="h-4 w-4" aria-hidden /> : <Pipette className="h-4 w-4" aria-hidden />}
        </button>
      )}
    </div>
  )
}
