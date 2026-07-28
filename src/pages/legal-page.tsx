import { ArrowLeft, CircleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { BrandMark, MarketingContainer } from '../components/marketing/marketing-shared'

const legalContent = {
  privacy: {
    title: 'Privacy notice',
    summary: 'This notice explains the information Artifact Academy handles when you join the interest list, create an account, enroll in a course, or use the learning workspace.',
    sections: [
      ['Information we handle', 'Account registration uses your name and email address. The product also stores course enrollments, lesson and lab progress, artifact links and notes you submit, instructor feedback, account status, and security-relevant administrator actions. The interest form stores your email, consent time, form source, and limited campaign parameters.'],
      ['How we use it', 'We use this information to authenticate you, operate course access, restore your progress, review submitted work, support the service, prevent abuse, and send updates you requested. Registration creates an account but does not automatically enroll you in a course.'],
      ['Service providers and sharing', 'Supabase provides authentication and application data services, and Cloudflare delivers the website. We use these providers to operate Artifact Academy. We do not sell student personal information. Links you choose to submit may point to third-party or publicly accessible services governed by their own terms.'],
      ['Retention and security', 'Account and learning records are retained while needed to provide the service and preserve course history. Privileged-action records may be retained for security and accountability. Access is restricted with authenticated sessions, role checks, and database row-level security, but no online service can promise absolute security.'],
      ['Your choices', 'You can update your display name in the product, unsubscribe from optional launch messages, and request account suspension or deletion through the contact channel in your official Artifact Academy communications. Permanent deletion may remove progress and submissions and may not remove records that must be retained for security or legal obligations.'],
    ],
  },
  terms: {
    title: 'Terms of use',
    summary: 'These terms govern access to the Artifact Academy website, student accounts, course materials, learning tools, and submission-review features.',
    sections: [
      ['Accounts and enrollment', 'Provide accurate account information and keep passwords, verification codes, recovery links, and authenticated sessions private. Account registration and course enrollment are separate. An account may have no course access, and AI Creator Bootcamp initially requires administrator enrollment. No payment or application transaction is offered in this phase.'],
      ['Acceptable use', 'Use the service for lawful learning activities. Do not probe or bypass access controls, interfere with the service, impersonate another person, upload malicious material, or use course and community features to violate another person’s rights.'],
      ['Course materials and your work', 'Artifact Academy course materials, branding, and product interfaces remain protected by their respective rights. You may use course materials for your own participation unless a course states otherwise. You retain rights you hold in submitted artifacts and grant Artifact Academy the limited permission needed to store, display, and review them for course delivery.'],
      ['Availability and account action', 'Course publishing, enrollment mode, schedules, and features may change. Artifact Academy may suspend an account or deactivate enrollment to protect learners, instructors, or the service, including for misuse of the product. Stored progress is ordinarily preserved when enrollment is deactivated.'],
      ['Learning service', 'Course materials and instructor feedback are educational and are provided without a promise of a particular professional, employment, or business outcome. You are responsible for evaluating and safely using outputs from AI tools and third-party services.'],
      ['Changes and questions', 'Material updates to these terms will be published with a new effective date. Questions or account requests should be sent through the contact channel included in official Artifact Academy communications. If you do not agree to updated terms, stop using the service and request account closure.'],
    ],
  },
} as const

export function LegalPage({ type }: { type: keyof typeof legalContent }) {
  const content = legalContent[type]

  return (
    <div className="min-h-screen bg-background text-foreground" data-theme="dark">
      <header className="border-b border-border bg-card">
        <MarketingContainer className="flex h-16 items-center justify-between gap-4">
          <Link to="/"><BrandMark compact /></Link>
          <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground" to="/">
            <ArrowLeft aria-hidden="true" className="size-4" /> Back to landing page
          </Link>
        </MarketingContainer>
      </header>
      <main className="py-12 sm:py-18">
        <MarketingContainer className="max-w-3xl">
          <div className="rounded-card border border-clay/30 bg-clay-soft p-4 text-sm leading-6 text-foreground">
            <p className="flex items-center gap-2 font-semibold text-clay"><CircleAlert aria-hidden="true" className="size-4" /> Read before registering</p>
            <p className="mt-1 text-muted">Effective July 27, 2026. This plain-language notice applies to the current account and learning product.</p>
          </div>
          <h1 className="mt-9 text-3xl font-bold tracking-tight sm:text-4xl">{content.title}</h1>
          <p className="mt-4 text-base leading-7 text-muted">{content.summary}</p>
          <div className="mt-10 space-y-8">
            {content.sections.map(([heading, body]) => (
              <section key={heading}>
                <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
                <p className="mt-2 text-sm leading-7 text-muted">{body}</p>
              </section>
            ))}
          </div>
        </MarketingContainer>
      </main>
    </div>
  )
}
