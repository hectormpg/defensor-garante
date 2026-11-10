import type { Page } from '@playwright/test';

export async function registerSearchAssessment(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Registrar valoración', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar registro', exact: true }).click();
}

export async function registerSearchRecovery(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Registrar recuperación', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar registro', exact: true }).click();
}
