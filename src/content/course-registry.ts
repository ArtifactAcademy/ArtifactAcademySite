import type { LearningCourse } from './types'

export interface CourseArtwork {
  accent: 'success' | 'clay' | 'ai'
  eyebrow: string
  motif: 'constellation' | 'workbench'
}

export interface CourseRouteMetadata {
  appPath: string
  learningPath: string
}

export interface CourseRegistryEntry {
  id: string
  title: string
  shortDescription: string
  artwork: CourseArtwork
  route: CourseRouteMetadata
  loadContent: () => Promise<LearningCourse>
}

export const productionCourseRegistry = {
  'ai-creator-bootcamp': {
    id: 'ai-creator-bootcamp',
    title: 'AI Creator Bootcamp',
    shortDescription: 'Build practical AI workflows and publish a portfolio of useful, reviewable artifacts.',
    artwork: {
      accent: 'ai',
      eyebrow: 'Eight-session flagship course',
      motif: 'constellation',
    },
    route: {
      appPath: '/app/courses/ai-creator-bootcamp',
      learningPath: '/learn/ai-creator-bootcamp',
    },
    async loadContent() {
      const { learningCourse } = await import('./ai-creator-bootcamp/course')
      return learningCourse
    },
  },
  'ai-creator-bootcamp-v2': {
    id: 'ai-creator-bootcamp-v2',
    title: 'AI Creator Bootcamp',
    shortDescription: 'Learn prompting, context management, Claude Artifacts, Claude Code and GitHub by building and publishing a personal portfolio.',
    artwork: {
      accent: 'ai',
      eyebrow: 'Eight-session flagship course',
      motif: 'constellation',
    },
    route: {
      appPath: '/app/courses/ai-creator-bootcamp-v2',
      learningPath: '/learn/ai-creator-bootcamp-v2',
    },
    async loadContent() {
      const { learningCourse } = await import('./ai-creator-bootcamp-v2/course')
      return learningCourse
    },
  },
  'ai-ad-studio': {
    id: 'ai-ad-studio',
    title: 'AI Ad Studio: Invent a Product, Build Its World, Launch It',
    shortDescription: 'Develop one fictional product through a playful, beginner-friendly visual advertising studio.',
    artwork: {
      accent: 'clay',
      eyebrow: 'Eight-session studio course · Draft',
      motif: 'workbench',
    },
    route: {
      appPath: '/app/courses/ai-ad-studio',
      learningPath: '/learn/ai-ad-studio',
    },
    async loadContent() {
      const { learningCourse } = await import('./ai-ad-studio/course')
      return learningCourse
    },
  },
} satisfies Record<string, CourseRegistryEntry>

export type ProductionCourseId = keyof typeof productionCourseRegistry

const testRegistry: Record<string, CourseRegistryEntry> = import.meta.env?.MODE === 'test'
  ? {
      'artifact-workflows-lab': {
        id: 'artifact-workflows-lab',
        title: 'Artifact Workflows Lab',
        shortDescription: 'A compact test-only course used to exercise the multi-course product experience.',
        artwork: {
          accent: 'clay',
          eyebrow: 'Studio course',
          motif: 'workbench',
        },
        route: {
          appPath: '/app/courses/artifact-workflows-lab',
          learningPath: '/learn/artifact-workflows-lab',
        },
        async loadContent() {
          const { testLearningCourse } = await import('../lib/testing/test-course-content')
          return testLearningCourse
        },
      },
    }
  : {}

export const courseRegistry: Readonly<Record<string, CourseRegistryEntry>> = {
  ...productionCourseRegistry,
  ...testRegistry,
}

export function getCourseRegistryEntry(courseId: string | undefined) {
  return courseId ? courseRegistry[courseId] : undefined
}

export function listCourseRegistryEntries() {
  return Object.values(courseRegistry)
}

export async function loadCourseContent(courseId: string) {
  const entry = getCourseRegistryEntry(courseId)
  if (!entry) return null
  const course = await entry.loadContent()
  return course.id === courseId ? course : null
}
