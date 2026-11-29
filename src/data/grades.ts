import { EXPERIMENTS, type Subject } from './experiments.ts'
import { LESSON_TITLES } from './grade7Chemistry/titles.ts'

/** All the school grades a "Grade" menu can offer, in order. */
export const GRADES = [6, 7, 8, 9, 10, 11] as const
export type Grade = (typeof GRADES)[number]

/** The grades of a subject's menu. Chemistry is first taught in Grade 7. */
export const gradesFor = (subject: Subject): readonly Grade[] => (subject === 'chemistry' ? GRADES.filter((g) => g >= 7) : GRADES)

export const gradePath = (subject: Subject, grade: Grade) => `/${subject}/grade-${grade}`

/** Textbook lessons of a grade whose course is built as lessons rather than as experiments. */
export const gradeLessons = (subject: Subject, grade: Grade) => (subject === 'chemistry' && grade === 7 ? Object.keys(LESSON_TITLES).length : 0)

/**
 * Virtual-lab experiments inside a subject's textbook lessons; they are not in the experiment
 * catalogue. A plain number keeps the lessons out of the subject page's download; a test checks it.
 */
export const lessonExperiments = (subject: Subject) => (subject === 'chemistry' ? 27 : 0)

/** Experiments ready for a grade of a subject. With no lessons either, the grade is still to come. */
export const gradeCount = (subject: Subject, grade: Grade) => EXPERIMENTS.filter((e) => e.subject === subject && e.grade === grade && e.status === 'available').length

/** The subject's grade of a path segment such as `grade-7`, if there is one. */
export const gradeFromSegment = (subject: Subject, segment: string | undefined): Grade | undefined => gradesFor(subject).find((g) => segment === `grade-${g}`)
