import { createBootcampV2Session } from './session-builder'

const resumeInterviewerPrompt = `Help a beginner create an accurate resume.

Ask one question at a time.

Rules:
- Begin with concrete multiple-choice questions.
- Include an “Other” option.
- Keep each question under 15 words.
- Ask only one short follow-up when evidence is missing.
- Never invent experience, metrics, awards, responsibilities or skills.
- Mark uncertain information for review.
- Do not request sensitive personal information.

After the interview, produce:

1. Professional summary
2. Skills
3. Experience
4. Education
5. Projects
6. Optional activities or volunteering
7. Missing-information checklist
8. A complete resume.md`

const resumePageClaudeCodePrompt = `Read resume.md and design-bible.md before editing.

Create or update a responsive resume page.

Requirements:

- preserve every factual claim;
- follow the design bible;
- include a print-friendly layout;
- use clear semantic headings;
- avoid rating bars and fake skill percentages;
- avoid adding missing facts;
- mark unresolved placeholders clearly;
- test mobile and desktop layouts;
- summarize every file changed.`

export const session06 = createBootcampV2Session({
  id: 'ai-creator-bootcamp-v2-session-06',
  number: 6,
  title: 'Build Your Resume with AI',
  lessons: [
    {
      title: 'Collect Evidence Without Blank-Screen Pressure',
      heading: 'Build the resume from verifiable evidence',
      objectives: [
        'Choose a current stage, strongest areas, experience sources, desired opportunities, tools, and resume style.',
        'Ask one short follow-up only when useful evidence is missing.',
        'Separate verified facts, uncertain information, and missing information.',
      ],
      paragraphs: [
        'Begin with small choices: student, job seeker, creator, employee, entrepreneur, or other; technical, creative, communication, leadership, organization, or other strengths; and evidence from school, work, volunteering, projects, clubs, or another real source.',
        'When evidence is thin, ask one short question: What did you make? Who was it for? What problem did it solve? What was your contribution? What improved? What can be verified? Never turn an unanswered question into a claim.',
      ],
      prompts: [{ title: 'Resume Interviewer', prompt: resumeInterviewerPrompt }],
      resources: [{
        title: 'Evidence review worksheet',
        type: 'Worksheet',
        description: 'For every claim, record the learner-provided evidence, verification status, uncertainty, and any missing detail that needs review.',
      }],
      check: {
        question: 'What should AI do with an uncertain achievement?',
        options: [
          { id: 'review', label: 'Mark it for the learner to review' },
          { id: 'metric', label: 'Invent a convincing metric' },
          { id: 'award', label: 'Turn it into an award' },
        ],
        correctOptionId: 'review',
        explanation: 'A resume must distinguish evidence from uncertainty. Plausible invention is still false information.',
      },
      note: 'Do not request a home address, private phone number, or unnecessary personal data. Minors should use safe contact options.',
    },
    {
      title: 'Turn the Resume Into a Page',
      heading: 'Preserve facts while improving structure and presentation',
      objectives: [
        'Read resume.md and design-bible.md as authoritative sources before editing.',
        'Create a responsive, semantic, print-friendly resume page.',
        'Test mobile and desktop without fake ratings, percentages, or missing facts.',
      ],
      paragraphs: [
        'Presentation can improve without changing the evidence. Preserve every factual claim, use clear semantic headings, follow the design bible, and keep unresolved placeholders visibly marked for review.',
        'Check the page on mobile and desktop and in print preview. Avoid rating bars and fake skill percentages because they create unsupported precision instead of useful evidence.',
      ],
      prompts: [{ title: 'Resume-page Claude Code prompt', prompt: resumePageClaudeCodePrompt }],
      resources: [{
        title: 'Resume page QA guide',
        type: 'Guide',
        description: 'Check factual preservation, semantic headings, responsive layout, readable print output, safe contact information, and clearly marked unresolved placeholders.',
      }],
      check: {
        question: 'Which change is safe for the resume page?',
        options: [
          { id: 'layout', label: 'Improve layout while preserving every claim' },
          { id: 'percent', label: 'Add invented skill percentages' },
          { id: 'result', label: 'Invent a project result' },
        ],
        correctOptionId: 'layout',
        explanation: 'Structure and presentation may improve, but facts must remain grounded in the learner’s evidence.',
      },
      note: 'Ask the learner to review every claim before submission. A polished false statement is still a failure.',
    },
  ],
  assignment: {
    title: 'Resume Webpage',
    description: 'Submit resume.md, the resume page or preview, a screenshot, and a note confirming that every claim was reviewed.',
    finished: [
      'The resume is factual and excludes unnecessary private information.',
      'The page follows the design bible and works on mobile.',
      'The page prints cleanly, with unresolved information clearly marked.',
    ],
    deliverables: [
      'resume.md',
      'Resume page URL or preview',
      'A screenshot',
      'Confirmation that every claim was reviewed',
    ],
    submissionFields: [
      { id: 'projectUrl', required: true },
      { id: 'sourceUrl' },
      { id: 'imageUrl', required: true },
      { id: 'note', required: true },
    ],
    note: 'Reject invented claims, metrics, awards, responsibilities, skills, or outcomes. Uncertainty belongs in a review checklist, not in the published resume.',
  },
})

