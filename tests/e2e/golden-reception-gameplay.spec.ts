import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { reserveEvidenceDirectory, writeSha256Manifest } from '../../scripts/evidence-artifacts.mjs';
import { openOfficeStation } from './helpers/office-navigation';

const runtime = globalThis as typeof globalThis & { readonly process?: { readonly env?: Readonly<Record<string, string | undefined>>; readonly argv?: readonly string[] } };
const captureEnabled = runtime.process?.env?.GOLDEN_RECEPTION_CAPTURE === '1' || (runtime.process?.argv ?? []).some((argument) => argument.includes('golden-reception-gameplay.spec.ts'));
const evidenceDir = captureEnabled
  ? reserveEvidenceDirectory('docs/audits/gate-reception-gameplay/evidence', `run-${new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')}-${Math.random().toString(36).slice(2, 10)}`)
  : null;

async function capturePair(page: import('@playwright/test').Page, name: string, mobileFocus?: 'Solicitud' | 'Hoja de actuación'): Promise<void> {
  if (!evidenceDir) return;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: join(evidenceDir, `${name}-desktop.png`), animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  if (mobileFocus) {
    const focusButton = page.getByRole('button', { name: mobileFocus, exact: true });
    if (await focusButton.getAttribute('aria-pressed') !== 'true') await focusButton.click();
  }
  await page.screenshot({ path: join(evidenceDir, `${name}-mobile.png`), animations: 'disabled' });
  const layout = await page.evaluate(() => ({ y: window.scrollY, page: document.documentElement.scrollHeight, view: document.documentElement.clientHeight }));
  expect(layout.y).toBe(0);
  expect(layout.page).toBeLessThanOrEqual(layout.view + 1);
}

test.afterAll(() => { if (evidenceDir) writeSha256Manifest(evidenceDir); });

test('Recepción orienta, anota, rectifica, registra y continúa a Turnado', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=20261117');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
  await openOfficeStation(page, 'Bandeja de solicitudes');

  const request = page.getByTestId('golden-reception-request');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  const mission = page.locator('.golden-desk__mission');
  await expect(request).toBeVisible();
  await expect(sheet).toBeVisible();
  await expect(mission).toContainText('Examina la solicitud');
  await expect(mission).toContainText('Hoja de actuación');
  await expect(mission).toContainText('Identificar información');
  await expect(page.getByRole('navigation', { name: 'Espacios de trabajo de recepción' })).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('Golden');
  await capturePair(page, '01-solicitud-y-mision', 'Solicitud');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(request).toBeHidden();
  await expect(sheet).toBeVisible();
  await capturePair(page, '02-hoja-y-primera-accion', 'Hoja de actuación');

  const form = page.locator('.mesa1-task__form');
  const informationTask = sheet.getByRole('button', { name: /Información solicitada/ });
  await informationTask.click();
  await form.getByRole('button', { name: 'Copia del contrato', exact: true }).click();
  await page.getByRole('button', { name: 'Solicitud', exact: true }).click();
  await expect(request).toBeVisible();
  await expect(sheet).toBeHidden();
  await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(form.getByRole('button', { name: 'Copia del contrato', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const activeWork = sheet.locator('.golden-desk__active-work');
  const sourceReference = sheet.getByRole('button', { name: 'Ver documento fuente: solicitud del expediente' });
  await expect(sourceReference).toBeVisible();
  await sourceReference.click();
  await expect(request).toBeVisible();
  await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(sheet).toBeVisible();
  await page.setViewportSize({ width: 320, height: 568 });
  await activeWork.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect.poll(() => activeWork.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await sheet.locator('.golden-desk__tasks').getByRole('button', { name: /Aclaración/ }).click();
  await expect.poll(() => activeWork.evaluate((element) => element.scrollTop)).toBe(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await informationTask.click();
  await capturePair(page, '03-seleccion-pendiente-de-anotar', 'Hoja de actuación');
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await expect(informationTask).toContainText('Anotada en el borrador');
  await expect(mission).toContainText('Valorar aclaración');
  await expect(page.getByRole('button', { name: 'Anotar valoración' })).toBeInViewport({ ratio: 1 });
  await capturePair(page, '04-primera-valoracion-en-hoja', 'Hoja de actuación');

  await informationTask.click();
  await form.getByRole('button', { name: 'Vigencia', exact: true }).click();
  await expect(informationTask).toContainText('Cambios por anotar');
  await expect(page.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await capturePair(page, '05-rectificacion-pendiente', 'Hoja de actuación');
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await expect(informationTask).toContainText('Vigencia');
  await expect(informationTask).toContainText('Copia del contrato');
  await expect(mission).toContainText('Valorar aclaración');

  const annotate = async (taskLabel: string, optionLabel: string): Promise<void> => {
    const task = sheet.locator('.golden-desk__tasks').getByRole('button', { name: new RegExp(taskLabel) });
    await task.click();
    await form.getByRole('button', { name: optionLabel, exact: true }).click();
    await page.getByRole('button', { name: 'Anotar valoración' }).click();
    await expect(task).toContainText('Anotada en el borrador');
  };
  await annotate('Aclaración', 'La solicitud permite continuar');
  await annotate('Competencia', 'Competencia completa');
  await annotate('Publicación', 'Parte de la información ya está publicada');
  await expect(mission).toContainText('Las cuatro valoraciones están incorporadas al borrador');
  await expect(page.getByRole('button', { name: 'Revisar y registrar' })).toBeEnabled();

  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toBeVisible();
  await expect(review).toContainText('Esta revisión no califica tus respuestas.');
  await expect(review).toContainText('En Evaluación, confirmar es irreversible.');
  await capturePair(page, '06-revision-previa-al-registro');
  await page.getByRole('button', { name: 'Editar identificación' }).click();
  await expect(review).toBeHidden();
  await expect(informationTask).toHaveAttribute('aria-current', 'step');
  await expect(page.getByRole('button', { name: 'Revisar y registrar' })).toBeEnabled();
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await expect(review).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toBeVisible();
  const office = page.getByTestId('office-navigation-hud');
  await expect(office.getByRole('button', { name: 'Bandeja de solicitudes' })).toHaveAttribute('data-availability', 'registered');
  await expect(office.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.scene-shell__instruction')).toContainText('sin pistas ni orden guiado');
  await expect(page.locator('.scene-shell__instruction')).not.toContainText('Turnado');
  await capturePair(page, '07-oficina-turnado-siguiente');

  await openOfficeStation(page, 'Bandeja de solicitudes');
  await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(sheet.getByText('ACTUACIÓN', { exact: true })).toBeVisible();
  await expect(sheet).toContainText('Solo lectura');
  await expect(page.getByRole('button', { name: 'Anotar valoración' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Copia del contrato' })).toBeDisabled();
  await capturePair(page, '08-actuacion-registrada-solo-lectura', 'Hoja de actuación');
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(office.getByRole('button', { name: 'Bandeja de solicitudes' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.scene-shell__instruction')).toContainText('sin pistas ni orden guiado');
  await expect(page.locator('.scene-shell__instruction')).not.toContainText('Turnado');
});
