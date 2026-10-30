import { expect, test } from '@playwright/test';

test('foundation evaluation remains locked and repeatable after reload', async ({ page }) => {
  await page.goto('/__dev/foundation');
  await expect(page.getByRole('heading', { name: 'Defensor Garante' })).toBeVisible();
  await expect(page.getByText('Caso golden abstracto de arquitectura')).toBeVisible();

  await page.getByRole('button', { name: 'Iniciar evaluación' }).click();
  await page.getByLabel('Decisión artificial').selectOption('DENY');
  await page.getByRole('button', { name: 'Presentar decisión' }).click();
  await expect(page.getByText('Estado: LOCKED', { exact: true })).toBeVisible();
  await expect(page.getByText('Resultado: 0')).toBeVisible();
  await page.getByRole('button', { name: 'Guardar y restaurar' }).click();
  await expect(page.getByRole('status')).toContainText('Sesión restaurada. Estado: LOCKED.');

  await page.reload();
  await expect(page.getByText('Estado: LOCKED', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Decisión artificial')).toBeDisabled();
  const restoredStatus = await page.getByRole('status').textContent();
  await expect(page.getByRole('button', { name: 'Presentar decisión' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Guardar y restaurar' })).toBeVisible();
  await expect(page.getByText('Resultado: 0')).toBeVisible();
  expect(restoredStatus).toContain('Sesión restaurada. Estado: LOCKED.');
});

test('Mesa 1 keeps a styled return path to the development Foundation harness', async ({ page }) => {
  await page.goto('/__dev/foundation');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  const foundationNavigation = page.getByRole('navigation', { name: 'Navegación de Mesa 1' });
  await expect(foundationNavigation).toBeVisible();
  await expect(foundationNavigation.getByRole('button', { name: 'Volver a Foundation' })).toHaveClass(/mesa1-button/);
  await foundationNavigation.getByRole('button', { name: 'Volver a Foundation' }).click();
  await expect(page.getByRole('heading', { name: 'Defensor Garante' })).toBeVisible();
  await expect(page.getByText('Caso golden abstracto de arquitectura')).toBeVisible();
});
