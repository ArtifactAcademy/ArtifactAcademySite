import type {
  CourseAccess,
  CourseEnrollment,
  CourseRepository,
  StudentProfile,
} from '../services/types'
import { getSupabaseClient } from './client'

interface ProfileRecord {
  id: string
  full_name: string
  role: 'student' | 'instructor' | 'admin'
  account_status: 'active' | 'suspended'
  onboarding_completed_at: string | null
  created_at: string
  updated_at: string
}

interface CourseRecord {
  id: string
  status: 'draft' | 'published' | 'archived'
  enrollment_mode: 'admin' | 'open' | 'closed' | 'paid' | 'application'
  content_key: string
  content_version: string
  sort_order: number
  created_at: string
  updated_at: string
}

interface EnrollmentRecord {
  user_id: string
  course_id: string
  status: 'active' | 'inactive' | 'completed'
  enrollment_source: 'admin' | 'self'
  enrolled_by: string | null
  enrolled_at: string
  completed_at: string | null
  created_at: string
  updated_at: string
}

function mapProfile(record: ProfileRecord): StudentProfile {
  return {
    id: record.id,
    fullName: record.full_name,
    role: record.role,
    accountStatus: record.account_status,
    onboardingCompletedAt: record.onboarding_completed_at,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  }
}

function mapCourse(record: CourseRecord): CourseAccess {
  return {
    id: record.id,
    status: record.status,
    enrollmentMode: record.enrollment_mode,
    contentKey: record.content_key,
    contentVersion: record.content_version,
    sortOrder: record.sort_order,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  }
}

function mapEnrollment(record: EnrollmentRecord): CourseEnrollment {
  return {
    userId: record.user_id,
    courseId: record.course_id,
    status: record.status,
    enrollmentSource: record.enrollment_source,
    enrolledBy: record.enrolled_by,
    enrolledAt: record.enrolled_at,
    completedAt: record.completed_at,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  }
}

async function requireUserId() {
  const client = getSupabaseClient()
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) throw error ?? new Error('You must be signed in.')
  return data.user.id
}

const profileColumns = 'id, full_name, role, account_status, onboarding_completed_at, created_at, updated_at'
const enrollmentColumns = 'user_id, course_id, status, enrollment_source, enrolled_by, enrolled_at, completed_at, created_at, updated_at'

export function createSupabaseCourseRepository(): CourseRepository {
  const client = getSupabaseClient()

  async function getProfile() {
    const userId = await requireUserId()
    const { data, error } = await client
      .from('profiles')
      .select(profileColumns)
      .eq('id', userId)
      .maybeSingle()

    if (error) throw error
    if (!data) throw new Error('Your Artifact Academy profile is not available.')
    return mapProfile(data)
  }

  return {
    getProfile,

    async completeOnboarding(fullName) {
      const { error } = await client.rpc('complete_onboarding', { target_full_name: fullName })
      if (error) throw error
      return getProfile()
    },

    async updateProfile(fullName) {
      const userId = await requireUserId()
      const { data, error } = await client
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', userId)
        .select(profileColumns)
        .single()

      if (error) throw error
      return mapProfile(data)
    },

    async listCourses() {
      const { data, error } = await client
        .from('courses')
        .select('id, status, enrollment_mode, content_key, content_version, sort_order, created_at, updated_at')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as CourseRecord[]).map(mapCourse)
    },

    async listEnrollments() {
      const userId = await requireUserId()
      const { data, error } = await client
        .from('enrollments')
        .select(enrollmentColumns)
        .eq('user_id', userId)
        .order('enrolled_at', { ascending: false })

      if (error) throw error
      return ((data ?? []) as EnrollmentRecord[]).map(mapEnrollment)
    },

    async selfEnroll(courseId) {
      const response: { data: unknown; error: Error | null } = await client.rpc('self_enroll', { target_course_id: courseId })
      const { data, error } = response
      if (error) throw error
      let record: unknown = data
      if (Array.isArray(data)) record = (data as unknown[]).at(0)
      if (!record) throw new Error('The enrollment could not be created.')
      return mapEnrollment(record as EnrollmentRecord)
    },
  }
}
