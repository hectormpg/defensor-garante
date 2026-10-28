import { expect, test } from '@playwright/test';

test('Evaluation stays unavailable until Mesa 1 rules are approved', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir Mesa 1' }).click();

  await expect(page.getByRole('button', { name: 'Iniciar Evaluación' })).toBeDisabled();
  await expect(page.getByText('Evaluación se habilitará cuando exista contenido Mesa 1 con reglas normativas verificadas.')).toBeVisible();
  await expect(page.getByText(/decisión jurídicamente correcta|respuesta correcta/i)).toHaveCount(0);
});
