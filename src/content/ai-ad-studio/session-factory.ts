import type { LearningSession } from '../types'

export function createDraftSession(number: number): LearningSession {
  const sessionNumber = String(number).padStart(2, '0')
  const sessionId = `ai-ad-studio-session-${sessionNumber}`

  return {
    id: sessionId,
    number,
    title: `Session ${number} — curriculum pending`,
    items: [
      {
        id: `${sessionId}-lesson-01`,
        sessionId,
        sessionNumber: number,
        position: 1,
        title: 'Lesson 1 — curriculum pending',
        kind: 'lesson',
        durationMinutes: 0,
        blocks: [],
      },
      {
        id: `${sessionId}-lesson-02`,
        sessionId,
        sessionNumber: number,
        position: 2,
        title: 'Lesson 2 — curriculum pending',
        kind: 'lesson',
        durationMinutes: 0,
        blocks: [],
      },
      {
        id: `${sessionId}-artifact`,
        sessionId,
        sessionNumber: number,
        position: 3,
        title: `Session ${number} artifact — curriculum pending`,
        kind: 'assignment',
        durationMinutes: 0,
        blocks: [],
      },
    ],
  }
}
