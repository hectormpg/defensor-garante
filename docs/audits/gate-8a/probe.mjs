import { chromium, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
const out = 'docs/audits/gate-8a/evidence';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
const data = {};
try {
  await page.goto(`http://127.0.0.1:${process.env.PLAYWRIGHT_PORT}/?mesa1Seed=4242`);
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await page.locator('canvas').waitFor(); await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/office-laptop-viewport.png` });
  data.laptopControls = await page.locator('.mesa1-office__points').boundingBox();
  await page.setViewportSize({ width: 1448, height: 1086 }); await page.waitForTimeout(900);
  const canvas = page.locator('canvas'); const bounds = await canvas.boundingBox();
  const position = { x: bounds.width * 0.34, y: bounds.height * 0.53 };
  await canvas.hover({ position });
  data.hoverCursor = await canvas.evaluate(node => getComputedStyle(node).cursor);
  const start = performance.now(); await canvas.click({ position });
  await page.getByRole('heading', { name: 'Comprender la solicitud', exact: true }).waitFor();
  data.physicalInboxClickMs = Math.round(performance.now() - start);
  await page.screenshot({ path: `${out}/physical-inbox-click.png`, fullPage: true });
  await page.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button').first().click();
  await page.getByRole('button', { name: 'La solicitud permite continuar' }).click();
  await page.getByRole('button', { name: 'Competencia parcial' }).click();
  await page.getByRole('button', { name: 'La información no está publicada' }).click();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.reload(); await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar Práctica' })).toBeVisible();
  data.practiceReloadReturnsToModeSelection = true;
  await page.screenshot({ path: `${out}/practice-reload.png`, fullPage: true });
} finally {
  writeFileSync(`${out}/probe.json`, JSON.stringify(data, null, 2));
  await context.close(); await browser.close();
}
