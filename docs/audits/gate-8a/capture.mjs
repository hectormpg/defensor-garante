import { chromium, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

const output = 'docs/audits/gate-8a/evidence';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch();
const observations = [];
const url = `http://127.0.0.1:${process.env.PLAYWRIGHT_PORT}/?mesa1Seed=4242`;
let page;
async function shot(name) {
  await page.screenshot({ path: `${output}/${name}.png`, fullPage: true });
  const text = await page.locator('body').innerText();
  writeFileSync(`${output}/${name}.txt`, text);
  observations.push({ screen: name, words: text.split(/\s+/).length, height: await page.evaluate(() => document.documentElement.scrollHeight) });
}
async function click(name) { await page.getByRole('button', { name }).click(); }
async function station(name, target) {
  const start = performance.now();
  await click(name);
  await page.getByRole('heading', { name: target, exact: true }).waitFor();
  observations.push({ station: name, clickToTaskMs: Math.round(performance.now() - start) });
}
async function start(label) {
  await page.goto(url);
  await click('Entrar a Mesa 1');
  await click('Evaluación');
  await click(label);
  await click(/Iniciar evaluación/);
  await page.locator('canvas').waitFor();
}
async function reception(foundational) {
  await station('Bandeja de solicitudes', 'Comprender la solicitud');
  await shot(foundational ? 'foundational-reception' : 'golden-reception');
  const options = foundational
    ? ['Instrumentos de aprobación y convocatorias de cada ciclo', 'Cortes agregados de apoyos efectivamente entregados', 'Conciliación global de recursos aplicados', 'Ciclos 2024–2025 y 2025–2026', 'Los documentos y ciclos pueden identificarse', 'La institución puede atender la solicitud', 'La referencia cubre sólo una parte']
    : ['Copia del contrato', 'Vigencia', 'Monto', 'Objeto o actividades', 'Documentación de autorización y trámite', 'La solicitud permite continuar', 'Competencia completa', 'Parte de la información ya está publicada'];
  for (const option of options) await click(option);
  await shot(foundational ? 'foundational-selected' : 'golden-selected');
  await click('Registrar decisión');
}
try {
  let context = await browser.newContext({ viewport: { width: 1448, height: 1086 } });
  page = await context.newPage();
  await page.goto(url); await shot('entry');
  await click('Entrar a Mesa 1'); await shot('mode-practice');
  await click('Evaluación'); await shot('mode-evaluation');
  await click(/Solicitud de contrato de servicios profesionales/); await click(/Iniciar evaluación/);
  await page.locator('canvas').waitFor(); await page.waitForTimeout(900); await shot('golden-office-locked');
  await reception(false);
  await page.reload(); await click('Entrar a Mesa 1'); await shot('golden-restored');
  await click('Directorio y turnado'); await shot('golden-routing');
  await click('Dirección de Recursos Humanos · Contratos'); await click('Dependencia solicitante del servicio'); await click('Registrar turnado');
  await click('Archivo'); await shot('golden-search');
  await click('La evidencia permite continuar'); await click('Registrar valoración');
  await click('Salida y notificación'); await shot('golden-output');
  await click('Continuar a análisis de Mesa 2'); await click('Registrar salida'); await shot('golden-finalize');
  await page.getByTestId('finalize-evaluation').click(); await shot('golden-result');
  await page.reload(); await click('Entrar a Mesa 1'); await click('Revisar resultado'); await click('Revisar recepción'); await shot('golden-review-only');
  await context.close();

  context = await browser.newContext({ viewport: { width: 1448, height: 1086 } }); page = await context.newPage();
  await start(/Apoyos estudiantiles en dos ciclos/); await reception(true);
  await click('Directorio y turnado'); await shot('foundational-routing');
  for (const area of ['Unidad de diseño del programa', 'Equipo de operación de apoyos', 'Unidad de conciliación financiera']) await click(new RegExp(area));
  await click('Registrar turnado'); await click('Archivo'); await shot('foundational-search');
  await click('La evidencia permite cerrar la búsqueda'); await click('Registrar valoración');
  await click('Salida y notificación'); await shot('foundational-output');
  await click('Continuar con análisis documental'); await click('Registrar salida'); await page.getByTestId('finalize-evaluation').click();
  await expect(page.getByText('Error principal')).toBeVisible(); await shot('foundational-error-result');
  await page.reload(); await click('Entrar a Mesa 1'); await click('Revisar resultado'); await click('Revisar búsqueda'); await shot('foundational-restored-review');
  await context.close();

  context = await browser.newContext({ viewport: { width: 1448, height: 1086 } }); page = await context.newPage();
  await page.goto(url); await click('Entrar a Mesa 1'); await click('Iniciar Práctica'); await page.locator('canvas').waitFor();
  await page.waitForTimeout(900); await shot('practice-office');
  await click('Salida y notificación'); await shot('practice-output-blocked');
  await click('Biblioteca normativa'); await shot('practice-library'); await click('Volver al diorama');
  await station('Mesa de expediente', 'Comprender la solicitud'); await shot('practice-desk'); await click('Volver a la oficina');
  await station('Bandeja de solicitudes', 'Comprender la solicitud');
  await page.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button').first().click();
  await click('Solicitar pista'); await shot('practice-hint');
  await click('La solicitud permite continuar'); await click('Competencia parcial'); await click('La información no está publicada'); await click('Registrar decisión'); await shot('practice-feedback');
  await click('Volver al diorama'); await click('Directorio y turnado'); await click(/Área responsable de la información/); await click('Registrar turnado'); await click('Volver al diorama');
  await click('Archivo'); await click('La evidencia permite continuar'); await click('Registrar valoración'); await click('Volver al diorama');
  await click('Salida y notificación'); await shot('practice-output-open');
  await page.getByRole('group', { name: 'Actuación de salida' }).getByRole('button').first().click(); await click('Registrar salida'); await shot('practice-end');
  await click('Volver al diorama'); await shot('practice-completed-office');
  await context.close();
} finally {
  writeFileSync(`${output}/observations.json`, JSON.stringify(observations, null, 2));
  await browser.close();
}
