import { useState, type FormEvent } from 'react'
import { Check, Clock3, RotateCcw, Send } from 'lucide-react'
import type {
  LearningAssignment,
  LearningSubmission,
  SubmissionFieldId,
  SubmissionStatus,
} from '../../content/types'
import { cn } from '../../lib/cn'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { FeedbackBanner } from '../ui/feedback-banner'
import { StatusBadge } from '../ui/status-badge'

interface ArtifactSubmissionProps {
  assignment: LearningAssignment
  submission: LearningSubmission | undefined
  onSubmit: (submission: LearningSubmission) => Promise<void>
  preview?: boolean
  submitting?: boolean
}

const defaultSubmissionFields = [
  { id: 'projectUrl', required: true },
  { id: 'sourceUrl', required: true },
  { id: 'note', required: true },
] as const

const fieldPresentation: Record<SubmissionFieldId, {
  input: 'url' | 'textarea'
  label: string
  placeholder: string
}> = {
  imageUrl: { input: 'url', label: 'Image URL', placeholder: 'https://' },
  videoUrl: { input: 'url', label: 'Video URL', placeholder: 'https://' },
  projectUrl: { input: 'url', label: 'Live artifact URL', placeholder: 'https://' },
  sourceUrl: { input: 'url', label: 'Source URL', placeholder: 'https://' },
  note: { input: 'textarea', label: 'Note for your instructor', placeholder: 'What would you like feedback on?' },
}

function emptySubmission(status: SubmissionStatus = 'submitted'): LearningSubmission {
  return { status, imageUrl: '', videoUrl: '', projectUrl: '', sourceUrl: '', note: '' }
}

const stateCopy: Record<SubmissionStatus, { heading: string; description: string }> = {
  submitted: {
    heading: 'Submitted for review',
    description: 'Your instructor will review this artifact and respond here.',
  },
  'needs-revision': {
    heading: 'Changes requested',
    description: 'Review the instructor note, update the artifact, and resubmit.',
  },
  approved: {
    heading: 'Artifact approved',
    description: 'This artifact has met the assignment requirements.',
  },
}

export function ArtifactSubmission({ assignment, submission, onSubmit, preview = false, submitting = false }: ArtifactSubmissionProps) {
  const [draft, setDraft] = useState<LearningSubmission>(submission ?? emptySubmission())
  const [validationError, setValidationError] = useState<string | null>(null)
  const submissionFields = assignment.submissionFields ?? defaultSubmissionFields

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextSubmission = {
      ...draft,
      status: 'submitted' as const,
      imageUrl: draft.imageUrl.trim(),
      videoUrl: draft.videoUrl.trim(),
      projectUrl: draft.projectUrl.trim(),
      sourceUrl: draft.sourceUrl.trim(),
      note: draft.note.trim(),
    }
    if (!submissionFields.some((field) => nextSubmission[field.id])) {
      setValidationError('Add at least one external deliverable or note before submitting.')
      return
    }
    setValidationError(null)
    await onSubmit(nextSubmission)
  }

  const canEdit = !submission || submission.status === 'needs-revision'

  return (
    <section aria-labelledby="artifact-submission-heading" className="space-y-4">
      <Card className="p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ai">Artifact assignment</p>
        <h2 className="mt-2 text-lg font-semibold" id="artifact-submission-heading">{assignment.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{assignment.description}</p>
        <ul className="mt-4 space-y-2">
          {assignment.deliverables.map((deliverable) => (
            <li className="flex gap-2 text-sm text-foreground" key={deliverable}>
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
              {deliverable}
            </li>
          ))}
        </ul>
      </Card>

      {submission && <SubmissionState submission={submission} />}

      {preview && (
        <FeedbackBanner tone="info">
          Preview mode is read-only. Submission fields are shown only after an assignment brief is authored, and nothing entered here can create a student submission.
        </FeedbackBanner>
      )}

      {canEdit && preview && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Configured submission inputs</h3>
          <p className="mt-1 text-xs leading-5 text-muted">These disabled fields show exactly what students will be asked to submit.</p>
          <div className="mt-4 space-y-4">
            {submissionFields.map((field) => (
              <SubmissionField
                disabled
                fieldId={field.id}
                key={field.id}
                onChange={() => undefined}
                required={field.required ?? false}
                value=""
              />
            ))}
          </div>
        </Card>
      )}

      {canEdit && !preview && (
        <Card className="p-5">
          <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
            {submissionFields.map((field) => (
              <SubmissionField
                fieldId={field.id}
                key={field.id}
                onChange={(value) => setDraft((current) => ({ ...current, [field.id]: value }))}
                required={field.required ?? false}
                value={draft[field.id]}
              />
            ))}
            {validationError && <FeedbackBanner tone="error">{validationError}</FeedbackBanner>}
            <Button className="w-full sm:w-auto" disabled={submitting} type="submit">
              {submission?.status === 'needs-revision' ? <RotateCcw aria-hidden="true" className="size-4" /> : <Send aria-hidden="true" className="size-4" />}
              {submitting ? 'Submitting…' : submission?.status === 'needs-revision' ? 'Resubmit artifact' : 'Submit artifact'}
            </Button>
          </form>
        </Card>
      )}
    </section>
  )
}

