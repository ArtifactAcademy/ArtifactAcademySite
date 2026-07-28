import { expect, test, type Page } from '@playwright/test'
import { productionCourseRegistry } from '../src/content/course-registry'
import { createInitialTestStore } from '../src/lib/testing/in-memory-services'

type TestUser = 'enrolled' | 'unenrolled' | 'student-b' | 'multi-course' | 'registered' | 'suspended' | 'admin' | 'suspended-admin' | 'instructor'

interface TestHarness {
  authSnapshot: (user: TestUser) => { hasPassword: boolean; oauthDestination: string | null; passwordResetEmail: string | null }
  beginPasswordRecovery: (user: TestUser) => void
  confirmPasswordRegistration: () => void
  reset: () => void
  signInAs: (user: TestUser) => void
  signOut: () => void
  seedProgress: (user: TestUser, progress: { completedItemIds?: string[]; completedLabIds?: string[] }, courseId?: string) => void
  seedSubmission: (user: TestUser, assignmentId: string, submission: { status: 'submitted' | 'needs-revision' | 'approved'; imageUrl: string; videoUrl: string; projectUrl: string; sourceUrl: string; note: string; feedback?: string }, courseId?: string) => void
  setAccountStatus: (user: TestUser, status: 'active' | 'suspended') => void
  setCourseStatus: (courseId: string, status: 'draft' | 'published' | 'archived') => void
  setEnrollment: (user: TestUser, courseId: string, status: 'active' | 'inactive' | 'completed') => void
  setOnboardingResult: (result: 'success' | 'server-error') => void
  setWaitlistResult: (result: 'success' | 'server-error') => void
  waitlistSnapshot: () => Array<{ email: string; source?: 'landing-hero' | 'landing-footer'; utmSource?: string; utmMedium?: string; utmCampaign?: string; website?: string }>
  snapshot: (user: TestUser, courseId?: string) => {
    profile: { fullName: string; role: 'student' | 'instructor' | 'admin'; accountStatus: 'active' | 'suspended'; onboardingCompletedAt: string | null }
    enrollments: Array<{ courseId: string; status: 'active' | 'inactive' | 'completed' }>
    progress: { completedItemIds: string[]; completedLabIds: string[] }
    submissions: Record<string, { status: 'submitted' | 'needs-revision' | 'approved'; imageUrl: string; videoUrl: string; projectUrl: string; sourceUrl: string; note: string; feedback?: string }>
  }
}

declare global { interface Window { __ARTIFACT_ACADEMY_TEST__: TestHarness } }

const courseId = 'ai-creator-bootcamp'
const bootcampV2Id = 'ai-creator-bootcamp-v2'
const bootcampV2FirstItemId = 'ai-creator-bootcamp-v2-session-01-lesson-01'
const bootcampV2ContextItemId = 'ai-creator-bootcamp-v2-session-03-lesson-01'
const bootcampV2FinalAssignmentId = 'ai-creator-bootcamp-v2-session-08-artifact'
const aiAdStudioId = 'ai-ad-studio'
const aiAdStudioFirstItemId = 'ai-ad-studio-session-01-lesson-01'
const workflowCourseId = 'artifact-workflows-lab'
const coursePath = `/learn/${courseId}`
const firstLessonId = 'how-context-shapes-an-output'
const labLessonId = 'context-window-packing'
const labBlockId = 'packing-lab'
const assignmentId = 'foundations-artifact'
const verificationCode = '123456'
const recommendedCards = ['System instruction', 'User goal', 'Useful reference', 'Output format'] as const
const itemPath = (itemId: string) => `${coursePath}/${itemId}`

async function resetTestState(page: Page) {
  await page.goto('/')
  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.reset())
}

async function signInAs(page: Page, user: TestUser = 'enrolled') {
  await resetTestState(page)
  await page.evaluate((nextUser) => window.__ARTIFACT_ACADEMY_TEST__.signInAs(nextUser), user)
}

function collectRuntimeErrors(page: Page) {
  const runtimeErrors: string[] = []
  page.on('console', (message) => { if (message.type() === 'error') runtimeErrors.push(message.text()) })
  page.on('pageerror', (error) => runtimeErrors.push(error.message))
  return runtimeErrors
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
}

async function addRecommendedCards(page: Page, keyboard = false) {
  for (const card of recommendedCards) {
    const button = page.getByRole('button', { name: `Add ${card} to context` })
    if (keyboard) { await button.focus(); await expect(button).toBeFocused(); await page.keyboard.press('Enter') } else await button.click()
  }
}

function heroWaitlistForm(page: Page) { return page.getByRole('form', { name: 'Join the founding cohort' }).first() }

