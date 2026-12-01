import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
mkdirSync('docs/art/evidence/gate-7c', { recursive: true });
const browser = await chromium.launch();
const views = { office: null, desk: 'Mesa de expediente', inbox: 'Bandeja de solicitudes', directory: 'Directorio y turnado', archive: 'Archivo', library: 'Biblioteca normativa', output: 'Salida y notificación' };
for (const [view, label] of Object.entries(views)) {
  const context = await browser.newContext({ viewport: { width: 1448, height: 1086 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4186/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /Iniciar Pr/ }).click();
  await page.locator('.mesa1-office__stage canvas').waitFor();
  if (label) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await page.waitForTimeout(900);
    const back = page.getByRole('button', { name: /Volver (a la oficina|al diorama)/ });
    if (await back.count()) await back.click();
  }
  await page.locator('.mesa1-office__stage canvas').waitFor();
  await page.addStyleTag({content: '.mesa1-office__stage{width:960px!important;height:720px!important;min-height:0!important;margin:auto}.mesa1-office__stage canvas{min-height:0!important}'});
  await page.waitForTimeout(1800);
  const webgl = await page.locator('canvas').evaluate(c => !!(c.getContext('webgl2') ?? c.getContext('webgl')));
  if (!webgl) throw new Error(`WebGL unavailable: ${view}`);
  await page.locator('.mesa1-office__stage').screenshot({path: `docs/art/evidence/gate-7c/${view}.png`});
  console.log(`WebGL captured: ${view}`);
  await context.close();
}
await browser.close();
