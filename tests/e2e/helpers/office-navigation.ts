import { expect, type Page } from '@playwright/test';

export async function openOfficeStation(page: Page, stationLabel: string): Promise<void> {
  await page.getByRole('button', { name: stationLabel }).click();
  const context = page.locator('.mesa1-office-hud__context');
  const action = page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' });
  await expect(context).toBeVisible();
  if ((await context.innerText()).includes('No disponible')) {
    await expect(action).toBeDisabled();
    return;
  }
  await expect(action).toBeEnabled();
  await action.click();
}