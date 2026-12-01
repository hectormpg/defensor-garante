import { expect, test } from '@playwright/test';

const evidencePath = (name: string): string => test.info().outputPath('gate-8l-reference', name);

test('the introductory reception mission opens on the unified 2.5D desk and updates the draft step by step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Comenzar misión 1' }).click();
  await page.screenshot({ path: evidencePath('09-first-visit-office.png') });
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

  const desk = page.locator('.golden-desk');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  await expect(desk).toBeVisible();
  await desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }).focus();
  await page.keyboard.press('Enter');
  await page.screenshot({ path: evidencePath('10-contextual-valuation.png') });

  await expect(sheet.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await sheet.locator('.mesa1-task__form').getByRole('button', { name: 'Montos de remuneraciones pagadas' }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();

  await expect(sheet.locator('.golden-desk__tasks')).toContainText('Montos de remuneraciones pagadas');
  await expect(sheet.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await page.screenshot({ path: evidencePath('11-first-action-on-dossier.png') });
});

test('a real touch input can select a passage, prepare the first valuation and annotate it on the unified desk', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tap = async (locator: ReturnType<typeof page.getByRole>): Promise<void> => {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (!box) throw new Error('Touch target is not visible');
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  };
  try {
    await page.goto('/?mesa1Seed=4242');
    await tap(page.getByRole('button', { name: 'Entrar a Mesa 1' }));
    await tap(page.getByRole('button', { name: 'Comenzar misión 1' }));
    await tap(page.getByRole('button', { name: 'Bandeja de solicitudes' }));
    await tap(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }));
    const desk = page.locator('.golden-desk');
    const sheet = page.getByTestId('golden-reception-acting-sheet');
    await tap(desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }));
    await tap(desk.getByRole('button', { name: 'Hoja de actuación', exact: true }));
    await tap(sheet.locator('.mesa1-task__form').getByRole('button', { name: 'Montos de remuneraciones pagadas' }));
    await tap(sheet.getByRole('button', { name: 'Anotar valoración' }));
    await expect(sheet.locator('.golden-desk__tasks')).toContainText('Montos de remuneraciones pagadas');
    await expect(sheet.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
    await page.screenshot({ path: evidencePath('12-touch-prepared-action.png') });
  } finally {
    await context.close();
  }
});
