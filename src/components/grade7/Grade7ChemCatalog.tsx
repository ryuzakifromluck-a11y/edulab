import { ArrowRight, FlaskConical } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CHAPTERS, lessonPath } from '../../data/grade7Chemistry/chapters'
import { UI } from '../../data/grade7Chemistry/ui'
import { Badge, Container } from '../ui/primitives'
import { useTri } from './useTri'

/** The Grade 7 tab of the Chemistry page. */
export default function Grade7ChemCatalog() {
  const s = useTri()
  return (
    <Container className="py-10 sm:py-12">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s(UI.catalogTitle)}</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">{s(UI.catalogIntro)}</p>
      </div>

      {CHAPTERS.map((chapter) => (
        <section key={chapter.title[0]}>
        <h3 className="mt-8 text-lg font-semibold tracking-tight text-ink">{s(chapter.title)}</h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chapter.lessons.map((lesson) => (
            <li key={lesson.id} className="group relative flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 shadow-card transition hover:border-chemistry/50">
              <h4 className="text-sm font-semibold text-ink">
                <Link to={lessonPath(lesson.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {s(lesson.title)}
                </Link>
              </h4>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-muted">
                  {s(UI.topic)} {lesson.no}
                </span>
                {lesson.practical && <Badge className="bg-chemistry-soft text-chemistry-ink">{s(UI.practical)}</Badge>}
                {lesson.activities.some((a) => a.kind === 'lab') && (
                  <Badge className="bg-surface-2 text-muted">
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                    {s(UI.lab)}
                  </Badge>
                )}
              </div>
              <p className="text-xs leading-relaxed text-muted">{s(lesson.summary)}</p>
              <span className="mt-auto inline-flex items-center gap-1 self-end pt-1 text-xs font-semibold text-chemistry-ink" aria-hidden>
                {s(UI.open)}
                <ArrowRight className="h-3.5 w-3.5 transition motion-safe:group-hover:translate-x-0.5" />
              </span>
            </li>
          ))}
        </ul>
        </section>
      ))}
    </Container>
  )
}
