import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { learningCourse as adStudioCourse } from '../src/content/ai-ad-studio/course'
import { learningCourse as bootcampCourse } from '../src/content/ai-creator-bootcamp/course'
import { getLearningItem, getLearningItems } from '../src/content/course-content'
import { productionCourseRegistry } from '../src/content/course-registry'
import type { ArtifactAssignmentBlock, PromptBlockContent } from '../src/content/types'
import { safeInternalDestination } from '../src/lib/auth'
import { getCourseItemLearningUrl, resolveCourseAccess } from '../src/lib/student-courses'
import { createInitialTestStore } from '../src/lib/testing/in-memory-services'

const sessionIds = Array.from({ length: 8 }, (_, index) => `ai-ad-studio-session-${String(index + 1).padStart(2, '0')}`)

function promptBlocks() {
  return adStudioCourse.sessions.flatMap((session) => session.items.flatMap((item) => (
    item.blocks.filter((block): block is PromptBlockContent => block.type === 'prompt')
  )))
}

function assignmentBlocks() {
  return adStudioCourse.sessions.map((session) => {
    const assignmentItem = session.items[2]
    const block = assignmentItem.blocks.find((candidate): candidate is ArtifactAssignmentBlock => candidate.type === 'artifact-assignment')
    if (!block) throw new Error(`Missing artifact assignment block for ${session.id}`)
    return block
  })
}

test('AI Ad Studio preserves all eight stable session and item IDs', () => {
  expect(adStudioCourse.id).toBe('ai-ad-studio')
  expect(adStudioCourse.sessions.map((session) => session.id)).toEqual(sessionIds)

  for (const session of adStudioCourse.sessions) {
    expect(session.items.map((item) => item.id)).toEqual([
      `${session.id}-lesson-01`,
      `${session.id}-lesson-02`,
      `${session.id}-artifact`,
    ])
    expect(session.items.every((item) => item.sessionId === session.id)).toBe(true)
  }
})

test('every AI Ad Studio session contains two complete lessons and one assignment', () => {
  for (const session of adStudioCourse.sessions) {
    expect(session.items).toHaveLength(3)
    expect(session.items.map((item) => item.kind)).toEqual(['lesson', 'lesson', 'assignment'])
    expect(session.items.map((item) => item.position)).toEqual([1, 2, 3])
    expect(session.items.map((item) => item.durationMinutes)).toEqual([15, 15, 30])
    expect(session.title).not.toMatch(/pending|placeholder/i)

    for (const item of session.items) {
      expect(item.title).not.toMatch(/pending|placeholder/i)
      expect(item.durationMinutes).toBeGreaterThan(0)
      expect(item.blocks.length).toBeGreaterThan(0)
    }

    for (const lesson of session.items.slice(0, 2)) {
      expect(lesson.blocks.some((block) => block.type === 'video')).toBe(true)
      expect(lesson.blocks.some((block) => block.type === 'objectives')).toBe(true)
      expect(lesson.blocks.some((block) => block.type === 'comprehension-check')).toBe(true)
      expect(lesson.blocks.some((block) => block.type === 'instructor-note')).toBe(true)
    }
  }
})

test('typed prompt blocks exactly preserve every approved prompt template', () => {
  const specificationPath = fileURLToPath(new URL('../docs/courses/ai-ad-studio/COURSE_SPEC.md', import.meta.url))
  const specification = readFileSync(specificationPath, 'utf8')
  const approvedPrompts = [...specification.matchAll(/```text\n([\s\S]*?)\n```/g)].map((match) => match[1])
  const renderedPrompts = promptBlocks().map((block) => block.prompt)

  expect(approvedPrompts).toHaveLength(19)
  expect(renderedPrompts).toEqual(approvedPrompts)
  expect(renderedPrompts.join('\n')).toContain('[PRODUCT]')
  expect(renderedPrompts.join('\n')).toContain('[PRODUCT PASSPORT]')
  expect(renderedPrompts.join('\n')).toContain('[BRAND WORLD STYLE]')
  expect(renderedPrompts.join('\n')).toContain('[CAMPAIGN IDEA]')
})

test('artifact assignments expose only their approved external deliverable fields', () => {
  const actual = assignmentBlocks().map((block) => block.assignment.submissionFields?.map((field) => (
    `${field.id}:${field.required === true ? 'required' : 'optional'}`
  )))

  expect(actual).toEqual([
    ['imageUrl:required', 'projectUrl:optional', 'note:required'],
    ['imageUrl:optional', 'projectUrl:optional', 'note:required'],
    ['imageUrl:required', 'note:required'],
    ['imageUrl:required', 'projectUrl:optional', 'note:required'],
    ['imageUrl:optional', 'projectUrl:optional', 'note:required'],
    ['videoUrl:required', 'projectUrl:optional', 'note:optional'],
    ['imageUrl:required', 'videoUrl:optional', 'projectUrl:optional', 'note:required'],
    ['projectUrl:required', 'imageUrl:optional', 'videoUrl:optional', 'sourceUrl:optional', 'note:required'],
  ])
})

