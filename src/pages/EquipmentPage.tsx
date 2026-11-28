import { clsx } from 'clsx'
import { PackageSearch, Search, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EquipmentCard } from '../components/equipment/EquipmentCard'
import { EquipmentDetail } from '../components/equipment/EquipmentDetail'
import { Segmented } from '../components/lab/controls'
import { Button, Container, IconButton } from '../components/ui/primitives'
import { SUBJECT_STYLE } from '../components/ui/subjectStyle'
import { EQUIPMENT, EQUIPMENT_CATEGORIES, equipmentByCategory, searchEquipment, type EquipmentCategory, type EquipmentItem } from '../data/equipment'

type CategoryFilter = EquipmentCategory | 'all'

/**
 * `/equipment` ("Uskunalar"): a catalogue of school physics instruments. Cards on the left, a sticky
 * panel on the right with the selected item's 3D model; on phones the panel stacks below the grid.
 */
export default function EquipmentPage() {
  const { t } = useTranslation()
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const detail = useRef<HTMLElement>(null)

  const results = useMemo(() => searchEquipment(equipmentByCategory(category), query, t), [category, query, t])
  // The selection follows the filters: if the chosen item is filtered out, show the first result.
  const selected = results.find((i) => i.id === selectedId) ?? results[0] ?? null

  const select = (item: EquipmentItem) => {
    setSelectedId(item.id)
    // Below lg the panel sits under the grid, so bring it into view.
    if (!window.matchMedia('(min-width: 1024px)').matches) {
      detail.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  const reset = () => {
    setQuery('')
    setCategory('all')
  }

  const style = SUBJECT_STYLE.physics
  return (
    <>
      <section className={clsx('border-b border-line/70', style.glow)}>
        <Container className="py-12 sm:py-14">
          <p className={clsx('text-sm font-semibold tracking-wide uppercase', style.ink)}>{t('nav.equipment')}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t('equipment.title')}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{t('equipment.intro')}</p>
          <p className={clsx('mt-4 inline-flex rounded-full px-3 py-1 text-sm font-medium', style.chip)}>
            {t('equipment.results', { count: EQUIPMENT.length })}
          </p>
        </Container>
      </section>

      <Container className="py-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="relative sm:w-72">
            <span className="sr-only">{t('equipment.searchPlaceholder')}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('equipment.searchPlaceholder')}
              className="h-10 w-full rounded-lg border border-line bg-surface pr-10 pl-9 text-sm text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-physics [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <IconButton label={t('library.clear')} className="absolute top-0.5 right-0.5" onClick={() => setQuery('')}>
                <X className="h-4 w-4" aria-hidden />
              </IconButton>
            )}
          </label>
          <Segmented
            label={t('equipment.categoryLabel')}
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all' as CategoryFilter, label: t('equipment.allCategories') },
              ...EQUIPMENT_CATEGORIES.map((c) => ({ value: c as CategoryFilter, label: t(`categories.physics.${c}`) })),
            ]}
          />
          <p className="text-sm text-muted sm:ml-auto" aria-live="polite">
            {t('equipment.results', { count: results.length })}
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {results.length ? (
            <ul className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((item) => (
                <li key={item.id}>
                  <EquipmentCard item={item} selected={item.id === selected?.id} onSelect={select} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line px-6 py-14 text-center">
              <PackageSearch className="h-8 w-8 text-faint" aria-hidden />
              <p className="max-w-sm text-sm text-muted">{t('equipment.empty')}</p>
              <Button size="sm" onClick={reset}>
                <X className="h-3.5 w-3.5" aria-hidden />
                {t('library.clear')}
              </Button>
            </div>
          )}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <EquipmentDetail ref={detail} item={selected} />
          </div>
        </div>
      </Container>
    </>
  )
}