test('the production landing page is available at the public root', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await resetTestState(page)
  await expect(page).toHaveTitle('Artifact Academy · AI Creator Bootcamp')
  await expect(page.getByRole('heading', { level: 1, name: /Build with AI\. Leave with proof\./ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Work that exists beyond the lesson' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Eight sessions. One throughline.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  await expect(page.getByRole('link', { name: 'Create account' })).toHaveAttribute('href', '/register')
  await expectNoHorizontalOverflow(page)
  expect(runtimeErrors).toEqual([])
})

test('the hero artwork is responsive and the product preview is interactive', async ({ page }) => {
  await resetTestState(page)
  const heroImage = page.locator('.marketing-hero-media')
  await expect(heroImage).toHaveAttribute('width', '1672')
  await expect(heroImage).toHaveAttribute('srcset', /artifact-constellation-960\.webp/)
  await page.getByRole('button', { name: 'Add System instruction to context' }).click()
  await expect(page.locator('#interactive-learning').getByText('2 / 8')).toBeVisible()
})

test('the marketing entrance treatment respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await resetTestState(page)
  const duration = await page.locator('.marketing-hero-copy').evaluate((element) => Number.parseFloat(getComputedStyle(element).animationDuration) || 0)
  expect(duration).toBeLessThan(0.001)
})

test('privacy and terms routes describe the account and learning service', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { name: 'Privacy notice' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Information we handle' })).toBeVisible()
  await expect(page.getByText(/course enrollments, lesson and lab progress/i)).toBeVisible()
  await page.goto('/terms')
  await expect(page.getByRole('heading', { name: 'Terms of use' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Accounts and enrollment' })).toBeVisible()
  await expect(page.getByText(/registration and course enrollment are separate/i)).toBeVisible()
})

test('waitlist validation, success, duplicate handling, and retry remain intact', async ({ page }) => {
  await resetTestState(page)
  let form = heroWaitlistForm(page)
  await form.getByLabel('Email address').fill('not-an-email')
  await form.getByRole('button', { name: 'Join the founding cohort' }).click()
  await expect(form.getByText('Please enter a valid email address.')).toBeVisible()
  expect(await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.waitlistSnapshot())).toEqual([])

  await form.getByLabel('Email address').fill('Creator@Example.com')
  await form.getByRole('button', { name: 'Join the founding cohort' }).click()
  await expect(form.getByText('You’re on the list.')).toBeVisible()
  await page.reload()
  form = heroWaitlistForm(page)
  await form.getByLabel('Email address').fill('creator@example.com')
  await form.getByRole('button', { name: 'Join the founding cohort' }).click()
  expect(await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.waitlistSnapshot())).toHaveLength(1)

  await page.reload()
  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.setWaitlistResult('server-error'))
  form = heroWaitlistForm(page)
  await form.getByLabel('Email address').fill('retry@example.com')
  await form.getByRole('button', { name: 'Join the founding cohort' }).click()
  await expect(form.getByText('Something went wrong on our end. Please try again.')).toBeVisible()
})

test('waitlist submission works from the keyboard and captures allowed UTM values', async ({ page }) => {
  await page.goto('/?utm_source=launch-newsletter&utm_medium=email&utm_campaign=founding-cohort')
  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.reset())
  const form = heroWaitlistForm(page)
  await form.getByLabel('Email address').fill('keyboard@example.com')
  await form.getByLabel('Email address').press('Enter')
  await expect(form.getByText('You’re on the list.')).toBeVisible()
  const [signup] = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.waitlistSnapshot())
  expect(signup).toMatchObject({ utmSource: 'launch-newsletter', utmMedium: 'email', utmCampaign: 'founding-cohort' })
})

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 960 },
] as const) {
  test(`the landing page has no errors or overflow at ${viewport.name} width`, async ({ page }) => {
    const runtimeErrors = collectRuntimeErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await resetTestState(page)
    await expect(page.getByRole('heading', { level: 1, name: /Build with AI/ })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    expect(runtimeErrors).toEqual([])
  })
}

test('password registration validates strength, matching confirmation, and acceptance', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/register')
  await page.getByLabel('Full name').fill('Taylor Rivers')
  await page.getByLabel('Email address').fill('taylor@example.com')
  await page.getByLabel('Password', { exact: true }).fill('short')
  await page.getByLabel('Confirm password').fill('short')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Use at least 10 characters.', { exact: true })).toBeVisible()

  await page.getByLabel('Password', { exact: true }).fill('CreatorPass123')
  await page.getByLabel('Confirm password').fill('DifferentPass123')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Passwords do not match.')).toBeVisible()
})

test('password registration preserves email confirmation and creates only a student account', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await resetTestState(page)
  await page.goto('/register')
  await page.getByLabel('Full name').fill('Taylor Rivers')
  await page.getByLabel('Email address').fill('taylor@example.com')
  await page.getByLabel('Password', { exact: true }).fill('CreatorPass123')
  await page.getByLabel('Confirm password').fill('CreatorPass123')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(/If this address can be registered, a confirmation email has been sent/i)).toBeVisible()
  await expect(page).toHaveURL(/\/register$/)
  await page.getByLabel('Verification code').fill('000000')
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page.getByText(/confirmation code is invalid or expired/i)).toBeVisible()
  await page.getByLabel('Verification code').fill(verificationCode)
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page).toHaveURL(/\/app$/)
  await expect(page.getByRole('heading', { name: 'Welcome back, Taylor.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Your account is ready' })).toBeVisible()
  const snapshot = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('registered'))
  expect(snapshot.enrollments).toEqual([])
  expect(snapshot.profile).toMatchObject({ role: 'student', accountStatus: 'active' })
  expect(snapshot.profile.onboardingCompletedAt).not.toBeNull()
  expect(runtimeErrors).toEqual([])
})

test('registration requires Terms and Privacy acceptance', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/register')
  await page.getByLabel('Full name').fill('Taylor Rivers')
  await page.getByLabel('Email address').fill('taylor@example.com')
  await page.getByLabel('Password', { exact: true }).fill('CreatorPass123')
  await page.getByLabel('Confirm password').fill('CreatorPass123')
  await expect(page.getByRole('button', { name: 'Create account' })).toBeDisabled()
})

test('confirmed registration retries profile setup without repeating sign-up', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/register')
  await page.getByLabel('Full name').fill('Taylor Rivers')
  await page.getByLabel('Email address').fill('retry-profile@example.com')
  await page.getByLabel('Password', { exact: true }).fill('CreatorPass123')
  await page.getByLabel('Confirm password').fill('CreatorPass123')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.setOnboardingResult('server-error'))
  await page.getByLabel('Verification code').fill(verificationCode)
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page.getByText(/profile setup could not finish/i)).toBeVisible()
  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.setOnboardingResult('success'))
  await page.getByRole('button', { name: 'Finish account setup' }).click()
  await expect(page).toHaveURL(/\/app$/)
})

test('password login succeeds and preserves the requested protected route', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await resetTestState(page)
  await page.goto(itemPath(firstLessonId))
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('Email address').fill('jordan@example.com')
  await page.getByLabel('Password').fill('Learning1234')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`${itemPath(firstLessonId)}$`))
  await expect(page.getByRole('heading', { name: 'How context shapes an output' })).toBeVisible()
  expect(runtimeErrors).toEqual([])
})

test('invalid password login uses non-enumerating messaging', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/login')
  await page.getByLabel('Email address').fill('unknown@example.com')
  await page.getByLabel('Password').fill('WrongPassword123')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByText(/Email or password is incorrect/i)).toBeVisible()
  await expect(page.getByText(/No account exists/i)).toHaveCount(0)
})

