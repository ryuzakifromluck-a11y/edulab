import { Hourglass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Subject } from '../../data/experiments'
import { gradeCount, gradePath, type Grade } from '../../data/grades'
import { ButtonLink, Container } from '../ui/primitives'
import { SUBJECT_STYLE } from '../ui/subjectStyle'
import { clsx } from 'clsx'

/** The page of a grade whose experiments are not built yet. */
export function GradeSoon({ subject, grade }: { subject: Subject; grade: Grade }) {
  const { t } = useTranslation()
  const hasSix = gradeCount(subject, 6) > 0
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-line px-6 py-12 text-center">
        <span className={clsx('inline-flex h-14 w-14 items-center justify-center rounded-2xl', SUBJECT_STYLE[subject].chip)}>
          <Hourglass className="h-6 w-6" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ink">{t('grades.title', { n: grade, subject: t(`nav.${subject}`) })}</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">{t('grades.soonText', { n: grade })}</p>
        {/* Offer a grade that has experiments; otherwise the subject's whole library. */}
        <ButtonLink to={hasSix ? gradePath(subject, 6) : `/${subject}`} variant="primary" className="mt-6">
          {t(hasSix ? 'grades.openSix' : 'grades.back')}
        </ButtonLink>
      </div>
    </Container>
  )
}
