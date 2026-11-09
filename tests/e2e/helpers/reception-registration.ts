import type { Page } from '@playwright/test';

export async function registerReception(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Registrar decisión', exact: true }).click();
  const confirmation = page.getByRole('dialog', { name: 'Revisar y registrar' });
  if (await confirmation.isVisible()) await confirmation.getByRole('button', { name: 'Confirmar registro' }).click();
}
