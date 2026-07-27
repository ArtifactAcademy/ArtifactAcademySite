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

const productionRegistry = {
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
} satisfies Record<string, CourseRegistryEntry>

export type ProductionCourseId = keyof typeof productionRegistry

const testRegistry: Record<string, CourseRegistryEntry> = import.meta.env.MODE === 'test'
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
  ...productionRegistry,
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
