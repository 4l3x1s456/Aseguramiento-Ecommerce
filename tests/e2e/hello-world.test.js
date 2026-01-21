import { test, expect } from '@playwright/test';

// Smoke test: la página de inicio carga y muestra el héroe
test('home page loads and shows hero', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero-section');
  await expect(hero).toBeVisible();
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(/Bienvenido a AG-Store/i);
  await expect(page).toHaveTitle(/Inicio \| AG-Store Node\.js/i);
});
