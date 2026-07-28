export function formatAdminDate(value: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function humanize(value: string) {
  return value.replaceAll('_', ' ').replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function courseDisplayName(courseId: string) {
  return getCourseRegistryEntry(courseId)?.title ?? humanize(courseId)
}
import { getCourseRegistryEntry } from '../content/course-registry'
