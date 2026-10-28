import { expect, test, type Page } from '@playwright/test';

async function enterPractice(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Abrir Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
}

async function submitTriage(page: Page, summary: string): Promise<void> {
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByLabel('¿Qué información se solicita?').fill(summary);
  await page.getByLabel('Valoración de competencia').selectOption('PARTIAL');
  await page.getByLabel('¿La información ya está publicada?').selectOption('NO');
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
}

test('Practice starts when no deterministic seed is configured', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await expect(page.locator('.mesa1-experience__topbar h1')).toBeVisible();
  await expect(page.getByText(/semilla \d+/i)).toBeVisible();
});

test('Practice gates response preparation until the earlier office actions are recorded', async ({ page }) => {
  await enterPractice(page);
  await page.getByRole('button', { name: 'Salida y notificación' }).click();
  await expect(page.getByRole('status')).toContainText('Antes de preparar la respuesta');
  await expect(page.getByLabel('Actuación de salida')).toHaveCount(0);
});

test('Practice allows revision and selects another case without replacing history', async ({ page }) => {
  await enterPractice(page);
  const previousCase = await page.locator('.mesa1-experience__topbar h1').textContent();
  await submitTriage(page, 'Montos y documentos del periodo solicitado');

  await expect(page.getByRole('heading', { name: 'Revisa tu actuación' })).toBeVisible();
  await expect(page.getByText('Este caso no tiene reglas Mesa 1 verificadas; no se emite una calificación automatizada.')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('mesa1-request-triage');

  await page.getByRole('button', { name: 'Revisar decisión' }).click();
  await expect(page.getByLabel('¿Qué información se solicita?')).toHaveValue('Montos y documentos del periodo solicitado');
  await page.getByLabel('¿Qué información se solicita?').fill('Separar montos y documentos por periodo');
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await expect(page.getByRole('heading', { name: 'Revisa tu actuación' })).toBeVisible();

  await page.getByRole('button', { name: 'Intentar otro caso de práctica' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Solicitud');
  await expect(page.locator('.mesa1-experience__topbar h1')).not.toHaveText(previousCase ?? '');
  await expect(page.getByRole('status')).toContainText('Historial conservado: 1');
});

test('reduced-motion 2D fallback keeps the same case and decision command', async ({ browser }) => {
  const regularContext = await browser.newContext();
  const regularPage = await regularContext.newPage();
  await enterPractice(regularPage);
  const regularCase = await regularPage.locator('.mesa1-experience__topbar h1').textContent();
  await submitTriage(regularPage, 'Solicitud comparable');
  const regularCommand = await regularPage.getByRole('status').textContent();

  const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await enterPractice(reducedPage);
  const reducedCase = await reducedPage.locator('.mesa1-experience__topbar h1').textContent();
  await submitTriage(reducedPage, 'Solicitud comparable');
  const reducedCommand = await reducedPage.getByRole('status').textContent();

  expect(reducedCase).toBe(regularCase);
  expect(reducedCommand).toBe(regularCommand);
  await regularContext.close();
  await reducedContext.close();
});
