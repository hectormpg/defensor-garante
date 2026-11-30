import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';
import { reserveEvidenceDirectory, writeSha256Manifest } from '../../scripts/evidence-artifacts.mjs';

const nodeRuntime = globalThis as typeof globalThis & { readonly process?: { readonly env?: Readonly<Record<string, string | undefined>>; readonly argv?: readonly string[] } };
const captureEnabled = nodeRuntime.process?.env?.GOLDEN_SCENE_CAPTURE === '1' || (nodeRuntime.process?.argv ?? []).some((argument) => argument.includes('golden-scene-capture.spec.ts'));
const evidenceDir = captureEnabled
  ? reserveEvidenceDirectory('docs/audits/gate-golden-scenes/evidence', `run-${new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')}-${Math.random().toString(36).slice(2, 10)}`)
  : null;

async function capturePair(page: import('@playwright/test').Page, name: string): Promise<void> {
  if (!evidenceDir) return;
  await page.screenshot({ path: join(evidenceDir, `${name}-desktop.png`), animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(180);
  await page.screenshot({ path: join(evidenceDir, `${name}-mobile.png`), animations: 'disabled' });
  if (name.startsWith('04-recepcion')) await expectNoPageScroll(page);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.waitForTimeout(180);
}

async function expect3DOfficeReady(page: import('@playwright/test').Page, nextStation: string): Promise<void> {
  await expect.poll(async () => {
    if (await page.locator('.mesa1-office[data-render-state="ready"]').count()) return 'ready';
    if (await page.locator('.mesa1-map').count()) return 'fallback';
    return 'loading';
  }, { timeout: 15000, message: 'La oficina debe completar un fotograma WebGL; el fallback no cuenta como captura del diorama.' }).toBe('ready');
  await expect(page.locator('.mesa1-office[data-render-state="ready"] canvas')).toBeVisible();
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: nextStation })).toHaveAttribute('aria-pressed', 'true');
}

async function expectNoPageScroll(page: import('@playwright/test').Page): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
    scrollY: window.scrollY,
  }));
  expect(metrics.scrollY).toBe(0);
  expect(metrics.scrollHeight, `La página no debe crecer por encima del viewport: ${JSON.stringify(metrics)}`).toBeLessThanOrEqual(metrics.clientHeight + 1);
}

async function annotateValuation(page: import('@playwright/test').Page, label: string, option: string): Promise<void> {
  const task = page.getByTestId('golden-reception-acting-sheet').locator('.golden-desk__tasks').getByRole('button', { name: new RegExp(label) });
  await task.click();
  await page.locator('.mesa1-task__form').getByRole('button', { name: option, exact: true }).click();
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await expect(task).toContainText('Anotada en el borrador');
}

test.skip(!captureEnabled, 'La captura produce evidencia versionada solo al solicitar GOLDEN_SCENE_CAPTURE=1.');
test.afterAll(() => { if (evidenceDir) writeSha256Manifest(evidenceDir); });

