import { test, expect } from '@playwright/test';

// Prueba visual: captura y compara la UI principal
// Para crear/actualizar el snapshot: `npm run test:e2e:update`

test('home page visual baseline', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.hero-section');
  await expect(page).toHaveScreenshot('home.png', { fullPage: true });
});