function SubmissionField({
  disabled = false,
  fieldId,
  onChange,
  required = false,
  value,
}: {
  disabled?: boolean
  fieldId: SubmissionFieldId
  onChange: (value: string) => void
  required?: boolean
  value: string
}) {
  const presentation = fieldPresentation[fieldId]
  const inputId = `artifact-${fieldId.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`

  return (
    <div>
      <label className="text-xs font-semibold" htmlFor={inputId}>
        {presentation.label}{!required && <span className="ml-1 font-normal text-subtle">Optional</span>}
      </label>
      {presentation.input === 'textarea' ? (
        <textarea
          className="mt-2 min-h-28 w-full resize-y rounded-control border border-border-strong bg-background px-3 py-2.5 text-sm leading-6 text-foreground placeholder:text-subtle"
          disabled={disabled}
          id={inputId}
          onChange={(event) => onChange(event.target.value)}
          placeholder={presentation.placeholder}
          required={required}
          value={value}
        />
      ) : (
        <input
          className="mt-2 h-10 w-full rounded-control border border-border-strong bg-background px-3 text-sm text-foreground placeholder:text-subtle"
          disabled={disabled}
          id={inputId}
          onChange={(event) => onChange(event.target.value)}
          placeholder={presentation.placeholder}
          required={required}
          type="url"
          value={value}
        />
      )}
    </div>
  )
}

function SubmissionState({ submission }: { submission: LearningSubmission }) {
  const copy = stateCopy[submission.status]
  const approved = submission.status === 'approved'
  const revision = submission.status === 'needs-revision'
  const Icon = approved ? Check : revision ? RotateCcw : Clock3

  return (
    <div
      className={cn(
        'rounded-card border p-4',
        approved && 'border-success/30 bg-success-soft',
        revision && 'border-clay/30 bg-clay-soft',
        submission.status === 'submitted' && 'border-border bg-card',
      )}
    >
      <div className="flex flex-wrap items-start gap-3">
        <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', approved ? 'bg-success text-white' : revision ? 'bg-clay text-white' : 'bg-card-secondary text-muted')}>
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{copy.heading}</h3>
            <StatusBadge accent={approved ? 'success' : revision ? 'clay' : 'neutral'}>
              {submission.status === 'needs-revision' ? 'Needs revision' : submission.status === 'approved' ? 'Approved' : 'Submitted'}
            </StatusBadge>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted">{copy.description}</p>
        </div>
      </div>
      {submission.feedback && (
        <div className="mt-4 border-t border-current/10 pt-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-subtle">Instructor feedback</p>
          <p className="mt-2 text-sm leading-6 text-foreground">{submission.feedback}</p>
          <p className="mt-2 text-xs font-semibold text-clay">Alireza Alampour</p>
        </div>
      )}
    </div>
  )
}