test('captura el recorrido Golden completo como escenas de escritorio y móvil', async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/?mesa1Seed=20261029');
  await expect(page.getByRole('heading', { name: 'Defensor Garante' })).toBeVisible();
  await capturePair(page, '01-entrada-unidad');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('region', { name: 'Escena: Preparar misión' })).toBeVisible();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
  await capturePair(page, '02-seleccion-mision');
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
  await expect3DOfficeReady(page, 'Bandeja de solicitudes');
  await capturePair(page, '03-oficina-virtual');

  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(page.locator('.golden-desk')).toBeVisible();
  await expect(page.getByTestId('golden-reception-request')).toBeVisible();
  await expect(page.getByTestId('golden-reception-acting-sheet')).toBeVisible();
  await capturePair(page, '04-recepcion-documento');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
  await expect(page.getByTestId('golden-reception-request')).toBeHidden();
  await expect(page.getByTestId('golden-reception-acting-sheet')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 960 });
  await capturePair(page, '04a-recepcion-hoja-inicial');
  const receptionForm = page.locator('.mesa1-task__form');
  for (const option of ['Copia del contrato', 'Vigencia', 'Monto', 'Objeto o actividades', 'Documentación de autorización y trámite']) await receptionForm.getByRole('button', { name: option, exact: true }).click();
  await capturePair(page, '04b-recepcion-seleccion-pendiente');
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await capturePair(page, '04c-recepcion-primera-anotada');
  await annotateValuation(page, 'Aclaración', 'La solicitud permite continuar');
  await annotateValuation(page, 'Competencia', 'Competencia completa');
  await annotateValuation(page, 'Publicación', 'Parte de la información ya está publicada');
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await expect(page.getByRole('dialog', { name: 'Revisar y registrar' })).toBeVisible();
  await capturePair(page, '05-recepcion-revision');
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toBeVisible();
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
  await expect3DOfficeReady(page, 'Directorio y turnado');
  await capturePair(page, '06-oficina-recepcion-registrada-turnado-activo');

  await openOfficeStation(page, 'Directorio y turnado');
  await expect(page.getByTestId('routing-document-desk')).toBeVisible();
  await capturePair(page, '08-turnado-directorio');
  await page.getByRole('button', { name: 'Dirección de Recursos Humanos · Contratos' }).click();
  await page.getByRole('button', { name: 'Dependencia solicitante del servicio' }).click();
  await page.getByRole('button', { name: 'Registrar turnado', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Revisar y registrar' })).toBeVisible();
  await capturePair(page, '09-turnado-revision');
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
  await expect3DOfficeReady(page, 'Archivo');
  await capturePair(page, '10-oficina-turnado-registrado-busqueda-activa');

  await openOfficeStation(page, 'Archivo');
  await expect(page.getByTestId('search-document-desk')).toBeVisible();
  await capturePair(page, '12-busqueda-expediente');
  await page.getByRole('button', { name: 'Búsqueda: DRH_CONTRATOS', exact: true }).click();
  await page.getByRole('button', { name: 'Comparar: Búsqueda: DEPENDENCIA_SOLICITANTE', exact: true }).click();
  await capturePair(page, '13-busqueda-comparacion');
  await page.getByRole('button', { name: 'Cerrar comparación' }).click();
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await page.getByRole('button', { name: 'Registrar valoración', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Revisar y registrar' })).toBeVisible();
  await capturePair(page, '14-busqueda-revision');
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
  await expect3DOfficeReady(page, 'Salida y notificación');
  await capturePair(page, '15-oficina-busqueda-registrada-salida-activa');

  await openOfficeStation(page, 'Salida y notificación');
  await expect(page.getByTestId('output-document-desk')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar a análisis de Mesa 2' }).click();
  await capturePair(page, '16-salida-preparacion');
  if (evidenceDir) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
    await expect(page.getByRole('complementary', { name: 'Hoja de preparación de salida' })).toBeVisible();
    await page.screenshot({ path: join(evidenceDir, '16a-salida-hoja-actuacion-mobile.png'), animations: 'disabled' });
    await page.setViewportSize({ width: 1440, height: 960 });
  }
  await page.getByRole('button', { name: 'Registrar salida', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Revisar y registrar' })).toBeVisible();
  await capturePair(page, '17-salida-revision');
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByTestId('finalize-evaluation')).toBeEnabled();
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Salida y notificación' })).toHaveAttribute('aria-pressed', 'true');
  await capturePair(page, '18-oficina-salida-registrada-cierre-habilitado');
  await page.getByTestId('finalize-evaluation').click();
  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
  const finalProgress = page.getByRole('list', { name: 'Progreso de la misión' });
  await expect(finalProgress.locator('li')).toHaveCount(4);
  await expect(finalProgress.locator('li.is-complete')).toHaveCount(4);
  await capturePair(page, '19-cierre-mision');
});
