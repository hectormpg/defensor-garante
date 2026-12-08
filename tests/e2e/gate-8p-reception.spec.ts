import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { reserveEvidenceDirectory, writeSha256Manifest } from '../../scripts/evidence-artifacts.mjs';
import { openOfficeStation } from './helpers/office-navigation';

declare const process: { readonly env: Readonly<Record<string, string | undefined>> };
const captureEnabled = process.env.GATE8P_EVIDENCE_CAPTURE === '1';
const evidenceDir = captureEnabled
  ? reserveEvidenceDirectory(
    'docs/audits/gate-8p-reception/evidence',
    `candidate-${new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')}-${Math.random().toString(36).slice(2, 10)}`,
  )
  : null;

async function capture(page: Page, name: string): Promise<void> {
  const path = evidenceDir ? join(evidenceDir, `${name}.png`) : test.info().outputPath('evidence', `${name}.png`);
  await page.screenshot({ path, animations: 'disabled' });
}

async function expectNoPageScroll(page: Page): Promise<void> {
  const layout = await page.evaluate(() => ({
    scrollY: window.scrollY,
    pageHeight: document.documentElement.scrollHeight,
    viewportHeight: document.documentElement.clientHeight,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  expect(layout.scrollY).toBe(0);
  expect(layout.pageHeight).toBeLessThanOrEqual(layout.viewportHeight + 1);
  expect(layout.horizontalOverflow).toBe(false);
}

test.afterAll(() => { if (evidenceDir) writeSha256Manifest(evidenceDir); });

test('Gate 8P: Recepción orienta, conserva borrador móvil y entrega Turnado como siguiente acción', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=20261117');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
  await openOfficeStation(page, 'Bandeja de solicitudes');

  const mission = page.locator('.golden-desk__mission');
  const request = page.getByTestId('golden-reception-request');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  await expect(mission).toContainText('Examina la solicitud');
  await expect(mission).toContainText('Hoja de actuación');
  await expect(request).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Ver documento fuente: solicitud del expediente' })).toBeVisible();
  await expect(page.locator('.golden-desk__form-stage .mesa1-choice:visible')).toHaveCount(5);
  await capture(page, '01-desktop-inicio');

  await page.setViewportSize({ width: 320, height: 568 });
  await expectNoPageScroll(page);
  await capture(page, '02-movil-320-solicitud');
  const focusSheet = page.getByRole('button', { name: 'Hoja de actuación', exact: true });
  await focusSheet.focus();
  await page.keyboard.press('Enter');
  await expect(sheet).toBeVisible();
  const task = sheet.locator('.golden-desk__tasks').getByRole('button', { name: /Información solicitada/ });
  await task.focus();
  await page.keyboard.press('Enter');
  const option = page.getByRole('button', { name: 'Copia del contrato', exact: true });
  await option.press('Enter');
  await expect(option).toHaveAttribute('aria-pressed', 'true');
  const annotate = page.getByRole('button', { name: 'Anotar valoración' });
  await annotate.focus();
  await page.keyboard.press('Enter');
  await expect(task).toContainText('Anotada en el borrador');
  await expectNoPageScroll(page);
  await capture(page, '03-movil-320-hallazgo-anotado');
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoPageScroll(page);
  await capture(page, '04-movil-390-hoja-y-hallazgo');
  await page.setViewportSize({ width: 320, height: 568 });

  const sourceLink = sheet.getByRole('button', { name: 'Ver documento fuente: solicitud del expediente' });
  await sourceLink.focus();
  await page.keyboard.press('Enter');
  await expect(request).toBeVisible();
  await expectNoPageScroll(page);
  await capture(page, '05-movil-320-consulta-fuente');
  await focusSheet.click();
  await expect(sheet).toBeVisible();
  await expect(task).toContainText('Anotada en el borrador');
  await task.click();
  await expect(option).toHaveAttribute('aria-pressed', 'true');

  const annotateTask = async (taskLabel: string, optionLabel: string): Promise<void> => {
    const taskButton = sheet.locator('.golden-desk__tasks').getByRole('button', { name: new RegExp(taskLabel) });
    await taskButton.click();
    const choice = page.getByRole('button', { name: optionLabel, exact: true });
    await choice.click();
    await page.getByRole('button', { name: 'Anotar valoración' }).click();
    await expect(taskButton).toContainText('Anotada en el borrador');
  };
  await annotateTask('Aclaración', 'La solicitud permite continuar');
  await annotateTask('Competencia', 'Competencia completa');
  await annotateTask('Publicación', 'Parte de la información ya está publicada');
  const reviewButton = page.getByRole('button', { name: 'Revisar y registrar' });
  await expect(reviewButton).toBeEnabled();
  await reviewButton.click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toBeVisible();
  await expect(review.locator('.golden-desk__review-tab')).toContainText('DOCUMENTO EN REVISIÓN');
  await page.setViewportSize({ width: 1440, height: 900 });
  await capture(page, '06-desktop-revision-documental');
  await page.setViewportSize({ width: 320, height: 568 });
  await expectNoPageScroll(page);
  await capture(page, '07-movil-320-revision-documental');
  const confirm = page.getByRole('button', { name: 'Confirmar registro' });
  await confirm.focus();
  await expect(confirm).toBeInViewport();
  await capture(page, '08-movil-320-confirmacion-accesible');
  await confirm.click();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoPageScroll(page);
  await capture(page, '09-movil-390-registro');

  const office = page.getByTestId('office-navigation-hud');
  await expect(office.getByRole('button', { name: 'Bandeja de solicitudes' })).toHaveAttribute('data-availability', 'registered');
  await expect(office.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.scene-shell__instruction')).toContainText('sin pistas ni orden guiado');
  await expect(page.locator('.scene-shell__instruction')).not.toContainText('Turnado');
  await expect(page.locator('.mesa1-progress__step.is-current')).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expectNoPageScroll(page);
  await capture(page, '10-desktop-oficina-turnado-siguiente');

  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(sheet).toContainText('Solo lectura');
  await expect(page.getByRole('button', { name: 'Anotar valoración' })).toHaveCount(0);
  await capture(page, '11-desktop-actuacion-solo-lectura');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(sheet).toBeVisible();
  await expectNoPageScroll(page);
  await capture(page, '12-movil-actuacion-solo-lectura');
});
