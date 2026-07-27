import { expect, test } from '@playwright/test'

test('public routes render without Supabase environment variables', async ({ page }) => {
  for (const route of ['/', '/privacy', '/terms']) {
    await page.goto(route)
    await expect(page.locator('#root')).not.toBeEmpty()
    await expect(page.getByText('Supabase is not configured')).toHaveCount(0)
  }

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: /Build with AI/ })).toBeVisible()
})

test('Keystone favicon and application metadata are published', async ({ page, request }) => {
  await page.goto('/')

  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg')
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png')
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/site.webmanifest')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#090909')

  for (const asset of [
    '/favicon.svg',
    '/favicon.ico',
    '/favicon-16x16.png',
    '/favicon-32x32.png',
    '/apple-touch-icon.png',
    '/android-chrome-192x192.png',
    '/android-chrome-512x512.png',
  ]) {
    expect((await request.get(asset)).ok(), `${asset} should be available`).toBe(true)
  }
})

test('missing waitlist configuration produces an inline retryable error', async ({ page }) => {
  await page.goto('/')
  const form = page.getByRole('form', { name: 'Join the founding cohort' }).first()

  await form.getByLabel('Email address').fill('creator@example.com')
  await form.getByRole('button', { name: 'Join the founding cohort' }).click()

  await expect(form.getByText('Something went wrong on our end. Please try again.')).toBeVisible()
  await expect(form.getByRole('button', { name: 'Join the founding cohort' })).toBeEnabled()
  await expect(page.getByRole('heading', { level: 1, name: /Build with AI/ })).toBeVisible()
})
