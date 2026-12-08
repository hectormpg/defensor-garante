import { evidencePath } from './helpers/evidence';
import { test, expect } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';
import { annotateAndRegisterUnifiedReception } from './helpers/reception-registration';

for (const width of [1440, 390]) test(`Reception registered desk roundtrip ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const capture = async (name: string) => page.screenshot({ path: evidencePath(`${name}-${width}.png`), fullPage: true });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await capture('01-office');
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await page.getByRole('button', { name: 'Seleccionar párrafo de la solicitud', exact: true }).click();
  await page.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Mi lectura personal del documento.');
  await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
  if (width === 390) await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await capture('02-draft');
  await annotateAndRegisterUnifiedReception(page, {
    requestedOptions: ['Montos de remuneraciones pagadas'],
    clarification: 'La solicitud permite continuar',
    competence: 'Competencia parcial',
    publication: 'La información no está publicada',
  });
  await expect(page.locator('.golden-desk').getByText('REGISTRADA', { exact: true })).toBeVisible();
  await expect(page.locator('.golden-desk__tasks > li')).toHaveCount(4);
  await expect(page.locator('.golden-desk').getByText('Solo lectura', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Revisar y registrar', exact: true })).toHaveCount(0);
  await capture('04-registered');
  if (width === 390) await page.getByRole('button', { name: 'Solicitud', exact: true }).click();
  await page.getByRole('button', { name: /Volver al fragmento:/ }).click();
  await expect(page.locator('.reception-document__narrative')).toBeFocused();
  await expect(page.getByLabel('Mi nota', { exact: true })).toBeDisabled();
  await capture('05-source-consultation');
  await page.getByRole('button', { name: 'Volver a la oficina', exact: true }).click();
  await expect(page.locator('.mesa1-progress__step.is-complete')).toContainText(['Recepción']);
  await expect(page.locator('.scene-shell__instruction[aria-live]')).toContainText('Turnado');
  await capture('06-office-return');
  await openOfficeStation(page, 'Bandeja de solicitudes');
  if (width === 390) await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(page.locator('.golden-desk').getByText('REGISTRADA', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Revisar y registrar', exact: true })).toHaveCount(0);
  if (width === 390) await page.getByRole('button', { name: 'Solicitud', exact: true }).click();
  await page.getByRole('button', { name: /Volver al fragmento:/ }).click();
  await expect(page.locator('.reception-document__narrative')).toBeFocused();
  await capture('07-reopened');
});

test('Reception receipt stays tied to its INBOX registration when Mesa is used separately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await openOfficeStation(page, 'Mesa de expediente');
  await page.getByRole('button', { name: 'Montos de remuneraciones pagadas', exact: true }).click();
  await page.getByRole('list', { name: 'Pasos de valoración del expediente' }).getByRole('button', { name: /Aclaración/ }).click();
  await page.getByRole('button', { name: /La solicitud permite continuar/ }).click();
  await page.getByRole('list', { name: 'Pasos de valoración del expediente' }).getByRole('button', { name: /Competencia/ }).click();
  await page.getByRole('button', { name: 'Competencia parcial', exact: true }).click();
  await page.getByRole('list', { name: 'Pasos de valoración del expediente' }).getByRole('button', { name: /Publicación/ }).click();
  await page.getByRole('button', { name: 'La información no está publicada', exact: true }).click();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(page.locator('.golden-desk')).toBeVisible();
  await annotateAndRegisterUnifiedReception(page, {
    requestedOptions: ['Montos de remuneraciones pagadas'],
    clarification: 'La solicitud permite continuar',
    competence: 'Competencia parcial',
    publication: 'La información no está publicada',
  });
  await expect(page.getByTestId('golden-reception-acting-sheet')).toContainText('Competencia parcial');
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await openOfficeStation(page, 'Mesa de expediente');
  await page.getByRole('list', { name: 'Pasos de valoración del expediente' }).getByRole('button', { name: /Competencia/ }).click();
  await page.getByRole('button', { name: 'Competencia completa', exact: true }).click();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  const receiptList = page.getByRole('list', { name: 'Valoraciones de Recepción' });
  await expect(receiptList).toContainText('Competencia parcial');
  await expect(receiptList).not.toContainText('Competencia completa');
});
