import type { ContextWindowPackingLabConfig } from '../types'

export const contextWindowPackingLab: ContextWindowPackingLabConfig = {
  id: 'context-window-packing',
  title: 'Context Window Packing Lab',
  description: 'Pack the most useful information into a limited context window. Leave out anything that wastes space or competes with the goal.',
  capacity: 8,
  recommendedCardIds: ['system-instruction', 'user-goal', 'useful-reference', 'output-format'],
  cards: [
    {
      id: 'system-instruction',
      title: 'System instruction',
      size: 2,
      impact: 'helpful',
      explanation: 'Defines the model’s role and the rules that should govern the response.',
    },
    {
      id: 'user-goal',
      title: 'User goal',
      size: 2,
      impact: 'helpful',
      explanation: 'States the outcome the response must accomplish.',
    },
    {
      id: 'useful-reference',
      title: 'Useful reference',
      size: 2,
      impact: 'helpful',
      explanation: 'Grounds the response in relevant facts and examples.',
    },
    {
      id: 'output-format',
      title: 'Output format',
      size: 1,
      impact: 'helpful',
      explanation: 'Makes the expected structure explicit and easier to follow.',
    },
    {
      id: 'irrelevant-old-conversation',
      title: 'Irrelevant old conversation',
      size: 3,
      impact: 'harmful',
      explanation: 'Consumes scarce context without helping the current task.',
    },
    {
      id: 'unrelated-personal-detail',
      title: 'Unrelated personal detail',
      size: 2,
      impact: 'harmful',
      explanation: 'Adds noise and can pull attention away from the requested outcome.',
    },
    {
      id: 'conflicting-instruction',
      title: 'Conflicting instruction',
      size: 2,
      impact: 'harmful',
      explanation: 'Competes with the goal and makes the intended behavior ambiguous.',
    },
  ],
}