test('email-code fallback remains available to existing passwordless users', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/login')
  await page.getByLabel('Email address').fill('multi@example.com')
  await page.getByRole('button', { name: 'Email me a sign-in code' }).click()
  await page.getByLabel('Verification code').fill('000000')
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page.getByText('That code is invalid or expired. Check the six digits and try again.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Verify code' })).toBeEnabled()
  await page.getByLabel('Verification code').fill(verificationCode)
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page).toHaveURL(/\/app$/)
})

test('the Google sign-in action is hidden while its public build flag is disabled', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toHaveCount(0)
})

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 960 },
] as const) {
  test(`authentication and recovery pages are overflow-free at ${viewport.name} width`, async ({ page }) => {
    const runtimeErrors = collectRuntimeErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await resetTestState(page)
    for (const route of ['/login', '/register', '/forgot-password']) {
      await page.goto(route)
      await expectNoHorizontalOverflow(page)
    }
    await expect(page.getByRole('heading', { name: 'Reset your password.' })).toBeVisible()
    expect(runtimeErrors).toEqual([])
  })
}

test('an active account with zero enrollments gets a polished student home', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await signInAs(page, 'unenrolled')
  await page.goto('/app')
  await expect(page.getByRole('heading', { name: 'Welcome back, Pending.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Your account is ready' })).toBeVisible()
  await expect(page.getByText(/no courses have been assigned/i)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Available courses' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
  expect(runtimeErrors).toEqual([])
})

test('the student home supports several enrollments and a dominant continuation', async ({ page }) => {
  await signInAs(page, 'multi-course')
  await page.goto('/app')
  await expect(page.getByText('CONTINUE LEARNING', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'AI Creator Bootcamp' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Artifact Workflows Lab' })).toBeVisible()
  await expect(page.getByText('Session 1 · Packing a useful context window')).toBeVisible()
  await expect(page.getByText('Session 1 · Design the handoff')).toBeVisible()
  await page.getByRole('button', { name: 'Resume lesson' }).click()
  await expect(page).toHaveURL(new RegExp(`${itemPath(labLessonId)}$`))
})

test('open enrollment is available while the bootcamp remains administrator-managed', async ({ page }) => {
  await signInAs(page, 'unenrolled')
  await page.goto('/app')
  await page.getByRole('button', { name: 'Enroll in course' }).click()
  await expect(page.getByText('You’re enrolled in Artifact Workflows Lab.')).toBeVisible()
  const snapshot = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('unenrolled'))
  expect(snapshot.enrollments).toContainEqual(expect.objectContaining({ courseId: 'artifact-workflows-lab', status: 'active' }))

  await page.goto('/app/courses/ai-creator-bootcamp')
  await expect(page.getByText(/requires administrator enrollment/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Enroll in course' })).toHaveCount(0)
})

test('the enrollment guard blocks direct bootcamp lesson access without an active enrollment', async ({ page }) => {
  await signInAs(page, 'unenrolled')
  await page.goto(itemPath(firstLessonId))
  await expect(page.getByRole('heading', { name: 'This course is not active yet.' })).toBeVisible()
  await expect(page.getByText(/do not currently have learning access/i)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'How context shapes an output' })).toHaveCount(0)
})

test('an archived course shows no learning action while preserving historical learning state', async ({ page }) => {
  await signInAs(page, 'admin')
  await page.evaluate((id) => {
    window.__ARTIFACT_ACADEMY_TEST__.setEnrollment('admin', id, 'active')
    window.__ARTIFACT_ACADEMY_TEST__.seedProgress('admin', { completedItemIds: ['how-context-shapes-an-output'] }, id)
    window.__ARTIFACT_ACADEMY_TEST__.setCourseStatus(id, 'archived')
  }, courseId)
  await page.goto(`/app/courses/${courseId}`)
  await expect(page.getByText(/This course is archived/i).first()).toBeVisible()
  await expect(page.getByRole('button', { name: /Start course|Continue learning/ })).toHaveCount(0)
  expect((await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('admin', id), courseId)).progress.completedItemIds).toContain(firstLessonId)
  await page.goto(itemPath(firstLessonId))
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'How context shapes an output' })).toHaveCount(0)
})

test('published active enrollment starts at the first current typed lesson without a 404', async ({ page }) => {
  await signInAs(page)
  await page.goto('/app/courses/ai-creator-bootcamp')
  await expect(page.getByRole('heading', { level: 1, name: 'AI Creator Bootcamp' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Curriculum' })).toBeVisible()
  await expect(page.getByText('Session 1 · Foundations of AI creation')).toBeVisible()
  await page.getByRole('button', { name: 'Start course' }).click()
  await expect(page).toHaveURL(new RegExp(`${itemPath(firstLessonId)}$`))
  await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'How context shapes an output' })).toBeVisible()
})

test('published progress continues at the correct incomplete item', async ({ page }) => {
  await signInAs(page)
  await page.evaluate((first) => window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [first] }), firstLessonId)
  await page.goto('/app/courses/ai-creator-bootcamp')
  await page.getByRole('button', { name: 'Continue learning' }).click()
  await expect(page).toHaveURL(new RegExp(`${itemPath(labLessonId)}$`))
  await expect(page.getByRole('heading', { name: 'Packing a useful context window' })).toBeVisible()
})

test('course curriculum actions resolve valid item IDs', async ({ page }) => {
  await signInAs(page)
  await page.goto('/app/courses/ai-creator-bootcamp')
  await page.getByRole('button', { name: /How context shapes an output/ }).click()
  await expect(page).toHaveURL(new RegExp(`${itemPath(firstLessonId)}$`))
  await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0)
})

test('draft registered courses stay invisible and inaccessible to ordinary students', async ({ page }) => {
  await signInAs(page, 'enrolled')
  await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.setEnrollment('enrolled', id, 'active'), aiAdStudioId)
  await page.goto('/app')
  await expect(page.getByRole('heading', { name: 'AI Ad Studio: Invent a Product, Build Its World, Launch It' })).toHaveCount(0)

  await page.goto(`/app/courses/${aiAdStudioId}`)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()

  await page.goto(`/learn/${aiAdStudioId}/${aiAdStudioFirstItemId}`)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await expect(page.getByText('Product Idea Sprint')).toHaveCount(0)
})

