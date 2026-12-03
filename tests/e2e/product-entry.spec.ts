import { expect, test } from '@playwright/test';

test('product root introduces Defensor Garante and opens Mesa 1 before mode selection', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Defensor Garante', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Práctica libre por mesa', exact: true })).toBeVisible();
  await expect(page.getByText('UNIDAD DE TRANSPARENCIA', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Testado · Nómina sintética' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Entrar a Testado', exact: true })).toHaveCount(0);
  await expect(page.getByText('Decisión artificial')).toHaveCount(0);
  await expect(page.locator('select')).toHaveCount(0);

  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('heading', { name: 'Unidad de Transparencia' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Práctica', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Evaluación', exact: true })).toBeVisible();
});
