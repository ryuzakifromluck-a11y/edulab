import { ArrowRight, BookMarked, BookOpen, Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { EXPERIMENTS, experimentPath, findExperiment } from '../../data/experiments'
import { GRADE6_SECTIONS, GRADE6_TOPICS, SECTION_LETTER, topicsBySection, type Grade6Topic, type TextbookStatus } from '../../data/grade6'
import { TextbookBadge } from '../../experiments/grade6/shared/Grade6Lesson'
import { CompletedBadge } from '../lab/CompletionPanel'
import { DurationBadge } from '../ui/badges'
import { Container } from '../ui/primitives'
import { clsx } from 'clsx'

/** Statuses shown in the legend: only those some topic actually has. */
const STATUSES: TextbookStatus[] = (['officialLab', 'officialDemo', 'textbookTopic', 'additional', 'unverified'] as const).filter((s) =>
  GRADE6_TOPICS.some((topic) => topic.textbook === s),
)

function TopicCard({ topic }: { topic: Grade6Topic }) {
  const { t } = useTranslation()
  const experiment = topic.experimentId ? findExperiment('physics', topic.experimentId) : undefined
  const ready = experiment?.status === 'available'
  const related = (topic.related ?? []).map((id) => findExperiment('physics', id)).filter((e) => e?.status === 'available')
  return (
    <li
      className={clsx(
        'group relative flex flex-col gap-2 rounded-xl border p-4 transition',
        ready ? 'border-line bg-surface shadow-card hover:border-physics/50' : 'border-dashed border-line bg-transparent',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className={clsx('text-sm font-semibold', ready ? 'text-ink' : 'text-muted')}>
          {ready ? (
            <Link to={experimentPath(experiment!)} className="after:absolute after:inset-0 focus-visible:outline-none">
              {t(`g6.topics.${topic.id}`)}
            </Link>
          ) : (
            t(`g6.topics.${topic.id}`)
          )}
        </h4>
        {ready ? <CompletedBadge experimentId={experiment!.id} className="shrink-0 text-ok" /> : <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-faint" aria-hidden />}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {topic.lesson !== undefined && <span className="text-xs font-medium text-muted">{t('g6.lessonNo', { n: topic.lesson })}</span>}
        {topic.textbook !== 'textbookTopic' && <TextbookBadge status={topic.textbook} className="relative z-10" />}
      </div>
      {ready ? (
        <>
          <p className="text-xs leading-relaxed text-muted">{t(`catalog.${experiment!.id}.description`)}</p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            <DurationBadge minutes={experiment!.duration} />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-physics-ink" aria-hidden>
              {t('g6.catalog.open')}
              <ArrowRight className="h-3.5 w-3.5 transition motion-safe:group-hover:translate-x-0.5" />
            </span>
          </div>
        </>
      ) : (
        <p className="text-xs text-faint">{t('g6.catalog.planned')}</p>
      )}
      {related.length > 0 && (
        <p className="relative z-10 text-xs text-muted">
          {t('g6.catalog.related')}{' '}
          {related.map((e, i) => (
            <span key={e!.id}>
              {i > 0 && ', '}
              <Link to={experimentPath(e!)} className="font-medium text-ink underline decoration-line underline-offset-2 hover:decoration-current">
                {t(`catalog.${e!.id}.title`)}
              </Link>
            </span>
          ))}
        </p>
      )}
    </li>
  )
}

/**
 * The Grade 6 tab of the Physics page: every Grade 6 topic grouped into the sections A–G, with
 * the built experiments as links and the rest marked as coming later. Every topic shows its
 * topic number in the textbook, and the textbook's laboratory works are marked as such.
 */
export function Grade6Catalog() {
  const { t } = useTranslation()
  const ready = EXPERIMENTS.filter((e) => e.grade === 6 && e.status === 'available').length
  return (
    <Container className="py-10 sm:py-12">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t('g6.catalog.title')}</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">{t('g6.catalog.intro')}</p>
        <p className="mt-3 text-sm font-medium text-physics-ink">{t('g6.catalog.ready', { count: ready })}</p>
      </div>

      <div role="note" className="mt-6 flex gap-3 rounded-2xl border border-line bg-surface-2 px-5 py-4 text-sm leading-relaxed text-ink">
        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-physics-ink" aria-hidden />
        <div>
          <p className="font-semibold">{t('g6.catalog.noticeTitle')}</p>
          <p className="mt-1 text-muted">{t('g6.catalog.notice')}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1 font-medium text-ink">
          <BookMarked className="h-3.5 w-3.5" aria-hidden />
          {t('g6.catalog.legend')}:
        </span>
        {STATUSES.map((s) => (
          <TextbookBadge key={s} status={s} />
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-10">
        {GRADE6_SECTIONS.map((section) => {
          const topics = topicsBySection(section)
          return (
            <section key={section} aria-labelledby={`g6-${section}`}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 id={`g6-${section}`} className="text-lg font-semibold tracking-tight text-ink">
                  <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-physics-soft text-sm text-physics-ink">{SECTION_LETTER[section]}</span>
                  {t(`g6.sections.${section}`)}
                </h3>
                <span className="text-xs text-muted">{t('g6.catalog.topics', { count: topics.length })}</span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topics.map((topic) => (
                  <TopicCard key={topic.id} topic={topic} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </Container>
  )
}
