import { expect, test } from '@playwright/test'

interface GoogleTestHarness {
  authSnapshot: (user: 'enrolled') => { oauthDestination: string | null }
  reset: () => void
}

test('Google OAuth is initiated only by an enabled build and keeps a safe internal destination', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => (window as unknown as { __ARTIFACT_ACADEMY_TEST__: GoogleTestHarness }).__ARTIFACT_ACADEMY_TEST__.reset())
  await page.goto('/learn/ai-creator-bootcamp/how-context-shapes-an-output')
  await expect(page).toHaveURL(/\/login$/)

  const google = page.getByRole('button', { name: 'Continue with Google' })
  await expect(google).toBeVisible()
  await google.click()

  const auth = await page.evaluate(() => (window as unknown as { __ARTIFACT_ACADEMY_TEST__: GoogleTestHarness }).__ARTIFACT_ACADEMY_TEST__.authSnapshot('enrolled'))
  expect(auth.oauthDestination).toBe('/learn/ai-creator-bootcamp/how-context-shapes-an-output')
})
