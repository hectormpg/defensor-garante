import { expect, test } from '@playwright/test';

const evidencePath = (name: string): string => test.info().outputPath('gate-8l-reference', name);

test('the introductory reception mission opens one contextual valuation from the document at a time', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar recorrido de Recepción' }).click();
  await page.screenshot({ path: evidencePath('09-first-visit-office.png') });
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

  const desk = page.getByTestId('reception-document-desk');
  await expect(desk.getByRole('group')).toHaveCount(0);
  await desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }).focus();
  await page.keyboard.press('Enter');
  await expect(desk.getByRole('button', { name: 'Valorar fragmento seleccionado' })).toBeVisible();
  await desk.getByRole('button', { name: 'Valorar fragmento seleccionado' }).click();
  await page.screenshot({ path: evidencePath('10-contextual-valuation.png') });
  await expect(desk.getByRole('group')).toHaveCount(1);
  await expect(desk.getByRole('group', { name: '¿Qué información se solicita?' })).toBeVisible();
  await expect(desk.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await desk.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button', { name: 'Montos de remuneraciones pagadas' }).click();
  await desk.getByRole('button', { name: 'Asentar valoración' }).click();

  await expect(desk.getByRole('group')).toHaveCount(0);
  await expect(desk.getByRole('list', { name: 'Actuaciones en borrador' })).toContainText('Montos de remuneraciones pagadas');
  await expect(desk.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await expect(desk.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await page.screenshot({ path: evidencePath('11-first-action-on-dossier.png') });
});

test('a real touch input can select a passage, prepare the next valuation and assent it', async ({ browser }) => {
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
    await tap(page.getByRole('button', { name: 'Iniciar recorrido de Recepción' }));
    await tap(page.getByRole('button', { name: 'Bandeja de solicitudes' }));
    await tap(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }));
    const desk = page.getByTestId('reception-document-desk');
    await tap(desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }));
    await tap(desk.getByRole('button', { name: 'Valorar fragmento seleccionado' }));
    await tap(desk.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button', { name: 'Montos de remuneraciones pagadas' }));
    await tap(desk.getByRole('button', { name: 'Asentar valoración' }));
    await expect(desk.getByRole('list', { name: 'Actuaciones en borrador' })).toContainText('Montos de remuneraciones pagadas');
    await expect(desk.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
    await page.screenshot({ path: evidencePath('12-touch-prepared-action.png') });
  } finally {
    await context.close();
  }
});
