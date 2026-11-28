import { EXPERIMENTS, type Subject } from './experiments.ts'

/** School grades offered under each subject's "Grade" menu, in order. */
export const GRADES = [6, 7, 8, 9, 10, 11] as const
export type Grade = (typeof GRADES)[number]

export const gradePath = (subject: Subject, grade: Grade) => `/${subject}/grade-${grade}`

/** Experiments ready for a grade of a subject; zero means the grade is still to come. */
export const gradeCount = (subject: Subject, grade: Grade) => EXPERIMENTS.filter((e) => e.subject === subject && e.grade === grade && e.status === 'available').length

/** The grade of a path segment such as `grade-7`, if there is one. */
export const gradeFromSegment = (segment: string | undefined): Grade | undefined => GRADES.find((g) => segment === `grade-${g}`)