test('AI Creator Bootcamp 2.0 denies ordinary students even with accidental historical state', async ({ page }) => {
  await signInAs(page, 'enrolled')
  await page.evaluate(({ id, firstItem, finalAssignment }) => {
    window.__ARTIFACT_ACADEMY_TEST__.setEnrollment('enrolled', id, 'active')
    window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [firstItem], completedLabIds: ['v2-s03-context-packing-lab'] }, id)
    window.__ARTIFACT_ACADEMY_TEST__.seedSubmission('enrolled', finalAssignment, {
      status: 'submitted',
      imageUrl: 'https://example.com/private-preview.png',
      videoUrl: '',
      projectUrl: 'https://example.com/private-preview',
      sourceUrl: 'https://github.com/example/private-preview',
      note: 'Historical state must not expose a draft.',
    }, id)
  }, { id: bootcampV2Id, firstItem: bootcampV2FirstItemId, finalAssignment: bootcampV2FinalAssignmentId })
  const before = await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled', id), bootcampV2Id)

  await page.goto('/app')
  await expect(page.getByText('Learn prompting, context management, Claude Artifacts', { exact: false })).toHaveCount(0)
  await page.goto(`/app/courses/${bootcampV2Id}`)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.goto(`/learn/${bootcampV2Id}/${bootcampV2FirstItemId}`)
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Turn Choices Into a Project' })).toHaveCount(0)

  const after = await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled', id), bootcampV2Id)
  expect(after.enrollments).toEqual(before.enrollments)
  expect(after.progress).toEqual(before.progress)
  expect(after.submissions).toEqual(before.submissions)
})

test('draft administrator enrollment offers only the read-only preview route', async ({ page }) => {
  await signInAs(page, 'admin')
  await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.setEnrollment('admin', id, 'active'), aiAdStudioId)
  await page.goto('/app')
  await expect(page.getByRole('button', { name: 'Start course' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Preview draft course' }).click()
  await expect(page).toHaveURL(new RegExp(`/admin/courses/${aiAdStudioId}/preview$`))
  await page.goto(`/app/courses/${aiAdStudioId}`)
  await expect(page.getByRole('button', { name: 'Start course' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Continue learning' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Preview draft course' }).click()
  await expect(page).toHaveURL(new RegExp(`/admin/courses/${aiAdStudioId}/preview$`))
  await expect(page.getByText(/Administrator preview mode is read-only/i)).toBeVisible()
})

test('bounded registry navigation audit reaches no application Not Found page', async ({ page }) => {
  await signInAs(page, 'admin')
  const statusByCourse = new Map(createInitialTestStore().courses.map((course) => [course.id, course.status]))

  for (const entry of Object.values(productionCourseRegistry)) {
    await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.setEnrollment('admin', id, 'active'), entry.id)
    await page.goto(entry.route.appPath)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0)

    if (statusByCourse.get(entry.id) === 'draft') {
      await page.getByRole('button', { name: 'Preview draft course' }).click()
      await expect(page).toHaveURL(new RegExp(`/admin/courses/${entry.id}/preview$`))
    } else {
      await page.getByRole('button', { name: 'Start course' }).click()
      await expect(page).toHaveURL(new RegExp(`^http://127\\.0\\.0\\.1:4173${entry.route.learningPath}/`))
    }
    await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0)
  }
})

test('profile updates persist and expose controlled role and account status', async ({ page }) => {
  await signInAs(page)
  await page.goto('/app/profile')
  await page.getByLabel('Full name').fill('Jordan Rivera')
  await page.getByRole('button', { name: 'Save profile' }).click()
  await expect(page.getByText('Your profile has been updated.')).toBeVisible()
  await expect(page.getByText('student', { exact: true })).toBeVisible()
  expect((await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled'))).profile.fullName).toBe('Jordan Rivera')
})

test('an existing email-code-only user can set a password without changing learning data', async ({ page }) => {
  await resetTestState(page)
  const before = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('multi-course'))
  await page.goto('/login')
  await page.getByLabel('Email address').fill('multi@example.com')
  await page.getByRole('button', { name: 'Email me a sign-in code' }).click()
  await page.getByLabel('Verification code').fill(verificationCode)
  await page.getByRole('button', { name: 'Verify code' }).click()
  await page.goto('/app/profile')
  await expect(page.getByText(/previously used only emailed sign-in codes/i)).toBeVisible()
  await page.getByLabel('New password', { exact: true }).fill('NewCreator123')
  await page.getByLabel('Confirm new password').fill('NewCreator123')
  await page.getByRole('button', { name: 'Update password' }).click()
  await expect(page.getByText('Your password has been updated.')).toBeVisible()

  const after = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('multi-course'))
  expect(after.profile.role).toBe(before.profile.role)
  expect(after.enrollments).toEqual(before.enrollments)
  expect(after.progress).toEqual(before.progress)
  expect((await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.authSnapshot('multi-course'))).hasPassword).toBe(true)

  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.signOut())
  await page.goto('/login')
  await page.getByLabel('Email address').fill('multi@example.com')
  await page.getByLabel('Password').fill('NewCreator123')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL(/\/app\/profile$/)
})

test('password-reset requests are neutral and completion preserves the account', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/forgot-password')
  await page.getByLabel('Email address').fill('jordan@example.com')
  await page.getByRole('button', { name: 'Send reset instructions' }).click()
  await expect(page.getByText(/If an eligible account exists/i)).toBeVisible()
  expect((await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.authSnapshot('enrolled'))).passwordResetEmail).toBe('jordan@example.com')

  const before = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled'))
  await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.beginPasswordRecovery('enrolled'))
  await page.goto('/reset-password?recovery=1')
  await page.getByLabel('New password', { exact: true }).fill('Recovered1234')
  await page.getByLabel('Confirm new password').fill('Recovered1234')
  await page.getByRole('button', { name: 'Update password' }).click()
  await expect(page).toHaveURL(/\/login\?passwordReset=success$/)
  await expect(page.getByText(/password has been updated/i)).toBeVisible()
  await page.getByLabel('Email address').fill('jordan@example.com')
  await page.getByLabel('Password').fill('Recovered1234')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL(/\/app$/)

  const after = await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled'))
  expect(after.profile.role).toBe(before.profile.role)
  expect(after.enrollments).toEqual(before.enrollments)
  expect(after.progress).toEqual(before.progress)
})

