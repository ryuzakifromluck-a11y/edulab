import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import type { EquipmentItem } from '../../data/equipment'
import { EquipmentThumbnail } from './EquipmentThumbnail'

export function EquipmentCard({ item, selected, onSelect }: { item: EquipmentItem; selected: boolean; onSelect: (item: EquipmentItem) => void }) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(item)}
      className={clsx(
        'group flex w-full flex-col gap-3 rounded-2xl border bg-surface p-3 text-left shadow-card transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-physics',
        selected ? 'border-physics ring-2 ring-physics/40' : 'border-line hover:border-physics/50',
      )}
    >
      <span className={clsx('flex aspect-[4/3] items-center justify-center rounded-xl p-3', selected ? 'bg-physics-soft' : 'bg-surface-2')}>
        <EquipmentThumbnail id={item.id} className="h-full w-full" />
      </span>
      <span className="flex min-w-0 flex-col px-1 pb-1">
        <span className="truncate font-semibold text-ink">{t(item.nameKey)}</span>
        <span className="truncate text-xs text-muted">{t(`categories.physics.${item.category}`)}</span>
      </span>
    </button>
  )
}
