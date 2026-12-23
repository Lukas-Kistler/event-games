import { expect, test } from '@playwright/test'
import { pruefeBild } from './hilfe'

test.use({
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
})

test('iPhone: Hinweis zum Installieren kommt zuerst und bleibt weg', async ({ page }, info) => {
  await page.goto('')
  const hinweis = page.getByText('Zum Home-Bildschirm')
  await expect(hinweis).toBeVisible()
  await pruefeBild(page, info, '15-iphone-hinweis')
  await page.getByRole('button', { name: 'Ausblenden' }).tap()
  await expect(hinweis).toHaveCount(0)
  await page.reload()
  await expect(page.locator('h1')).toBeVisible()
  await expect(hinweis).toHaveCount(0)
})