test('password login retains administrator role and learning records', async ({ page }) => {
  await resetTestState(page)
  await page.evaluate((id) => {
    window.__ARTIFACT_ACADEMY_TEST__.setEnrollment('admin', id, 'active')
    window.__ARTIFACT_ACADEMY_TEST__.seedProgress('admin', { completedItemIds: ['how-context-shapes-an-output'] }, id)
  }, courseId)
  const before = await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('admin', id), courseId)
  await page.goto('/login')
  await page.getByLabel('Email address').fill('owner@example.com')
  await page.getByLabel('Password').fill('Administrator1234')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.goto('/app/profile')
  await expect(page.getByText('admin', { exact: true })).toBeVisible()
  const after = await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('admin', id), courseId)
  expect(after.enrollments).toEqual(before.enrollments)
  expect(after.progress).toEqual(before.progress)
})

test('suspended accounts cannot reach student or learning content', async ({ page }) => {
  await signInAs(page, 'suspended')
  await page.goto('/app')
  await expect(page.getByRole('heading', { name: 'Learning access is paused.' })).toBeVisible()
  await expect(page.getByText('Account suspended', { exact: true })).toBeVisible()
  await page.goto(itemPath(firstLessonId))
  await expect(page.getByRole('heading', { name: 'Learning access is paused.' })).toBeVisible()
})

test('password authentication does not bypass suspended-user handling', async ({ page }) => {
  await resetTestState(page)
  await page.goto('/login')
  await page.getByLabel('Email address').fill('suspended@example.com')
  await page.getByLabel('Password').fill('Suspended1234')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Learning access is paused.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Welcome back, Suspended.' })).toHaveCount(0)
})

test('legacy lesson URLs redirect to the canonical course-scoped route', async ({ page }) => {
  await signInAs(page)
  await page.goto(`/learn/${firstLessonId}`)
  await expect(page).toHaveURL(new RegExp(`${itemPath(firstLessonId)}$`))
  await expect(page.getByRole('heading', { name: 'How context shapes an output' })).toBeVisible()
})

test('an enrolled new student starts at the first typed course item', async ({ page }) => {
  await signInAs(page)
  await page.goto(coursePath)
  await expect(page).toHaveURL(new RegExp(`${itemPath(firstLessonId)}$`))
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeEnabled()
  await expect(page.getByText('Session 1 of 8', { exact: true })).toBeVisible()
})

test('stored progress selects the next item and restores lab completion', async ({ page }) => {
  await signInAs(page)
  await page.evaluate(({ first, lab }) => window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [first], completedLabIds: [lab] }), { first: firstLessonId, lab: labBlockId })
  await page.goto(coursePath)
  await expect(page).toHaveURL(new RegExp(`${itemPath(labLessonId)}$`))
  await expect(page.getByText('LAB COMPLETE · LESSON CAN BE COMPLETED')).toBeVisible()
})

test('keyboard lab completion persists after refresh', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await page.setViewportSize({ width: 768, height: 1024 })
  await signInAs(page)
  await page.evaluate((first) => window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [first] }), firstLessonId)
  await page.goto(itemPath(labLessonId))
  await addRecommendedCards(page, true)
  await page.getByRole('button', { name: 'Check answer' }).press('Enter')
  await expect(page.getByText('LAB COMPLETE · LESSON CAN BE COMPLETED')).toBeVisible()
  await page.reload()
  await expect(page.getByText('LAB COMPLETE · LESSON CAN BE COMPLETED')).toBeVisible()
  expect((await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled'))).progress.completedLabIds).toContain(labBlockId)
  expect(runtimeErrors).toEqual([])
})

test('lesson completion persists and unlocks the next lesson', async ({ page }) => {
  await signInAs(page)
  await page.goto(itemPath(firstLessonId))
  await page.getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.getByRole('button', { name: 'Completed' })).toBeDisabled()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Completed' })).toBeDisabled()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`${itemPath(labLessonId)}$`))
})

test('artifact submission creation and revision persist', async ({ page }) => {
  await signInAs(page)
  await page.evaluate(({ first, labLesson }) => window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [first, labLesson] }), { first: firstLessonId, labLesson: labLessonId })
  await page.goto(itemPath(assignmentId))
  await page.getByLabel('Live artifact URL').fill('https://example.com/workflow')
  await page.getByLabel('Source URL').fill('https://github.com/example/workflow')
  await page.getByLabel('Note for your instructor').fill('Please review the context handoff.')
  await page.getByRole('button', { name: 'Submit artifact' }).click()
  await expect(page.getByRole('heading', { name: 'Submitted for review' })).toBeVisible()
  expect((await page.evaluate(() => window.__ARTIFACT_ACADEMY_TEST__.snapshot('enrolled'))).submissions['foundations-artifact']).toEqual(expect.objectContaining({
    imageUrl: '',
    videoUrl: '',
    projectUrl: 'https://example.com/workflow',
    sourceUrl: 'https://github.com/example/workflow',
  }))
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Submitted for review' })).toBeVisible()

  await page.evaluate((assignment) => window.__ARTIFACT_ACADEMY_TEST__.seedSubmission('enrolled', assignment, { status: 'needs-revision', imageUrl: '', videoUrl: '', projectUrl: 'https://example.com/original', sourceUrl: 'https://github.com/example/original', note: 'Original', feedback: 'Make the handoff explicit.' }), assignmentId)
  await page.reload()
  await expect(page.getByText('Make the handoff explicit.')).toBeVisible()
  await page.getByLabel('Live artifact URL').fill('https://example.com/revised')
  await page.getByRole('button', { name: 'Resubmit artifact' }).click()
  await expect(page.getByRole('heading', { name: 'Submitted for review' })).toBeVisible()
})

