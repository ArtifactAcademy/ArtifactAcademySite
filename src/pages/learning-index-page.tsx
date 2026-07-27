import { Navigate } from 'react-router'
import { useEnrollment } from '../components/auth/use-enrollment'

export function LearningIndexPage() {
  const { currentItemId, entry } = useEnrollment()
  return <Navigate replace to={`${entry.route.learningPath}/${currentItemId}`} />
}
