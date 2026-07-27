import type {
  ArtifactAssignmentBlock,
  InteractiveLabBlockContent,
  LearningCourse,
  LearningItem,
} from './types'

export function getLearningItems(course: LearningCourse) {
  return course.sessions.flatMap((session) => session.items)
}

export function getLearningItem(course: LearningCourse, itemId: string | undefined) {
  return getLearningItems(course).find((item) => item.id === itemId)
}

export function getLearningItemState(
  course: LearningCourse,
  itemId: string,
  completedIds: ReadonlySet<string>,
) {
  if (completedIds.has(itemId)) return 'completed' as const
  const firstIncompleteItem = getLearningItems(course).find((item) => !completedIds.has(item.id))
  return firstIncompleteItem?.id === itemId ? 'current' as const : 'locked' as const
}

export function getArtifactAssignmentBlock(item: LearningItem) {
  return item.blocks.find((block): block is ArtifactAssignmentBlock => block.type === 'artifact-assignment')
}

export function getInteractiveLabBlocks(item: LearningItem) {
  return item.blocks.filter((block): block is InteractiveLabBlockContent => block.type === 'interactive-lab')
}