test('a visual course can submit flexible externally hosted deliverables', async ({ page }) => {
  await signInAs(page, 'multi-course')
  await page.evaluate((nextCourseId) => window.__ARTIFACT_ACADEMY_TEST__.seedProgress(
    'multi-course',
    { completedItemIds: ['workflow-intake', 'workflow-handoff'] },
    nextCourseId,
  ), workflowCourseId)
  await page.goto(`/learn/${workflowCourseId}/workflow-artifact`)
  await page.getByLabel('Image URL').fill('https://example.com/product-world.png')
  await page.getByLabel('Video URL').fill('https://example.com/product-launch.mp4')
  await page.getByLabel('Note for your instructor').fill('Please review the visual continuity.')
  await page.getByRole('button', { name: 'Submit artifact' }).click()
  await expect(page.getByRole('heading', { name: 'Submitted for review' })).toBeVisible()

  const submission = (await page.evaluate((nextCourseId) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('multi-course', nextCourseId), workflowCourseId)).submissions['workflow-artifact']
  expect(submission).toEqual(expect.objectContaining({
    imageUrl: 'https://example.com/product-world.png',
    videoUrl: 'https://example.com/product-launch.mp4',
    projectUrl: '',
    sourceUrl: '',
    note: 'Please review the visual continuity.',
  }))
})

test('approved submissions gate artifact completion and show private feedback', async ({ page }) => {
  await signInAs(page)
  await page.evaluate(({ first, labLesson, assignment }) => {
    window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [first, labLesson] })
    window.__ARTIFACT_ACADEMY_TEST__.seedSubmission('enrolled', assignment, { status: 'approved', imageUrl: '', videoUrl: '', projectUrl: 'https://example.com/approved', sourceUrl: 'https://github.com/example/approved', note: 'Ready.', feedback: 'Approved. The handoff is clear.' })
  }, { first: firstLessonId, labLesson: labLessonId, assignment: assignmentId })
  await page.goto(itemPath(assignmentId))
  await expect(page.getByRole('heading', { name: 'Artifact approved' })).toBeVisible()
  await expect(page.getByText('Approved. The handoff is clear.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mark complete' })).toBeEnabled()
})

