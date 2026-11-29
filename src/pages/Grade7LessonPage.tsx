import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { ActivityView, Panel, Quiz } from '../components/grade7/activities'
import { useTri } from '../components/grade7/useTri'
import { Badge, ButtonLink, Container } from '../components/ui/primitives'
import { chapterOf, findLesson, lessonPath } from '../data/grade7Chemistry/chapters'
import { UI } from '../data/grade7Chemistry/ui'
import { gradePath } from '../data/grades'
import NotFoundPage from './NotFoundPage'

export default function Grade7LessonPage() {
  const { lesson: id = '' } = useParams()
  const s = useTri()
  const lesson = findLesson(id)
  const { hash } = useLocation()
  // The page is loaded on demand, so the app's own jump to the anchor can run before it exists.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, id])
  if (!lesson) return <NotFoundPage />
  const chapter = chapterOf(lesson.id)!
  const at = chapter.lessons.indexOf(lesson)
  const previous = chapter.lessons[at - 1]
  const next = chapter.lessons[at + 1]
  return (
    // Keyed by lesson so answers and the open laboratory do not carry over to the next one.
    <Container key={lesson.id} className="flex flex-col gap-5 py-8">
      <div>
        <ButtonLink to={gradePath('chemistry', 7)} variant="ghost" size="sm" className="-ml-3">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          {s(UI.back)}
        </ButtonLink>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">{s(lesson.title)}</h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted">{s(lesson.summary)}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge className="bg-chemistry-soft text-chemistry-ink">{s(chapter.title)}</Badge>
          <Badge className="bg-surface-2 text-muted">
            {s(UI.topic)} {lesson.no}
          </Badge>
          <Badge className="bg-surface-2 text-muted">
            {s(UI.page)} {lesson.page}
          </Badge>
          {lesson.practical && <Badge className="bg-surface-2 text-muted">{s(UI.practical)}</Badge>}
        </div>
      </div>

      {lesson.points.length > 0 && (
        <Panel title={s(UI.remember)}>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-ink">
            {lesson.points.map((point, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-chemistry" />
                <span>{s(point)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {lesson.activities.map((activity, i) => (
        <ActivityView key={i} activity={activity} />
      ))}

      <Quiz items={lesson.quiz} />

      <nav className="flex flex-wrap justify-between gap-3">
        {previous ? (
          <ButtonLink to={lessonPath(previous.id)}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {s(UI.previous)}
          </ButtonLink>
        ) : (
          <span />
        )}
        {next && (
          <ButtonLink to={lessonPath(next.id)} variant="primary">
            {s(UI.next)}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        )}
      </nav>
    </Container>
  )
}
