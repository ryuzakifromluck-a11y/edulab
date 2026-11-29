import { describe, expect, it } from 'vitest'
import { ALL_LESSONS } from './grade7Chemistry/chapters'
import { gradeLessons, gradesFor } from './grades'

describe('grades', () => {
  it('starts chemistry at Grade 7 and the other subjects at Grade 6', () => {
    expect(gradesFor('chemistry')[0]).toBe(7)
    expect(gradesFor('physics')[0]).toBe(6)
    expect(gradesFor('biology')[0]).toBe(6)
  })

  it('counts the lessons of the Grade 7 chemistry course', () => {
    expect(gradeLessons('chemistry', 7)).toBe(ALL_LESSONS.length)
    expect(gradeLessons('chemistry', 8)).toBe(0)
    expect(gradeLessons('physics', 7)).toBe(0)
  })
})