test('switching students never exposes another student progress or submission', async ({ page }) => {
  await signInAs(page)
  await page.evaluate(({ first, labLesson, assignment }) => {
    window.__ARTIFACT_ACADEMY_TEST__.seedProgress('enrolled', { completedItemIds: [first, labLesson] })
    window.__ARTIFACT_ACADEMY_TEST__.seedSubmission('enrolled', assignment, { status: 'approved', imageUrl: '', videoUrl: '', projectUrl: 'https://example.com/private', sourceUrl: 'https://github.com/example/private', note: 'Student A only.', feedback: 'Private feedback.' })
    window.__ARTIFACT_ACADEMY_TEST__.signInAs('student-b')
  }, { first: firstLessonId, labLesson: labLessonId, assignment: assignmentId })
  await page.goto(coursePath)
  await expect(page).toHaveURL(new RegExp(`${itemPath(firstLessonId)}$`))
  await page.goto(itemPath(assignmentId))
  await expect(page.getByText('Locked lesson', { exact: true })).toBeVisible()
  await expect(page.getByText('Private feedback.')).toHaveCount(0)
})

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 960 },
] as const) {
  test(`student home and learning workspace are responsive at ${viewport.name} width`, async ({ page }) => {
    const runtimeErrors = collectRuntimeErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await signInAs(page, 'multi-course')
    await page.goto('/app')
    await expect(page.getByRole('heading', { name: 'Enrolled courses' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    await page.goto('/app/courses/ai-creator-bootcamp')
    await expect(page.getByRole('heading', { level: 1, name: 'AI Creator Bootcamp' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    await page.goto(itemPath(labLessonId))
    await expect(page.getByRole('heading', { name: 'Context Window Packing Lab' })).toBeVisible()
    if (viewport.width < 1024) {
      const open = page.getByRole('button', { name: 'Open lesson outline' })
      await expect(open).toBeVisible()
      await open.click()
      await expect(page.getByRole('dialog', { name: 'Lesson outline' })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog', { name: 'Lesson outline' })).toHaveCount(0)
    } else await expect(page.getByRole('navigation', { name: 'Course navigator' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    expect(runtimeErrors).toEqual([])
  })
}

test('unmatched product routes and the production component gallery stay unavailable', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  for (const route of ['/dashboard', '/courses', '/artifacts', '/portfolio', '/certificate', '/community', '/components']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  }
  expect(runtimeErrors).toEqual([])
})

test('administrator routes reject students and suspended administrators', async ({ page }) => {
  await signInAs(page, 'enrolled')
  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: 'You don’t have access to this area.' })).toBeVisible()

  await signInAs(page, 'suspended-admin')
  await page.goto('/admin/users')
  await expect(page.getByRole('heading', { name: 'Learning access is paused.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Users' })).toHaveCount(0)
})

test('an administrator can resolve and preview a draft registered course without creating learning state', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await signInAs(page, 'admin')
  await page.goto('/admin/courses')
  const courseHeading = page.getByRole('heading', { name: 'AI Ad Studio: Invent a Product, Build Its World, Launch It' })
  const courseCard = courseHeading.locator('..').locator('..').locator('..')
  await expect(courseHeading).toBeVisible()
  await courseCard.getByRole('link', { name: 'Preview' }).click()

  await expect(page).toHaveURL(new RegExp(`/admin/courses/${aiAdStudioId}/preview$`))
  await expect(page.getByRole('heading', { level: 1, name: 'AI Ad Studio: Invent a Product, Build Its World, Launch It' })).toBeVisible()
  await expect(page.getByText(/Administrator preview mode is read-only/i)).toBeVisible()
  await expect(page.getByText('ai-ad-studio · ai-ad-studio@0.2.0')).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Product Idea Sprint' })).toBeVisible()
  for (let sessionNumber = 1; sessionNumber <= 8; sessionNumber += 1) {
    await expect(page.getByText(`Session ${sessionNumber}`, { exact: true })).toBeVisible()
  }
  const productIdeaPrompt = page.locator('pre').filter({ hasText: 'Generate 10 fictional product ideas.' })
  await expect(productIdeaPrompt).toContainText('[INTERESTS]')
  await productIdeaPrompt.locator('..').getByRole('button', { name: 'Copy prompt' }).click()
  await expect(productIdeaPrompt.locator('..').getByRole('button', { name: 'Copy prompt' })).toContainText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Generate 10 fictional product ideas.')

  await page.getByRole('link', { name: 'Product Passport', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`/admin/courses/${aiAdStudioId}/preview/ai-ad-studio-session-01-artifact$`))
  await expect(page.getByRole('heading', { name: 'Configured submission inputs' })).toBeVisible()
  await expect(page.getByLabel('Image URL')).toBeDisabled()
  await expect(page.getByLabel('Live artifact URL')).toBeDisabled()
  await expect(page.getByLabel('Note for your instructor')).toBeDisabled()
  await expect(page.getByRole('button', { name: /complete|submit/i })).toHaveCount(0)
  await expectNoHorizontalOverflow(page)

  const snapshot = await page.evaluate((nextCourseId) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('admin', nextCourseId), aiAdStudioId)
  expect(snapshot.progress.completedItemIds).toEqual([])
  expect(snapshot.progress.completedLabIds).toEqual([])
  expect(snapshot.submissions).toEqual({})
})

test('an administrator can preview the complete AI Creator Bootcamp 2.0 without writing learning state', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await signInAs(page, 'admin')
  const before = await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('admin', id), bootcampV2Id)

  await page.goto(`/admin/courses/${bootcampV2Id}/preview/${bootcampV2FirstItemId}`)
  await expect(page.getByRole('heading', { level: 1, name: 'AI Creator Bootcamp' })).toBeVisible()
  await expect(page.getByText(/Administrator preview mode is read-only/i)).toBeVisible()
  await expect(page.getByText('ai-creator-bootcamp-v2 · ai-creator-bootcamp-v2@2.0.0')).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Turn Choices Into a Project' })).toBeVisible()
  for (let sessionNumber = 1; sessionNumber <= 8; sessionNumber += 1) {
    await expect(page.getByText(`Session ${sessionNumber}`, { exact: true })).toBeVisible()
  }

  const interviewerPrompt = page.locator('pre').filter({ hasText: 'Help a beginner define a small interactive Three.js experience.' })
  await expect(interviewerPrompt).toContainText('one scene and one main interaction')
  await interviewerPrompt.locator('..').getByRole('button', { name: 'Copy prompt' }).click()
  await expect(interviewerPrompt.locator('..').getByRole('button', { name: 'Copy prompt' })).toContainText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Help a beginner define a small interactive Three.js experience.')

  await page.goto(`/admin/courses/${bootcampV2Id}/preview/${bootcampV2ContextItemId}`)
  await expect(page.getByRole('heading', { name: 'Context Window Packing Lab' })).toBeVisible()
  await addRecommendedCards(page, true)
  await page.getByLabel('Context Window Packing Lab').getByRole('button', { name: 'Check answer' }).press('Enter')

  await page.goto(`/admin/courses/${bootcampV2Id}/preview/${bootcampV2FinalAssignmentId}`)
  await expect(page.getByRole('heading', { name: 'Configured submission inputs' })).toBeVisible()
  await expect(page.getByLabel('Live artifact URL')).toBeDisabled()
  await expect(page.getByLabel('Source URL')).toBeDisabled()
  await expect(page.getByLabel('Image URL')).toBeDisabled()
  await expect(page.getByLabel('Note for your instructor')).toBeDisabled()
  await expect(page.getByRole('button', { name: /complete|submit/i })).toHaveCount(0)
  await expectNoHorizontalOverflow(page)

  const after = await page.evaluate((id) => window.__ARTIFACT_ACADEMY_TEST__.snapshot('admin', id), bootcampV2Id)
  expect(after.progress).toEqual(before.progress)
  expect(after.submissions).toEqual(before.submissions)
})

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 960 },
] as const) {
  test(`AI Creator Bootcamp 2.0 administrator preview is overflow-free at ${viewport.name} width`, async ({ page }) => {
    const runtimeErrors = collectRuntimeErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await signInAs(page, 'admin')
    await page.goto(`/admin/courses/${bootcampV2Id}/preview/${bootcampV2FirstItemId}`)
    await expect(page.getByRole('heading', { level: 2, name: 'Turn Choices Into a Project' })).toBeVisible()
    await expect(page.getByText('Help a beginner define a small interactive Three.js experience.', { exact: false })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    expect(runtimeErrors).toEqual([])
  })
}

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 960 },
] as const) {
  test(`AI Ad Studio administrator preview is overflow-free at ${viewport.name} width`, async ({ page }) => {
    const runtimeErrors = collectRuntimeErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await signInAs(page, 'admin')
    await page.goto(`/admin/courses/${aiAdStudioId}/preview/${aiAdStudioFirstItemId}`)
    await expect(page.getByRole('heading', { level: 2, name: 'Product Idea Sprint' })).toBeVisible()
    await expect(page.getByText('[INTERESTS]', { exact: false })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    expect(runtimeErrors).toEqual([])
  })
}

test('an active instructor can review submissions without gaining administrator access', async ({ page }) => {
  await signInAs(page, 'instructor')
  await page.evaluate((assignment) => window.__ARTIFACT_ACADEMY_TEST__.seedSubmission('enrolled', assignment, {
    status: 'submitted',
    imageUrl: '',
    videoUrl: '',
    projectUrl: 'https://example.com/artifact',
    sourceUrl: 'https://github.com/example/artifact',
    note: 'Ready for instructor review.',
  }), assignmentId)
  await page.goto('/admin/submissions')

  await expect(page.getByRole('heading', { name: 'Submissions' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Submission review' }).getByRole('link', { name: 'Submissions' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Users' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Review' }).click()
  const dialog = page.getByRole('dialog', { name: "Review Jordan Diaz's submission" })
  await dialog.getByLabel('Decision').selectOption('approved')
  await dialog.getByLabel('Feedback').fill('Approved by the course instructor.')
  await dialog.getByRole('button', { name: 'Save review' }).click()
  await expect(page.getByText("Jordan Diaz's submission was marked approved.")).toBeVisible()

  await page.goto('/admin/users')
  await expect(page.getByRole('heading', { name: 'You don’t have access to this area.' })).toBeVisible()
})

test('an active administrator can search users by name or email', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await signInAs(page, 'admin')
  await page.goto('/admin/users')
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible()

  await page.getByLabel('Search users by name or email').fill('casey@example.com')
  await page.getByRole('button', { name: 'Search' }).click()
  await expect(page.getByRole('table').getByText('Casey Morgan')).toBeVisible()
  await expect(page.getByText('Jordan Diaz')).toHaveCount(0)
  expect(runtimeErrors).toEqual([])
})

test('administrator account suspension and reactivation require confirmation', async ({ page }) => {
  await signInAs(page, 'admin')
  await page.goto('/admin/users')
  await page.getByLabel('Search users by name or email').fill('jordan@example.com')
  await page.getByRole('button', { name: 'Search' }).click()

  const userRow = page.getByRole('row').filter({ hasText: 'Jordan Diaz' })
  await userRow.getByRole('button', { name: 'Suspend' }).click()
  await expect(page.getByRole('alertdialog', { name: 'Confirm account status' })).toBeVisible()
  await page.getByRole('button', { name: 'Suspend account' }).click()
  await expect(page.getByText('Jordan Diaz is now suspended.')).toBeVisible()
  await expect(userRow.getByRole('button', { name: 'Reactivate' })).toBeVisible()

  await userRow.getByRole('button', { name: 'Reactivate' }).click()
  await page.getByRole('button', { name: 'Confirm change' }).click()
  await expect(page.getByText('Jordan Diaz is now active.')).toBeVisible()
})

test('administrator can add, deactivate, and reactivate a course enrollment', async ({ page }) => {
  const runtimeErrors = collectRuntimeErrors(page)
  await signInAs(page, 'admin')
  await page.goto('/admin/enrollments')
  await page.getByRole('button', { name: 'Add enrollment' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add enrollment' })
  await dialog.getByLabel('Find user').fill('pending@example.com')
  await dialog.getByRole('button', { name: 'Find' }).click()
  await dialog.getByRole('combobox', { name: 'User', exact: true }).selectOption('00000000-0000-0000-0000-000000000002')
  await dialog.getByRole('combobox', { name: 'Course', exact: true }).selectOption(courseId)
  await dialog.getByRole('button', { name: 'Add enrollment' }).click()
  await expect(page.getByText('Pending Student enrolled in AI Creator Bootcamp.')).toBeVisible()

  const enrollmentRow = page.getByRole('row').filter({ hasText: 'Pending Student' })
  await enrollmentRow.getByRole('button', { name: 'Deactivate' }).click()
  await page.getByRole('button', { name: 'Deactivate', exact: true }).last().click()
  await expect(page.getByText("Pending Student's enrollment is now inactive.")).toBeVisible()
  await enrollmentRow.getByRole('button', { name: 'Reactivate' }).click()
  await page.getByRole('button', { name: 'Update enrollment' }).click()
  await expect(page.getByText("Pending Student's enrollment is now active.")).toBeVisible()
  expect(runtimeErrors).toEqual([])
})

test('administrator can search and bulk-enroll selected existing users from a course roster', async ({ page }) => {
  await signInAs(page, 'admin')
  await page.goto(`/admin/courses/${courseId}`)
  await page.getByRole('button', { name: 'Add students' }).click()

  const dialog = page.getByRole('dialog', { name: 'Add existing users' })
  await dialog.getByLabel('Search active users').fill('pending@example.com')
  await dialog.getByRole('button', { name: 'Search' }).click()
  await dialog.getByRole('checkbox', { name: /Pending Student/ }).check()
  await dialog.getByRole('button', { name: 'Enroll 1' }).click()

  await expect(page.getByText('1 student enrolled.')).toBeVisible()
  await expect(page.getByRole('table').getByText('Pending Student')).toBeVisible()
})

test('administrator can review a submitted artifact without exposing unsafe links', async ({ page }) => {
  await signInAs(page, 'admin')
  await page.evaluate((assignment) => window.__ARTIFACT_ACADEMY_TEST__.seedSubmission('enrolled', assignment, {
    status: 'submitted',
    imageUrl: '',
    videoUrl: '',
    projectUrl: 'javascript:alert(1)',
    sourceUrl: 'https://github.com/example/artifact',
    note: 'Ready for an administrator review.',
  }), assignmentId)
  await page.goto('/admin/submissions')
  const submissionRow = page.getByRole('row').filter({ hasText: 'Jordan Diaz' })
  await submissionRow.getByRole('button', { name: 'Review' }).click()
  const dialog = page.getByRole('dialog', { name: "Review Jordan Diaz's submission" })
  await expect(dialog.getByText('Project unavailable')).toBeVisible()
  await dialog.getByLabel('Decision').selectOption('approved')
  await dialog.getByLabel('Feedback').fill('Approved. Clear and reusable.')
  await dialog.getByRole('button', { name: 'Save review' }).click()
  await expect(page.getByText("Jordan Diaz's submission was marked approved.")).toBeVisible()
})

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 960 },
] as const) {
  test(`administrator console is keyboard-ready and overflow-free at ${viewport.name} width`, async ({ page }) => {
    const runtimeErrors = collectRuntimeErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await signInAs(page, 'admin')
    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: 'Academy overview' })).toBeVisible()
    await expectNoHorizontalOverflow(page)

    if (viewport.width < 1024) {
      const openNavigation = page.getByRole('button', { name: 'Open administration navigation' })
      await openNavigation.focus()
      await page.keyboard.press('Enter')
      const drawer = page.getByRole('dialog', { name: 'Administration navigation' })
      await expect(drawer).toBeVisible()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Escape')
      await expect(drawer).toHaveCount(0)
      await expect(openNavigation).toBeFocused()
    } else {
      await expect(page.getByRole('navigation', { name: 'Administration' })).toBeVisible()
    }

    await page.goto('/admin/users')
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible()
    await expectNoHorizontalOverflow(page)
    expect(runtimeErrors).toEqual([])
  })
}
