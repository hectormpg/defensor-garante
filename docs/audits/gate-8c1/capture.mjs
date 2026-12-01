import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const browser = await chromium.launch();
const output = 'docs/audits/gate-8c1/evidence';
mkdirSync(output, { recursive: true });

async function startGolden(page) {
 await page.goto(`http://127.0.0.1:${process.env.PLAYWRIGHT_PORT}/?mesa1Seed=20261029`);
 await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
 await page.getByRole('button', { name: /^Evaluaci/ }).click();
 await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
 await page.getByRole('button', { name: /Iniciar evaluaci/ }).click();
 await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
}

async function annotate(page) {
 const article = page.getByRole('article', { name: 'Solicitud y hechos del expediente' });
 const paragraph = article.locator('> p').first();
 await paragraph.evaluate((element) => {
  const text = element.firstChild;
  const range = document.createRange();
  range.setStart(text, 0); range.setEnd(text, Math.min(44, text.textContent?.length ?? 0));
  const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
 });
 await page.getByLabel('Nota propia sobre el fragmento').fill('Revisar este dato junto con los documentos del expediente.');
 await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
}

async function prepareReception(page) {
 for (const option of ['Copia del contrato', 'Vigencia', 'Monto', 'Objeto o actividades', 'Documentación de autorización y trámite']) await page.getByRole('button', { name: option, exact: true }).click();
 await page.getByRole('button', { name: 'Valorar aclaración', exact: true }).click();
 await page.getByRole('button', { name: 'La solicitud permite continuar' }).click();
 await page.getByRole('button', { name: 'Valorar competencia', exact: true }).click();
 await page.getByRole('button', { name: 'Competencia completa' }).click();
 await page.getByRole('button', { name: 'Revisar publicación', exact: true }).click();
 await page.getByRole('button', { name: 'Parte de la información ya está publicada' }).click();
 await page.getByRole('button', { name: 'Registrar decisión' }).click();
}

async function continueCase(page) {
 await page.getByRole('button', { name: 'Directorio y turnado' }).click();
 await page.getByRole('button', { name: /Dirección de Recursos Humanos.*Contratos/ }).click();
 await page.getByRole('button', { name: 'Dependencia solicitante del servicio' }).click();
 await page.getByRole('button', { name: 'Registrar turnado' }).click();
 await page.getByRole('button', { name: 'Archivo' }).click();
 await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
 await page.getByRole('button', { name: 'Registrar valoración' }).click();
 await page.getByRole('button', { name: 'Salida y notificación' }).click();
 await page.getByRole('button', { name: /Continuar a an/ }).click();
 await page.getByRole('button', { name: 'Registrar salida' }).click();
 await page.getByTestId('finalize-evaluation').click();
}

try {
 for (const [width, height] of [[1440, 900], [1366, 768], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await startGolden(page);
  if (width < 700) await page.getByRole('button', { name: 'Abrir solicitud y documentos' }).click();
  await page.screenshot({ path: `${output}/document-before-${width}.png`, fullPage: true });
  await annotate(page);
  await page.screenshot({ path: `${output}/document-annotated-${width}.png`, fullPage: true });
  await prepareReception(page);
  await page.screenshot({ path: `${output}/decision-review-${width}.png`, fullPage: true });
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar registro' }).click();
  await continueCase(page);
  await page.screenshot({ path: `${output}/result-${width}.png`, fullPage: true });
  await context.close();
 }
} finally {
 await browser.close();
}
