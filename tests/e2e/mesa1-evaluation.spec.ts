import { expect, test } from '@playwright/test';

test('Evaluation lista sólo casos elegibles y comienza el Golden en Recepción', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();

  await page.getByRole('button', { name: /^Evaluaci/i }).click();
  await expect(page.getByRole('heading', { name: 'Selecciona un expediente' })).toBeVisible();
  const goldenCard = page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ });
  await expect(goldenCard).toBeVisible();
  await expect(goldenCard).toContainText('Caso introductorio');
  await expect(goldenCard).toContainText('Conoce la dinámica de Mesa 1 y el flujo de evaluación.');
  const foundationalCard = page.getByRole('button', { name: /Apoyos estudiantiles en dos ciclos/ });
  await expect(foundationalCard).toBeVisible();
  await expect(foundationalCard).toContainText('Caso fundacional');
  await expect(foundationalCard).toContainText('Aplica criterios profesionales para interpretar, turnar, valorar una búsqueda y decidir la salida.');
  await expect(page.getByRole('button', { name: /Solicitud sobre apoyos y transferencias/ })).toHaveCount(0);
  await expect(page.locator('[data-case-variant-id="SERVICIOS_CONTRATO_V1"]')).toHaveCount(0);
  await goldenCard.click();
  await page.getByRole('button', { name: /Iniciar evaluaci/i }).click();

  await expect(page.locator('.mesa1-experience__case-meta')).toHaveAttribute('data-case-variant-id', 'SERVICIOS_CONTRATO_GOLDEN_V1');
  await expect(page.getByRole('button', { name: 'Bandeja de solicitudes' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toBeEnabled();
  await page.getByRole('button', { name: 'Directorio y turnado' }).click();
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' })).toBeDisabled();
  await expect(page.locator('.mesa1-office-hud__context')).toContainText(/Completa primero Recepci/);
  await expect(page.getByRole('button', { name: 'Archivo' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Salida y notificación' })).toBeEnabled();
  await expect(page.getByTestId('finalize-evaluation')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Abrir ejercicio sintético de Testado' })).toHaveCount(0);
});
