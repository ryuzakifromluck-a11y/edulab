import { EXPERIMENTS, type Subject } from './experiments.ts'

/** All the school grades a "Grade" menu can offer, in order. */
export const GRADES = [6, 7, 8, 9, 10, 11] as const
export type Grade = (typeof GRADES)[number]

/** The grades of a subject's menu. Chemistry is first taught in Grade 7. */
export const gradesFor = (subject: Subject): readonly Grade[] => (subject === 'chemistry' ? GRADES.filter((g) => g >= 7) : GRADES)

export const gradePath = (subject: Subject, grade: Grade) => `/${subject}/grade-${grade}`

/** Experiments ready for a grade of a subject; zero means the grade is still to come. */
export const gradeCount = (subject: Subject, grade: Grade) => EXPERIMENTS.filter((e) => e.subject === subject && e.grade === grade && e.status === 'available').length

/** The subject's grade of a path segment such as `grade-7`, if there is one. */
export const gradeFromSegment = (subject: Subject, segment: string | undefined): Grade | undefined => gradesFor(subject).find((g) => segment === `grade-${g}`)