test('the registered test access record points at draft content version 0.2.0', () => {
  const access = createInitialTestStore().courses.find((course) => course.id === 'ai-ad-studio')
  expect(access).toMatchObject({
    status: 'draft',
    enrollmentMode: 'admin',
    contentKey: 'ai-ad-studio',
    contentVersion: '0.2.0',
  })
})

test('AI Creator Bootcamp keeps its compatible eight-session typed structure', () => {
  expect(bootcampCourse.id).toBe('ai-creator-bootcamp')
  expect(bootcampCourse.sessions).toHaveLength(8)
  expect(bootcampCourse.sessions[0].id).toBe('foundations')
  expect(bootcampCourse.sessions[0].items[0].id).toBe('how-context-shapes-an-output')

  for (const session of bootcampCourse.sessions) {
    expect(session.items).toHaveLength(3)
    expect(session.items.map((item) => item.kind)).toEqual(['lesson', 'lesson', 'assignment'])
    expect(session.items.every((item) => item.durationMinutes > 0 && item.blocks.length > 0)).toBe(true)
  }
})

test('every production registry entry loads matching typed content and valid learning routes', async () => {
  for (const entry of Object.values(productionCourseRegistry)) {
    const course = await entry.loadContent()
    expect(course.id).toBe(entry.id)
    expect(entry.route.appPath).toBe(`/app/courses/${entry.id}`)
    expect(entry.route.learningPath).toBe(`/learn/${entry.id}`)

    for (const item of getLearningItems(course)) {
      expect(getLearningItem(course, item.id)).toBe(item)
      const url = getCourseItemLearningUrl(entry, course, item.id)
      expect(url).toBe(`/learn/${entry.id}/${item.id}`)
      const [, routeKind, routeCourseId, routeItemId] = url?.split('/') ?? []
      expect(routeKind).toBe('learn')
      expect(routeCourseId).toBe(entry.id)
      expect(getLearningItem(course, routeItemId)).toBe(item)
    }

    expect(getCourseItemLearningUrl(entry, course, 'not-an-item')).toBeNull()
  }
})

test('the shared course-access decision keeps published, draft, and archived navigation coherent', () => {
  const common = {
    courseId: 'ai-ad-studio',
    enrollmentMode: 'admin' as const,
    hasProgress: false,
    learningUrl: '/learn/ai-ad-studio/ai-ad-studio-session-01-lesson-01',
  }

  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'active', role: 'student', status: 'published' })).toEqual({
    kind: 'learning',
    href: common.learningUrl,
    label: 'Start course',
  })
  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'active', hasProgress: true, role: 'student', status: 'published' })).toEqual({
    kind: 'learning',
    href: common.learningUrl,
    label: 'Continue learning',
  })
  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'completed', role: 'student', status: 'published' }).kind).toBe('learning')
  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'active', role: 'admin', status: 'draft' })).toEqual({
    kind: 'preview',
    href: '/admin/courses/ai-ad-studio/preview',
    label: 'Preview draft course',
  })
  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'active', role: 'student', status: 'draft' }).kind).toBe('unavailable')
  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'active', role: 'instructor', status: 'draft' }).kind).toBe('unavailable')
  expect(resolveCourseAccess({ ...common, enrollmentStatus: 'completed', role: 'student', status: 'archived' }).kind).toBe('unavailable')
  expect(resolveCourseAccess({ ...common, enrollmentMode: 'open', enrollmentStatus: null, role: 'student', status: 'published' })).toEqual({
    kind: 'enroll',
    label: 'Enroll in course',
  })
  expect(resolveCourseAccess({ ...common, enrollmentStatus: null, role: 'student', status: 'published' }).kind).toBe('pending')
})

test('authentication redirects accept only normalized internal destinations', () => {
  expect(safeInternalDestination('/app/courses/ai-creator-bootcamp?tab=progress')).toBe('/app/courses/ai-creator-bootcamp?tab=progress')
  expect(safeInternalDestination('https://example.com')).toBe('/app')
  expect(safeInternalDestination('//example.com')).toBe('/app')
  expect(safeInternalDestination('/\\example.com')).toBe('/app')
})
