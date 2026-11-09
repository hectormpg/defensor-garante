import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { runManaged } from '../../../scripts/e2e-runner.mjs';

const base = 'f919bc9d5efc6d83211c0c51f028747a911acfbc';
if (execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== base) throw new Error('Capture the unchanged Gate 8G.1 product before implementation.');
if (!process.argv.includes('--capture')) {
  const result = await runManaged({ serverArgs: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '{port}', '--strictPort'], testArgs: [process.argv[1], '--capture'] });
  process.exitCode = result.code;
} else {
  const directory = 'docs/audits/gate-8h1/before';
  mkdirSync(directory, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
      await page.goto(`http://127.0.0.1:${process.env.PLAYWRIGHT_PORT}/?mesa1Seed=4242`);
      await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
      await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
      await page.getByRole('button', { name: 'Bandeja de solicitudes', exact: true }).click();
      await page.getByRole('button', { name: 'Abrir actividad' }).click();
      await page.screenshot({ path: `${directory}/reception-${width}.png`, fullPage: true });
      await page.getByRole('button', { name: 'Montos de remuneraciones pagadas' }).click();
      await page.getByRole('button', { name: /La solicitud permite continuar/ }).click();
      await page.getByRole('button', { name: 'Competencia parcial' }).click();
      await page.getByRole('button', { name: 'La información no está publicada' }).click();
      await page.screenshot({ path: `${directory}/draft-${width}.png`, fullPage: true });
      await page.getByRole('button', { name: 'Registrar decisión' }).click();
      await page.getByRole('heading', { name: 'Decisión registrada', exact: true }).waitFor();
      const result = await page.locator('.mesa1-task').innerText();
      writeFileSync(`${directory}/result-${width}.json`, JSON.stringify({ baseHead: base, selected: { requestedInformation: 'Montos de remuneraciones pagadas', clarification: 'REQUEST_SUFFICIENT', competence: 'PARTIAL', publication: 'NO' }, result }, null, 2) + '\n');
      await page.screenshot({ path: `${directory}/registered-${width}.png`, fullPage: true });
      await page.getByRole('button', { name: 'Volver al diorama' }).click();
      await page.getByRole('button', { name: 'Abrir ejercicio sintético de Testado' }).click();
      await page.getByRole('heading', { name: /recibo de nómina/i }).waitFor();
      await page.screenshot({ path: `${directory}/testado-${width}.png`, fullPage: true });
      await page.close();
    }
  } finally { await browser.close(); }
}
