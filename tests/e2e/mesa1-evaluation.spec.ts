import { expect, test } from '@playwright/test';

test('Evaluation lista sólo casos elegibles y comienza el Golden en Recepción', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();

  await page.getByRole('button', { name: /^Evaluaci/i }).click();
  await expect(page.getByRole('heading', { name: 'Selecciona un expediente' })).toBeVisible();
  const goldenCard = page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ });
  await expect(goldenCard).toBeVisible();
  await expect(goldenCard).toContainText('Caso introductorio');
  await expect(page.locator('[data-case-variant-id="SERVICIOS_CONTRATO_V1"]')).toHaveCount(0);
  await goldenCard.click();
  await page.getByRole('button', { name: /Iniciar evaluaci/i }).click();

  await expect(page.locator('.mesa1-experience__case-meta')).toHaveAttribute('data-case-variant-id', 'SERVICIOS_CONTRATO_GOLDEN_V1');
  await expect(page.getByRole('button', { name: 'Bandeja de solicitudes' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Archivo' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Salida y notificación' })).toBeDisabled();
  await expect(page.getByTestId('finalize-evaluation')).toBeDisabled();
});
