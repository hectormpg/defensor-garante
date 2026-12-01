import { expect, test } from '@playwright/test';
// @ts-ignore Node typings are not part of the browser application.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore Node typings are not part of the browser application.
import { execFileSync } from 'node:child_process';
import { evidencePath } from './helpers/evidence';
import { openOfficeStation } from './helpers/office-navigation';

for (const width of [1440, 1366, 390]) {
  test(`documentary Reception supports annotation, revision and the same result at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mesa1Seed=4242');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
    await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
    await openOfficeStation(page, 'Bandeja de solicitudes');
    const desk = page.locator('.golden-desk');
    const sheet = page.getByTestId('golden-reception-acting-sheet');
    const tasks = sheet.locator('.golden-desk__tasks');
    const form = sheet.locator('.mesa1-task__form');
    await expect(desk).toBeVisible();
    await expect(page.getByRole('tab')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Plumón', exact: true })).toHaveCount(0);
    await expect(page.locator('.mesa1-task__form .is-selected')).toHaveCount(0);
    await expect(page.locator('.mesa1-result__score')).toHaveCount(0);
    const review = page.getByRole('button', { name: 'Revisar y registrar', exact: true });
    if (width === 390) {
      await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
      await expect(review).toBeDisabled();
      await page.getByRole('button', { name: 'Solicitud', exact: true }).click();
    } else {
      await expect(review).toBeDisabled();
    }
    await page.screenshot({ path: evidencePath(`01-document-${width}.png`), fullPage: true });
    await page.screenshot({ path: evidencePath(`01a-viewport-${width}.png`) });

    // Native text selection plus a keyboard alternative use the same annotation tray.
    const passage = page.locator('.reception-document__narrative');
    await passage.dblclick({ position: { x: 60, y: 14 } });
    await expect(page.locator('.golden-annotations__selection')).toContainText('Fragmento seleccionado');
    await passage.evaluate((element) => {
      const range = document.createRange();
      range.setStart(element.firstChild!, 3); range.setEnd(element.firstChild!, 45);
      const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
    });
    await page.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Contrastar el alcance antes de valorar.');
    await page.getByLabel('Relacionar nota con valoración', { exact: true }).selectOption('0');
    await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
    await expect(page.getByLabel('Mi nota', { exact: true })).toHaveValue('Contrastar el alcance antes de valorar.');
    await page.getByRole('button', { name: 'Seleccionar párrafo de la solicitud', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Segunda lectura de la solicitud.');
    await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
    await expect(page.getByRole('list', { name: 'Mis anotaciones' }).locator(':scope > li')).toHaveCount(2);
    await page.screenshot({ path: evidencePath(`02-evidence-${width}.png`), fullPage: true });
    await page.getByRole('button', { name: /Volver al fragmento:/ }).first().click();
    await expect(passage).toBeFocused();
    if (width === 390) await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
    await tasks.getByRole('button', { name: /Información solicitada/ }).click();
    await form.getByRole('button', { name: 'Montos de remuneraciones pagadas' }).click();
    await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
    await tasks.getByRole('button', { name: /Aclaración/ }).click();
    await form.getByRole('button', { name: /La solicitud permite continuar/ }).click();
    await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
    await tasks.getByRole('button', { name: /Competencia/ }).click();
    await form.getByRole('button', { name: 'Competencia parcial' }).click();
    await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
    await tasks.getByRole('button', { name: /Publicación/ }).click();
    await form.getByRole('button', { name: 'La información no está publicada' }).click();
    await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
    await page.getByRole('button', { name: 'Volver a la oficina' }).click();
    await expect(page.locator('.mesa1-progress__step.is-complete')).toHaveCount(0);
    await openOfficeStation(page, 'Bandeja de solicitudes');
    if (width === 390) await page.getByRole('button', { name: 'Solicitud', exact: true }).click();
    await expect(page.getByLabel('Mi nota', { exact: true }).first()).toHaveValue('Contrastar el alcance antes de valorar.');
    await page.getByRole('button', { name: /Volver al fragmento:/ }).first().click();
    await expect(passage).toBeFocused();
    if (width === 390) await page.getByRole('button', { name: 'Hoja de actuación', exact: true }).click();
    await tasks.getByRole('button', { name: /Competencia/ }).click();
    await expect(form.getByRole('button', { name: 'Competencia parcial' })).toHaveAttribute('aria-pressed', 'true');
    for (const pattern of [/Información solicitada/, /Aclaración/, /Competencia/, /Publicación/]) {
      await tasks.getByRole('button', { name: pattern }).click();
      await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
    }
    await review.click();
    const dialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await expect(dialog).toContainText('Competencia parcial');
    await page.screenshot({ path: evidencePath(`03-review-${width}.png`), fullPage: true });
    await dialog.getByRole('button', { name: 'Editar competencia' }).click();
    await expect(form.getByRole('button', { name: 'Competencia parcial' })).toBeFocused();
    await form.getByRole('button', { name: 'Competencia completa' }).click();
    await form.getByRole('button', { name: 'Competencia parcial' }).click();
    await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
    await review.click();
    await page.keyboard.press('Escape');
    await expect(review).toBeFocused();
    await review.click();
    await dialog.getByRole('button', { name: 'Confirmar registro' }).click();
    await expect(desk.getByText('REGISTRADA', { exact: true })).toBeVisible();
    await expect(desk.getByText('Solo lectura', { exact: true })).toBeVisible();
    const previous = JSON.parse(readFileSync(`docs/audits/gate-8h1/before/result-${width === 390 ? 390 : 1440}.json`, 'utf8'));
    expect(previous.result).toContain('Sin calificación');
    await page.screenshot({ path: evidencePath(`04-registered-${width}.png`), fullPage: true });
    await page.getByRole('button', { name: 'Volver a la oficina' }).click();
    await expect(page.locator('.mesa1-progress__step.is-complete')).toContainText(['Recepción']);
    await expect(page.locator('.scene-shell__instruction[aria-live]')).toContainText('Turnado');
    await page.screenshot({ path: evidencePath(`05-office-${width}.png`), fullPage: true });
  });
}

for (const width of [1440, 390]) {
  test(`shared viewport preserves the previous Testado render at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // Render the immutable previous UI with the same initial viewport and unchanged engine.
    // The full-app before capture intentionally retains its original return/scroll state.
    const directory = test.info().outputPath('previous-ui');
    mkdirSync(directory, { recursive: true });
    const base = 'f919bc9d5efc6d83211c0c51f028747a911acfbc';
    const original = execFileSync('git', ['show', `${base}:src/features/testado/TestadoDesk.tsx`], { encoding: 'utf8' });
    writeFileSync(directory + '/TestadoDesk.tsx', original
      .replace("from './payroll'", "from '/src/features/testado/payroll'")
      .replace("from './state'", "from '/src/features/testado/state'")
      .replace('<strong>Familiarización documental.</strong> Este expediente es sintético; el registro documenta tus actuaciones', '<strong>Práctica de Testado.</strong> El registro documenta tus actuaciones en el expediente')
      .replace('Acuse de recibo digital · representación sintética', 'Acuse de recibo digital'));
    writeFileSync(directory + '/testado.css', execFileSync('git', ['show', `${base}:src/features/testado/testado.css`], { encoding: 'utf8' }));
    writeFileSync(directory + '/entry.tsx', "import {StrictMode} from 'react'; import {createRoot} from 'react-dom/client'; import {TestadoDesk} from './TestadoDesk'; createRoot(document.getElementById('root')!).render(<StrictMode><TestadoDesk onBack={()=>{}} /></StrictMode>);");
    writeFileSync(directory + '/index.html', '<!doctype html><html lang="es"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body><div id="root"></div><script type="module" src="./entry.tsx"></script></body></html>');
    const previousUrl = '/test-results' + directory.split('test-results')[1].replaceAll('\\', '/') + '/index.html';
    await page.goto(previousUrl);
    await expect(page.getByRole('heading', { name: /recibo de nómina/i })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    // Refit both renders after loading. Capture the actual viewport: fullPage
    // temporarily resizes it and retriggers Testado's resize-to-fit listener.
    await page.getByRole('button', { name: 'Ajustar a página', exact: true }).click();
    await expect.poll(() => page.locator('.payroll-document').evaluate(element => Number.parseFloat(getComputedStyle(element).zoom))).toBe(width === 390 ? 1 : 0.9);
    writeFileSync(test.info().outputPath('previous-geometry.json'), JSON.stringify(await page.locator('.payroll-document').evaluate(element => ({rect:element.getBoundingClientRect().toJSON(),zoom:getComputedStyle(element).zoom,animations:element.getAnimations().length,scale:(element as HTMLElement).style.getPropertyValue('--document-zoom')}))));
    const previous = await page.screenshot({ path: evidencePath(`testado-isolated-${width}.png`), animations: 'disabled' });
    await page.goto('/?mesa1Seed=4242');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
    await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
    await page.getByRole('button', { name: 'Práctica de Testado' }).click();
    await expect(page.getByRole('heading', { name: /recibo de nómina/i })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('button', { name: 'Ajustar a página', exact: true }).click();
    await expect.poll(() => page.locator('.payroll-document').evaluate(element => Number.parseFloat(getComputedStyle(element).zoom))).toBe(width === 390 ? 1 : 0.9);
    writeFileSync(test.info().outputPath('current-geometry.json'), JSON.stringify(await page.locator('.payroll-document').evaluate(element => ({rect:element.getBoundingClientRect().toJSON(),zoom:getComputedStyle(element).zoom,animations:element.getAnimations().length,scale:(element as HTMLElement).style.getPropertyValue('--document-zoom')}))));
    const current = await page.screenshot({ path: evidencePath(`testado-${width}.png`), animations: 'disabled' });
    const viewport = await page.locator('.document-stage').evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return { x: bounds.left + window.scrollX, y: bounds.top + window.scrollY, width: bounds.width, height: bounds.height };
    });
    const pixels = await page.evaluate(async ({ current, previous, viewport }) => {
      const decode = async (encoded: string) => {
        const image = new Image(); image.src = 'data:image/png;base64,' + encoded; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
        const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
        return { width: image.width, height: image.height, data: context.getImageData(0, 0, image.width, image.height).data };
      };
      const [a, b] = await Promise.all([decode(current), decode(previous)]);
      if (a.width !== b.width || a.height !== b.height) return { different: -1, viewportDifferent: -1, bounds: [], size: [a.width, a.height, b.width, b.height] };
      let different = 0; let viewportDifferent = 0; let left = a.width; let top = a.height; let right = 0; let bottom = 0;
      for (let index = 0; index < a.data.length; index += 4) if (a.data[index] !== b.data[index] || a.data[index+1] !== b.data[index+1] || a.data[index+2] !== b.data[index+2]) {
        different++; const x = (index / 4) % a.width; const y = Math.floor(index / 4 / a.width); left = Math.min(left,x); right = Math.max(right,x); top = Math.min(top,y); bottom = Math.max(bottom,y);
        if (x >= viewport.x && x < viewport.x + viewport.width && y >= viewport.y && y < viewport.y + viewport.height) viewportDifferent++;
      }
      return { different, viewportDifferent, bounds: [left,top,right,bottom], size: [a.width,a.height] };
    }, { current: current.toString('base64'), previous: previous.toString('base64'), viewport });
    expect(pixels.viewportDifferent, JSON.stringify(pixels)).toBe(0);
  });
}

test.describe('touch annotation without browser highlighting', () => {
  test.use({ hasTouch: true });
  test('keeps a navigable quotation on mobile without the Highlight API', async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(CSS, 'highlights', { configurable: true, value: undefined }); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?mesa1Seed=4242');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).tap();
    await page.getByRole('button', { name: 'Iniciar Práctica' }).tap();
    await openOfficeStation(page, 'Bandeja de solicitudes');
    await page.getByRole('button', { name: 'Seleccionar párrafo de la solicitud', exact: true }).tap();
    await page.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Lectura personal en móvil.');
    await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).tap();
    await expect(page.getByText(/No hay resaltado del navegador disponible/)).toBeVisible();
    await page.getByRole('button', { name: /Volver al fragmento:/ }).tap();
    await expect(page.locator('.reception-document__narrative')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: evidencePath('06-touch-fallback-390.png'), fullPage: true });
  });
});
