import { MousePointer2 } from 'lucide-react'
import { lazy, Suspense, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { EquipmentItem } from '../../data/equipment'
import { hasWebGL } from '../../lib/webgl'
import { EquipmentThumbnail } from './EquipmentThumbnail'

// three.js stays out of the page chunk, so the cards render before the 3D code arrives.
const EquipmentViewer = lazy(() => import('./EquipmentViewer'))

export function EquipmentDetail({ item, ref }: { item: EquipmentItem | null; ref?: Ref<HTMLElement> }) {
  const { t } = useTranslation()
  if (!item) {
    return (
      <aside ref={ref} className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">
        {t('equipment.selectPrompt')}
      </aside>
    )
  }
  const name = t(item.nameKey)
  const still = <EquipmentThumbnail id={item.id} title={name} className="h-full w-full p-8" />
  return (
    <aside
      ref={ref}
      aria-labelledby="equipment-detail-heading"
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
    >
      <div className="aspect-square w-full border-b border-line bg-surface">
        {hasWebGL() ? <Suspense fallback={still}><EquipmentViewer id={item.id} /></Suspense> : still}
      </div>
      <div className="flex flex-col gap-3 p-5" aria-live="polite">
        <div>
          <p className="text-xs font-medium tracking-wide text-physics-ink uppercase">
            <span className="sr-only">{t('equipment.categoryLabel')}: </span>
            {t(`categories.physics.${item.category}`)}
          </p>
          <h2 id="equipment-detail-heading" className="mt-1 text-xl font-semibold text-ink">
            {name}
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-muted">{t(item.descriptionKey)}</p>
        <p className="flex items-center gap-2 text-xs text-faint">
          <MousePointer2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {t('equipment.viewerHint')}
        </p>
      </div>
    </aside>
  )
}
