import { ArrowRight, FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { LAB_EXPERIMENTS, labExperimentPath } from '../../data/grade7Chemistry/chapters'
import { UI } from '../../data/grade7Chemistry/ui'
import { Badge } from '../ui/primitives'
import { useTri } from './useTri'

/**
 * The Grade 7 virtual-lab experiments as cards of the chemistry library, in textbook order.
 * `empty` is shown instead when the search matches none of them.
 */
export default function Grade7LabCards({ query, empty }: { query: string; empty?: ReactNode }) {
  const s = useTri()
  const { t } = useTranslation()
  const needle = query.trim().toLocaleLowerCase()
  const found = LAB_EXPERIMENTS.filter(({ lesson, lab }) => !needle || [lab.title, lesson.title, lesson.summary].map(s).join(' ').toLocaleLowerCase().includes(needle))
  if (!found.length) return empty
  return (
    <section className="mt-10" aria-labelledby="grade7-labs-heading">
      <h3 id="grade7-labs-heading" className="text-lg font-semibold tracking-tight text-ink">
        {s(UI.labCards)} <span className="tabular text-muted">({found.length})</span>
      </h3>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {found.map(({ lesson, lab }) => (
          <li key={lab.preset} className="group relative flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-brand/40 motion-safe:hover:-translate-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-chemistry-soft text-chemistry-ink">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                {t('grades.name', { n: 7 })}
              </Badge>
              <span className="text-xs font-medium text-muted">{s(lesson.title)}</span>
            </div>
            <h4 className="text-lg font-semibold tracking-tight text-ink">
              <Link to={labExperimentPath(lesson, lab)} className="after:absolute after:inset-0 focus-visible:outline-none">
                {s(lab.title)}
              </Link>
            </h4>
            <p className="text-sm leading-relaxed text-muted">{s(lesson.summary)}</p>
            <span className="mt-auto inline-flex items-center gap-1 self-end pt-2 text-sm font-semibold text-chemistry-ink" aria-hidden>
              {t('common.start')}
              <ArrowRight className="h-4 w-4 transition motion-safe:group-hover:translate-x-0.5" />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
