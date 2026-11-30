import type { Page } from '@playwright/test';

export async function registerSearchAssessment(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Registrar valoración', exact: true }).click();
  const confirm = page.getByRole('button', { name: 'Confirmar registro', exact: true });
  if (await confirm.isVisible()) await confirm.click();
}

export async function registerSearchRecovery(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Registrar recuperación', exact: true }).click();
  const confirm = page.getByRole('button', { name: 'Confirmar registro', exact: true });
  if (await confirm.isVisible()) await confirm.click();
}
