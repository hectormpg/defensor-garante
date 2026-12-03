import { expect, test, type Page } from '@playwright/test';

const evidencePath = (name: string): string => test.info().outputPath('gate-8l-reference', name);

async function prepareAllValuationsOnUnifiedDesk(page: Page, isMobile = false): Promise<void> {
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  const tasks = sheet.locator('.golden-desk__tasks');
  const form = sheet.locator('.mesa1-task__form');
  if (isMobile) {
    await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  }
  const steps = [
    [/Información solicitada/, 'Montos de remuneraciones pagadas'],
    [/Aclaración/, 'La solicitud permite continuar'],
    [/Competencia/, 'Competencia completa'],
    [/Publicación/, 'La información no está publicada'],
  ] as const;
  for (const [taskPattern, choice] of steps) {
    await tasks.getByRole('button', { name: taskPattern }).click();
    await form.getByRole('button', { name: choice, exact: true }).click();
    await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  }
  await expect(sheet.getByRole('button', { name: 'Revisar y registrar' })).toBeEnabled();
}

test('the optional introductory route teaches the first document action and returns to Turnado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Comenzar misión 1' })).toBeVisible();
  await page.screenshot({ path: evidencePath('00-mission-choice-desktop.png') });
  await page.getByRole('button', { name: 'Comenzar misión 1' }).click();

  await expect(page.locator('.scene-shell__heading h1')).toHaveText('Solicitud sobre remuneraciones institucionales');
  await expect(page.getByRole('button', { name: 'Práctica de Testado' })).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'Primera misión' })).toContainText('Bandeja de solicitudes');
  await page.screenshot({ path: evidencePath('01-intro-office-desktop.png') });

  await page.getByRole('button', { name: 'Biblioteca normativa' }).click();
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const libraryModal = page.getByTestId('normative-library-modal');
  await expect(libraryModal).toBeVisible();
  await expect(libraryModal.getByRole('heading', { name: 'Plazos UG' })).toBeVisible();
  await expect(libraryModal.getByRole('heading', { name: 'Testado y Datos Personales' })).toBeVisible();
  await expect(libraryModal.getByRole('heading', { name: 'Criterios de Comité UG' })).toBeVisible();
  await expect(libraryModal.getByRole('heading', { name: 'Autoridad Garante', exact: true })).toBeVisible();
  await libraryModal.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(libraryModal).toBeHidden();

  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

  const desk = page.locator('.golden-desk');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  await expect(desk).toBeVisible();
  await desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }).focus();
  await page.keyboard.press('Enter');
  await page.screenshot({ path: evidencePath('02-document-desktop.png') });
  const evidence = desk.getByRole('region', { name: 'Bandeja de evidencias personales' });
  await expect.poll(() => page.evaluate(() => window.getSelection()?.toString() ?? '')).toContain('La persona solicitante pide los montos de remuneraciones pagadas');
  await expect(evidence.getByText(/La persona solicitante pide los montos de remuneraciones pagadas/)).toBeVisible();
  await evidence.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Revisar el periodo pedido.');
  await evidence.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
  await expect(evidence.getByRole('list', { name: 'Mis anotaciones' }).getByText('Revisar el periodo pedido.')).toBeVisible();

  await prepareAllValuationsOnUnifiedDesk(page);
  await sheet.getByRole('button', { name: 'Revisar y registrar' }).click();
  const editDialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await editDialog.getByRole('button', { name: 'Editar aclaración' }).click();
  await expect(editDialog).toBeHidden();
  await expect(sheet.locator('.golden-desk__tasks').getByRole('button', { name: /Aclaración/ })).toHaveAttribute('aria-current', 'step');
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await sheet.getByRole('button', { name: 'Revisar y registrar' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toBeVisible();
  await page.screenshot({ path: evidencePath('03-review-desktop.png') });
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(desk.getByText('REGISTRADA', { exact: true })).toBeVisible();
  await expect(desk.locator('.golden-desk__mission')).toContainText('Siguiente actividad disponible: Turnado');
  await page.screenshot({ path: evidencePath('04-registered-desktop.png') });
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  await expect(page.locator('.scene-shell__instruction')).toContainText('Recepción quedó registrada. Siguiente acción: continúa en Turnado.');
  await expect(page.getByRole('status').filter({ hasText: 'Recepción registrada' })).toContainText('Turnado');
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await page.screenshot({ path: evidencePath('05-next-station-desktop.png') });
  await page.getByRole('button', { name: 'Directorio y turnado' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const routing = page.getByTestId('routing-document-desk');
  await expect(routing.getByRole('heading', { name: 'Directorio y Turnado' })).toBeVisible();
  await expect(routing.getByText('Directorio institucional · 3 áreas')).toBeVisible();
  await expect(routing).toContainText('Actuaciones previas de Recepción');
  await expect(routing).not.toContainText('Respuesta del área');
  await routing.getByRole('button', { name: 'Área responsable de la información', exact: true }).click();
  await expect(routing.getByRole('list', { name: 'Turnos preparados' })).toContainText('Área responsable de la información');
  await page.screenshot({ path: evidencePath('06-directory-assignment-desktop.png') });
  await routing.getByRole('button', { name: 'Registrar turnado' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(routing.getByRole('heading', { name: 'Turnado registrado' })).toBeVisible();
  await expect(routing.getByRole('list', { name: 'Turnos registrados' })).toContainText('Área responsable de la información');
  await page.screenshot({ path: evidencePath('07-turnado-registered-desktop.png') });
  await routing.getByRole('button', { name: 'Volver a la oficina' }).click();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  await expect(page.getByRole('region', { name: 'Bandeja de evidencias personales' }).getByRole('list', { name: 'Mis anotaciones' })).toContainText('Revisar el periodo pedido.');
});

test('the introductory route is usable on mobile and the next action stays visible after registration', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.screenshot({ path: evidencePath('06-mission-choice-mobile.png') });
  await page.getByRole('button', { name: 'Comenzar misión 1' }).click();
  await page.screenshot({ path: evidencePath('06-intro-office-mobile.png') });
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const desk = page.locator('.golden-desk');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  await expect(desk).toBeVisible();
  await page.screenshot({ path: evidencePath('07-document-mobile.png') });
  await desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }).focus();
  await page.keyboard.press('Enter');
  await prepareAllValuationsOnUnifiedDesk(page, true);
  await expect(sheet.getByRole('button', { name: 'Revisar y registrar' })).toBeEnabled();
  await sheet.getByRole('button', { name: 'Revisar y registrar' }).click();
  const editDialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await editDialog.getByRole('button', { name: 'Editar aclaración' }).click();
  await expect(editDialog).toBeHidden();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await sheet.getByRole('button', { name: 'Revisar y registrar' }).click();
  await page.getByRole('dialog', { name: 'Revisar y registrar' }).getByRole('button', { name: 'Confirmar registro' }).click();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Recepción registrada' })).toContainText('Turnado');
  await page.screenshot({ path: evidencePath('08-next-station-mobile.png') });
  await expect(page.locator('body')).not.toHaveCSS('overflow-x', 'scroll');
});
