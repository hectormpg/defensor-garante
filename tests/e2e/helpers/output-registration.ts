import { expect, type Page } from '@playwright/test';

export async function registerOutputDecision(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Registrar salida', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(dialog).toBeVisible();
  await expect(page.getByText('Este registro conserva la decisión del expediente; no representa un envío o notificación.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Confirmar registro', exact: true }).click();
}
