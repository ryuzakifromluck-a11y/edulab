import { describe, expect, it } from 'vitest'
import { ALL_LESSONS, LAB_EXPERIMENTS, labExperimentPath } from './grade7Chemistry/chapters'
import { gradeLessons, gradesFor, lessonExperiments } from './grades'

describe('grades', () => {
  it('starts chemistry at Grade 7 and the other subjects at Grade 6', () => {
    expect(gradesFor('chemistry')[0]).toBe(7)
    expect(gradesFor('physics')[0]).toBe(6)
    expect(gradesFor('biology')[0]).toBe(6)
  })

  it('counts the virtual-lab experiments of the Grade 7 chemistry lessons', () => {
    expect(lessonExperiments('chemistry')).toBe(LAB_EXPERIMENTS.length)
    // Each card needs its own address.
    expect(new Set(LAB_EXPERIMENTS.map(({ lesson, lab }) => labExperimentPath(lesson, lab))).size).toBe(LAB_EXPERIMENTS.length)
    expect(lessonExperiments('physics')).toBe(0)
  })

  it('counts the lessons of the Grade 7 chemistry course', () => {
    expect(gradeLessons('chemistry', 7)).toBe(ALL_LESSONS.length)
    expect(gradeLessons('chemistry', 8)).toBe(0)
    expect(gradeLessons('physics', 7)).toBe(0)
  })
})
