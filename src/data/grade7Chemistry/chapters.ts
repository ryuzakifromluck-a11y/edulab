/** The Grade 7 chemistry chapters that have lessons, and lookups over them. */
import { CHAPTER1_LESSONS, CHAPTER1_TITLE } from './chapter1.ts'
import { CHAPTER2_LESSONS, CHAPTER2_TITLE } from './chapter2.ts'
import { CHAPTER3_LESSONS, CHAPTER3_TITLE } from './chapter3.ts'
import { CHAPTER4_LESSONS, CHAPTER4_TITLE } from './chapter4.ts'
import { CHAPTER5_LESSONS, CHAPTER5_TITLE } from './chapter5.ts'
import { CHAPTER6_LESSONS, CHAPTER6_TITLE } from './chapter6.ts'
import { CHAPTER7_LESSONS, CHAPTER7_TITLE } from './chapter7.ts'
import { CHAPTER8_LESSONS, CHAPTER8_TITLE } from './chapter8.ts'

export const CHAPTERS = [
  { title: CHAPTER1_TITLE, lessons: CHAPTER1_LESSONS },
  { title: CHAPTER2_TITLE, lessons: CHAPTER2_LESSONS },
  { title: CHAPTER3_TITLE, lessons: CHAPTER3_LESSONS },
  { title: CHAPTER4_TITLE, lessons: CHAPTER4_LESSONS },
  { title: CHAPTER5_TITLE, lessons: CHAPTER5_LESSONS },
  { title: CHAPTER6_TITLE, lessons: CHAPTER6_LESSONS },
  { title: CHAPTER7_TITLE, lessons: CHAPTER7_LESSONS },
  { title: CHAPTER8_TITLE, lessons: CHAPTER8_LESSONS },
]

export const ALL_LESSONS = CHAPTERS.flatMap((chapter) => chapter.lessons)

export const findLesson = (id: string) => ALL_LESSONS.find((lesson) => lesson.id === id)
export const chapterOf = (id: string) => CHAPTERS.find((chapter) => chapter.lessons.some((lesson) => lesson.id === id))
export const lessonPath = (id: string) => `/chemistry/grade-7/${id}`
