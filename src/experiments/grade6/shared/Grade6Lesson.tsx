import { BookMarked, Box, GraduationCap, Lightbulb, Target, Wrench, X } from 'lucide-react'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { EquipmentThumbnail } from '../../../components/equipment/EquipmentThumbnail'
import { Badge } from '../../../components/ui/primitives'
import { SECTION_LETTER, topicForExperiment, type TextbookStatus } from '../../../data/grade6'
import { clsx } from 'clsx'

const EquipmentViewer = lazy(() => import('../../../components/equipment/EquipmentViewer'))

/** Strings stored as an object of numbered keys (g1, g2 …) in the locale files, in order. */
export function useStringList(key: string): string[] {
  const { t } = useTranslation()
  const value = t(key, { returnObjects: true }) as unknown
  return value && typeof value === 'object' ? Object.values(value as Record<string, string>) : []
}

export function TextbookBadge({ status, className }: { status: TextbookStatus; className?: string }) {
  const { t } = useTranslation()
  return (
    <Badge
      className={clsx(
        status === 'unverified' ? 'bg-warn-soft text-warn' : status === 'textbookTopic' || status === 'additional' ? 'bg-surface-2 text-muted' : 'bg-chemistry-soft text-chemistry-ink',
        className,
      )}
    >
      <BookMarked className="h-3.5 w-3.5" aria-hidden />
      {t(`g6.status.${status}`)}
    </Badge>
  )
}

/**
 * Lesson block for a Grade 6 experiment: grade, section and textbook status; learning goals;
 * key terms with simple definitions; and the equipment, which can be turned around in 3D with
 * the same models as the Equipment catalogue.
 *
 * Text comes from `exp.<id>.goals.*`, `exp.<id>.terms.*.{name,def}` and `exp.<id>.materials.*`.
 */
export function Grade6Lesson({ experimentId, equipment }: { experimentId: string; equipment: string[] }) {
  const { t } = useTranslation()
  const topic = topicForExperiment(experimentId)
  const goals = useStringList(`exp.${experimentId}.goals`)
  const terms = Object.values((t(`exp.${experimentId}.terms`, { returnObjects: true }) as unknown as Record<string, { name: string; def: string }>) ?? {})
  const materials = useStringList(`exp.${experimentId}.materials`)
  const [viewing, setViewing] = useState<string | null>(null)

  return (
    <section aria-labelledby={`${experimentId}-lesson`} className="rounded-2xl border border-line bg-surface shadow-card">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3.5">
        <h2 id={`${experimentId}-lesson`} className="mr-auto flex items-center gap-2 text-sm font-semibold text-ink">
          <GraduationCap className="h-4 w-4 text-muted" aria-hidden />
          {t('g6.lesson.title')}
        </h2>
        <Badge className="bg-physics-soft text-physics-ink">{t('g6.grade')}</Badge>
        {topic && (
          <Badge className="bg-surface-2 text-muted">
            {SECTION_LETTER[topic.section]}. {t(`g6.sections.${topic.section}`)}
          </Badge>
        )}
        {topic?.lesson !== undefined && <Badge className="bg-surface-2 text-muted">{t('g6.lessonNo', { n: topic.lesson })}</Badge>}
        {topic && <TextbookBadge status={topic.textbook} />}
      </header>
      <div className="grid gap-5 p-5 lg:grid-cols-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Target className="h-4 w-4 text-muted" aria-hidden />
            {t('g6.lesson.goals')}
          </h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-ink">
            {goals.map((g, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-physics" />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Lightbulb className="h-4 w-4 text-muted" aria-hidden />
            {t('g6.lesson.terms')}
          </h3>
          <dl className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed">
            {terms.map((term) => (
              <div key={term.name}>
                <dt className="font-semibold text-ink">{term.name}</dt>
                <dd className="text-muted">{term.def}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Wrench className="h-4 w-4 text-muted" aria-hidden />
            {t('g6.lesson.equipment')}
          </h3>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {equipment.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={viewing === id}
                  onClick={() => setViewing((v) => (v === id ? null : id))}
                  className={clsx(
                    'flex w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left text-xs font-medium transition-colors',
                    viewing === id ? 'border-brand/50 bg-brand-soft text-ink' : 'border-line text-ink hover:border-brand/40',
                  )}
                >
                  <EquipmentThumbnail id={id} className="h-8 w-10 shrink-0" />
                  <span className="min-w-0 flex-1">{t(`equipment.items.${id}.name`)}</span>
                  <Box className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          {materials.length > 0 && (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">{t('g6.lesson.also')}: </span>
              {materials.join(', ')}
            </p>
          )}
          {equipment.length > 0 && <p className="mt-2 text-xs text-faint">{t('g6.lesson.view3dHint')}</p>}
        </div>
      </div>
      {viewing && (
        <div className="relative mx-5 mb-5 h-64 overflow-hidden rounded-xl border border-line" role="group" aria-label={t('g6.lesson.view3d', { name: t(`equipment.items.${viewing}.name`) })}>
          <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-muted">{t('common.loading3d')}</div>}>
            <EquipmentViewer id={viewing} />
          </Suspense>
          <p className="pointer-events-none absolute bottom-2 left-3 max-w-[70%] rounded-lg bg-surface/90 px-3 py-1.5 text-xs text-muted ring-1 ring-line">
            {t(`equipment.items.${viewing}.description`)}
          </p>
          <button
            type="button"
            onClick={() => setViewing(null)}
            className="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-surface/90 text-muted ring-1 ring-line hover:text-ink"
            aria-label={t('g6.lesson.close3d')}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </section>
  )
}

/** "What happened / what we saw / what the numbers show / what we learned" list for the conclusions panel. */
export function ConclusionList({ items }: { items: { id: 'happened' | 'observed' | 'measured' | 'learned' | 'hypothesis'; text: string }[] }) {
  const { t } = useTranslation()
  return (
    <dl className="flex flex-col gap-3">
      {items.map((it) => (
        <div key={it.id}>
          <dt className="text-xs font-semibold tracking-wide text-ink uppercase">{t(`g6.conclusion.${it.id}`)}</dt>
          <dd className="mt-0.5">{it.text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A short hint line shown under the controls. */
export function Hint({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'ok' | 'warn' }) {
  return (
    <div
      role="status"
      className={clsx(
        'rounded-xl px-4 py-3 text-xs leading-relaxed',
        tone === 'ok' ? 'bg-chemistry-soft text-chemistry-ink' : tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-surface-2 text-muted',
      )}
    >
      {children}
    </div>
  )
}
