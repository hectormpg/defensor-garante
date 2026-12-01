import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';

const port = process.env.PLAYWRIGHT_PORT;
if (!port) throw new Error('PLAYWRIGHT_PORT is required by the managed E2E runner');
const baseURL = `http://127.0.0.1:${port}`;
const evidence = resolve('docs/audits/gate-8b/evidence');
mkdirSync(evidence, { recursive: true });

const browser = await chromium.launch({ headless: true });
const contexts = [];
const capture = async (page, name) => {
  await page.screenshot({ path: resolve(evidence, `${name}.png`), fullPage: true });
  writeFileSync(resolve(evidence, `${name}.txt`), await page.locator('body').innerText(), 'utf8');
};
const newPage = async () => {
  const context = await browser.newContext({ viewport: { width: 1448, height: 1086 } });
  contexts.push(context);
  return context.newPage();
};

try {
  const modePage = await newPage();
  await modePage.goto(baseURL);
  await modePage.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await capture(modePage, 'mode-selection-practice');
  await modePage.getByRole('button', { name: 'Evaluación', exact: true }).click();
  await expect(modePage.getByText('Las decisiones registradas quedan bloqueadas; recibirás retroalimentación después de finalizar el caso.')).toBeVisible();
  await capture(modePage, 'mode-selection-evaluation');

  const officePage = await newPage();
  await officePage.goto(`${baseURL}/?mesa1Seed=4242`);
  await officePage.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await officePage.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await expect(officePage.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toContainText('Siguiente acción: Recepción');
  await expect(officePage.locator('.mesa1-office__stage canvas')).toHaveCount(1);
  await capture(officePage, 'office-next-action');

  const practicePage = await newPage();
  await practicePage.emulateMedia({ reducedMotion: 'reduce' });
  await practicePage.goto(`${baseURL}/?mesa1Seed=4242`);
  await practicePage.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await practicePage.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await practicePage.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await practicePage.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button').first().click();
  await expect(practicePage.getByText('Selecciona todas las opciones que consideres aplicables.')).toBeVisible();
  await capture(practicePage, 'multiple-selection');
  await practicePage.getByRole('button', { name: /La solicitud permite continuar/ }).click();
  await practicePage.getByRole('button', { name: 'Competencia parcial' }).click();
  await practicePage.getByRole('button', { name: 'La información no está publicada' }).click();
  await practicePage.getByRole('button', { name: 'Registrar decisión' }).click();
  await practicePage.getByRole('button', { name: 'Volver al diorama' }).click();
  await practicePage.getByRole('button', { name: 'Directorio y turnado' }).click();
  await practicePage.getByRole('button', { name: /Área responsable de la información/ }).click();
  await practicePage.getByRole('button', { name: 'Registrar turnado' }).click();
  await practicePage.getByRole('button', { name: 'Volver al diorama' }).click();
  await practicePage.getByRole('button', { name: 'Archivo' }).click();
  await practicePage.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await practicePage.getByRole('button', { name: 'Registrar valoración' }).click();
  await practicePage.getByRole('button', { name: 'Volver al diorama' }).click();
  await practicePage.getByRole('button', { name: 'Salida y notificación' }).click();
  await practicePage.getByRole('group', { name: 'Actuación de salida' }).getByRole('button').first().click();
  await practicePage.getByRole('button', { name: 'Registrar salida' }).click();
  await expect(practicePage.getByRole('heading', { name: 'Práctica completada' })).toBeVisible();
  await capture(practicePage, 'practice-completion');

  const foundationalPage = await newPage();
  await foundationalPage.goto(`${baseURL}/?mesa1Seed=20261030`);
  await foundationalPage.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await foundationalPage.getByRole('button', { name: 'Evaluación', exact: true }).click();
  await foundationalPage.getByRole('button', { name: /Apoyos estudiantiles en dos ciclos/ }).click();
  await foundationalPage.getByRole('button', { name: /Iniciar evaluación/ }).click();
  await foundationalPage.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await expect(foundationalPage.getByText('Programa sintético', { exact: true })).toBeVisible();
  await expect(foundationalPage.getByText('Clave del programa', { exact: true })).toBeVisible();
  await expect(foundationalPage.getByText('Ciclos solicitados', { exact: true })).toBeVisible();
  await expect(foundationalPage.getByText('No se solicitan datos personales', { exact: true })).toBeVisible();
  await capture(foundationalPage, 'foundational-facts');

  for (const option of [
    'Instrumentos de aprobación y convocatorias de cada ciclo',
    'Cortes agregados de apoyos efectivamente entregados',
    'Conciliación global de recursos aplicados',
    'Ciclos 2024–2025 y 2025–2026',
  ]) {
    const button = foundationalPage.getByRole('button', { name: option, exact: true });
    if (await button.getAttribute('aria-pressed') !== 'true') await button.click();
  }
  await foundationalPage.getByRole('button', { name: 'Los documentos y ciclos pueden identificarse' }).click();
  await foundationalPage.getByRole('button', { name: 'La institución puede atender la solicitud' }).click();
  await foundationalPage.getByRole('button', { name: 'La referencia cubre sólo una parte' }).click();
  await foundationalPage.getByRole('button', { name: 'Registrar decisión' }).click();
  await foundationalPage.getByRole('button', { name: 'Directorio y turnado' }).click();
  for (const area of ['Unidad de diseño del programa', 'Equipo de operación de apoyos', 'Unidad de conciliación financiera']) {
    await foundationalPage.getByRole('button', { name: new RegExp(area) }).click();
  }
  await foundationalPage.getByRole('button', { name: 'Registrar turnado' }).click();
  await foundationalPage.getByRole('button', { name: 'Archivo' }).click();
  await foundationalPage.getByRole('button', { name: 'La evidencia permite cerrar la búsqueda' }).click();
  await foundationalPage.getByRole('button', { name: 'Registrar valoración' }).click();
  await foundationalPage.getByRole('button', { name: 'Salida y notificación' }).click();
  await foundationalPage.getByRole('button', { name: 'Continuar con análisis documental' }).click();
  await foundationalPage.getByRole('button', { name: 'Registrar salida' }).click();
  await foundationalPage.getByTestId('finalize-evaluation').click();
  await expect(foundationalPage.getByRole('heading', { name: 'Error profesional principal' })).toBeVisible();
  await expect(foundationalPage.getByText('Consecuencia relacionada').first()).toBeVisible();
  await capture(foundationalPage, 'foundational-error-result');
  await foundationalPage.locator('details > summary').click();
  await expect(foundationalPage.getByText('Decisiones y retroalimentación')).toBeVisible();
  await capture(foundationalPage, 'legal-detail-expanded');
} finally {
  await Promise.all(contexts.map((context) => context.close()));
  await browser.close();
}
