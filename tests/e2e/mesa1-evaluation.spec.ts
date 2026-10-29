import { expect, test } from '@playwright/test';

test('Evaluation stays unavailable until Mesa 1 rules are approved', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir Mesa 1' }).click();

  await expect(page.getByRole('button', { name: /Evaluación/i })).toHaveCount(0);
  await expect(page.getByText('Evaluación Actualmente no disponible')).toBeVisible();
  await expect(page.getByText('Se habilitará cuando exista contenido Mesa 1 con reglas normativas verificadas.')).toBeHidden();
  await page.locator('.mesa1-experience__evaluation summary').click();
  await expect(page.getByText('Se habilitará cuando exista contenido Mesa 1 con reglas normativas verificadas.')).toBeVisible();
  await expect(page.getByText(/decisión jurídicamente correcta|respuesta correcta/i)).toHaveCount(0);
});
