import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('workspace starts, supports both themes, and has no automated accessibility violations', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Development foundation' })).toBeVisible()
  await expect(
    page.getByText('No business features are included in this foundation.')
  ).toBeVisible()

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)

  const accessibility = await new AxeBuilder({ page }).analyze()
  expect(accessibility.violations).toEqual([])
})
