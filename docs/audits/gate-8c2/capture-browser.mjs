import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const output = 'docs/audits/gate-8c2/evidence';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch();

async function beginReception(page) {
 await page.goto(`http://127.0.0.1:${process.env.PLAYWRIGHT_PORT}/?mesa1Seed=20261029`);
 await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
 await page.getByRole('button', { name: /Evaluaci/ }).click();
 await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
 await page.getByRole('button', { name: /Iniciar evaluaci/ }).click();
 await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
}

async function capture(page, name) {
 const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
 if (!fits) throw new Error(`Horizontal overflow while capturing ${name}`);
 await page.screenshot({ path: `${output}/${name}.png` });
}

try {
 for (const [width, height] of [[1440, 900], [1366, 768], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const suffix = `${width}x${height}`;
  await beginReception(page);
  await page.locator('.golden-annotations').waitFor({ state: 'hidden' });
  await capture(page, `document-${suffix}`);

  const paragraph = page.getByRole('article', { name: 'Solicitud y hechos del expediente' }).locator('> p').first();
  await paragraph.evaluate((element) => {
   const text = element.firstChild;
   const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, 44);
   const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
  });
  await page.getByRole('button', { name: 'Notas', exact: true }).click();
  await page.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Verificar este fragmento durante la revisión.');
  await page.getByLabel('Relacionar nota con valoración').selectOption('0');
  await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
  await page.getByRole('list', { name: 'Mis anotaciones' }).waitFor({ state: 'visible' });
  await page.getByText('Ubicación: Solicitud de contrato de servicios profesionales').waitFor({ state: 'visible' });
  await capture(page, `personal-evidence-${suffix}`);
  await page.getByRole('button', { name: 'Volver al fragmento' }).click();
  await paragraph.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
   const element = document.querySelector('[data-annotation-focus="true"]');
   return element && document.activeElement === element;
  });
  await capture(page, `document-recovered-${suffix}`);

  await page.getByRole('button', { name: 'Herramientas', exact: true }).click();
  for (const [index, name] of [[0, /Identificar información/], [1, /Valorar aclaración/], [2, /Valorar competencia/], [3, /Revisar publicación/]]) {
   await page.getByRole('button', { name }).click();
   await page.locator('.mesa1-task__form fieldset').nth(index).getByRole('button').first().click();
   if (index === 0) await capture(page, `analysis-tools-${suffix}`);
  }
  await page.getByRole('button', { name: 'Revisión', exact: true }).click();
  const action = page.getByRole('button', { name: 'Revisar y registrar' });
  const bounds = await action.boundingBox();
  if (!bounds || bounds.y + bounds.height > height) throw new Error(`The review action is outside the viewport at ${suffix}`);
  await capture(page, `decision-review-${suffix}`);

  await action.click();
  const dialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await dialog.waitFor({ state: 'visible' });
  await capture(page, `confirmation-${suffix}`);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await action.click();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await page.getByRole('status').filter({ hasText: 'Respuesta registrada' }).waitFor({ state: 'visible' });
  await capture(page, `office-after-registration-${suffix}`);
  await context.close();
  process.stdout.write(`Captured Reception flow at ${suffix}\n`);
 }
} finally {
 await browser.close();
}
