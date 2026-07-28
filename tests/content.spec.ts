import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { learningCourse as adStudioCourse } from '../src/content/ai-ad-studio/course'
import { learningCourse as bootcampCourse } from '../src/content/ai-creator-bootcamp/course'
import { learningCourse as bootcampV2Course } from '../src/content/ai-creator-bootcamp-v2/course'
import { contextWindowPackingLab as sharedContextWindowPackingLab } from '../src/content/shared/context-window-packing-lab'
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

function v2PromptBlocks() {
  return bootcampV2Course.sessions.flatMap((session) => session.items.flatMap((item) => (
    item.blocks.filter((block): block is PromptBlockContent => block.type === 'prompt')
  )))
}

function v2AssignmentBlocks() {
  return bootcampV2Course.sessions.map((session) => {
    const block = session.items[2].blocks.find((candidate): candidate is ArtifactAssignmentBlock => candidate.type === 'artifact-assignment')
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

test('the original AI Creator Bootcamp preserves every production item and lab ID', () => {
  expect(bootcampCourse.sessions.map((session) => session.id)).toEqual([
    'foundations',
    'prompt-patterns',
    'references',
    'components',
    'brand-systems',
    'motion',
    'shipping',
    'capstone',
  ])
  expect(getLearningItems(bootcampCourse).map((item) => item.id)).toEqual([
    'how-context-shapes-an-output',
    'context-window-packing',
    'foundations-artifact',
    'prompt-anatomy',
    'testing-and-refining-prompts',
    'prompt-patterns-artifact',
    'choosing-useful-references',
    'directing-with-constraints',
    'references-artifact',
    'component-thinking',
    'building-your-layout',
    'components-artifact',
    'defining-a-visual-direction',
    'applying-repeatable-rules',
    'brand-systems-artifact',
    'motion-with-purpose',
    'interaction-states',
    'motion-artifact',
    'preparing-a-release',
    'deployment-checks',
    'shipping-artifact',
    'building-the-project-story',
    'presenting-your-work',
    'capstone-artifact',
  ])
  const originalLab = bootcampCourse.sessions[0].items[1].blocks.find((block) => block.type === 'interactive-lab')
  expect(originalLab).toMatchObject({ id: 'packing-lab', lab: 'context-window-packing' })
  if (!originalLab || originalLab.type !== 'interactive-lab') throw new Error('Missing original context lab')
  expect(originalLab.config).toBe(sharedContextWindowPackingLab)
})

test('AI Creator Bootcamp 2.0 has eight independent complete typed sessions', () => {
  expect(bootcampV2Course.id).toBe('ai-creator-bootcamp-v2')
  expect(bootcampV2Course.title).toBe('AI Creator Bootcamp')
  expect(bootcampV2Course.sessions).toHaveLength(8)

  const allItemIds = new Set<string>()
  const allBlockIds = new Set<string>()
  for (const [index, session] of bootcampV2Course.sessions.entries()) {
    const number = index + 1
    expect(session.id).toBe(`ai-creator-bootcamp-v2-session-${String(number).padStart(2, '0')}`)
    expect(session.items).toHaveLength(3)
    expect(session.items.map((item) => item.kind)).toEqual(['lesson', 'lesson', 'assignment'])
    expect(session.items.map((item) => item.position)).toEqual([1, 2, 3])
    expect(session.items.map((item) => item.durationMinutes)).toEqual([15, 15, 30])
    expect(session.title).not.toMatch(/pending|placeholder|scaffold/i)

    for (const item of session.items) {
      expect(item.id).toMatch(/^ai-creator-bootcamp-v2-session-/)
      expect(allItemIds.has(item.id)).toBe(false)
      allItemIds.add(item.id)
      expect(item.blocks.length).toBeGreaterThan(0)
      expect(item.title).not.toMatch(/pending|placeholder|scaffold/i)
      for (const block of item.blocks) {
        expect(allBlockIds.has(block.id), `duplicate block ID ${block.id}`).toBe(false)
        allBlockIds.add(block.id)
      }
    }

    for (const lesson of session.items.slice(0, 2)) {
      expect(lesson.blocks.some((block) => block.type === 'video')).toBe(true)
      expect(lesson.blocks.some((block) => block.type === 'objectives')).toBe(true)
      expect(lesson.blocks.some((block) => block.type === 'comprehension-check')).toBe(true)
      expect(lesson.blocks.some((block) => block.type === 'instructor-note')).toBe(true)
    }
  }

  expect([...allItemIds].some((id) => getLearningItems(bootcampCourse).some((item) => item.id === id))).toBe(false)
})

test('AI Creator Bootcamp 2.0 exactly preserves all approved prompts and placeholders', () => {
  const specificationPath = fileURLToPath(new URL('../docs/courses/ai-creator-bootcamp-v2/COURSE_SPEC.md', import.meta.url))
  const specification = readFileSync(specificationPath, 'utf8')
  const approvedTextBlocks = [...specification.matchAll(/```text\n([\s\S]*?)\n```/g)].map((match) => match[1])
  const approvedPrompts = approvedTextBlocks.filter((block) => !block.startsWith('student-portfolio/'))
  const renderedPrompts = v2PromptBlocks().map((block) => block.prompt)

  expect(approvedPrompts).toHaveLength(14)
  expect(renderedPrompts).toEqual(approvedPrompts)
  for (const placeholder of [
    '[GOAL]',
    '[WHAT HAPPENED]',
    '[WHAT SHOULD HAVE HAPPENED]',
    '[LOCATION]',
    '[WHAT HAPPENS]',
    '[WHAT SHOULD HAPPEN]',
    '[SPECIFIC VISUAL CHANGE]',
    '[SPECIFIC INTERACTION CHANGE]',
    '[SPECIFIC USABILITY IMPROVEMENT]',
  ]) expect(renderedPrompts.join('\n')).toContain(placeholder)
})

test('AI Creator Bootcamp 2.0 configures only the approved external submission fields', () => {
  const actual = v2AssignmentBlocks().map((block) => block.assignment.submissionFields?.map((field) => (
    `${field.id}:${field.required === true ? 'required' : 'optional'}`
  )))

  expect(actual).toEqual([
    ['projectUrl:required', 'sourceUrl:optional', 'imageUrl:required', 'note:required'],
    ['projectUrl:required', 'sourceUrl:optional', 'imageUrl:required', 'note:required'],
    ['projectUrl:required', 'sourceUrl:optional', 'note:required'],
    ['projectUrl:required', 'sourceUrl:optional', 'imageUrl:required', 'note:required'],
    ['sourceUrl:required', 'projectUrl:optional', 'note:required'],
    ['projectUrl:required', 'sourceUrl:optional', 'imageUrl:required', 'note:required'],
    ['projectUrl:required', 'sourceUrl:optional', 'imageUrl:required', 'note:required'],
    ['projectUrl:required', 'sourceUrl:required', 'imageUrl:required', 'note:required'],
  ])
  expect(actual.flat().some((field) => field?.startsWith('videoUrl:'))).toBe(false)
})

test('AI Creator Bootcamp 2.0 reuses the context lab safely and contains student-safety rules', () => {
  const v2LabBlocks = bootcampV2Course.sessions.flatMap((session) => session.items.flatMap((item) => (
    item.blocks.filter((block) => block.type === 'interactive-lab')
  )))
  expect(v2LabBlocks).toHaveLength(1)
  expect(v2LabBlocks[0]).toMatchObject({ id: 'v2-s03-context-packing-lab', lab: 'context-window-packing' })
  expect(v2LabBlocks[0]?.config).toBe(sharedContextWindowPackingLab)

  const contentText = bootcampV2Course.sessions.flatMap((session) => session.items.flatMap((item) => item.blocks)).map((block) => {
    if (block.type === 'paragraph') return block.text
    if (block.type === 'instructor-note') return block.message
    if (block.type === 'objectives') return block.items.join(' ')
    if (block.type === 'prompt') return block.prompt
    return ''
  }).join('\n')
  expect(contentText).toMatch(/never invent|do not invent/i)
  expect(contentText).toMatch(/home address/i)
  expect(contentText).toMatch(/private phone number/i)
  expect(contentText).toMatch(/secret|credential/i)
  expect(contentText).toMatch(/advanced Git/i)
})

test('the test access record installs AI Creator Bootcamp 2.0 as draft and admin-enrolled', () => {
  const access = createInitialTestStore().courses.find((course) => course.id === 'ai-creator-bootcamp-v2')
  expect(access).toMatchObject({
    status: 'draft',
    enrollmentMode: 'admin',
    contentKey: 'ai-creator-bootcamp-v2',
    contentVersion: '2.0.0',
  })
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
