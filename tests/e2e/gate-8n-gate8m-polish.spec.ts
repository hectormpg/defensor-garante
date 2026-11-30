import { expect, test, type Locator, type Page } from '@playwright/test';
import { evidencePath } from './helpers/evidence';

async function chooseQuote(page: Page, quote: string): Promise<void> {
  const source = page.getByRole('textbox', { name: 'Texto completo de la solicitud' });
  await source.evaluate((element, text) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const start = node.textContent?.indexOf(text) ?? -1;
      if (start < 0) continue;
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + text.length);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
      return;
    }
    throw new Error(`No se encontró la cita de la solicitud: ${text}`);
  }, quote);
}

async function link(page: Page, field: string, quote: string): Promise<void> {
  const focus = page.getByRole('group', { name: 'Enfocar mesa de Recepción' });
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Solicitud' }).click();
  await chooseQuote(page, quote);
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Ficha' }).click();
  await page.getByLabel('Campo de ficha').selectOption(field);
  await page.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
}

async function enterReception(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Probar mesa documental experimental' }).click();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const desk = page.getByTestId('reception-evidence-workbench');
  await desk.getByRole('button', { name: 'Práctica' }).click();
  await expect(desk.getByTestId('reception-request-document')).toContainText('del 1 de enero al 31 de marzo de 2025');
}

async function prepareTurnadoPeriodMismatch(page: Page): Promise<Locator> {
  const desk = page.getByTestId('reception-evidence-workbench');
  await link(page, 'OBJECT', 'montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos');
  await link(page, 'PERIOD', 'el trimestre');
  await link(page, 'FORMAT', 'formato CSV a través de este portal');
  await expect(desk.getByTestId('reception-analysis-folder')).toContainText('el trimestre');
  await desk.getByRole('button', { name: 'Preparar decisión' }).click();
  const decision = desk.getByRole('region', { name: 'Herramienta de valoración' });
  const groups = await decision.getByRole('group').all();
  await groups[0].getByRole('button').first().click();
  await groups[1].getByRole('button').first().click();
  await groups[2].getByRole('button', { name: 'Aún no determinada' }).click();
  await groups[3].getByRole('button', { name: 'Aún no puedo determinarlo' }).click();
  await decision.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.getByRole('dialog', { name: 'Revisar y registrar' }).getByRole('button', { name: 'Confirmar registro' }).click();
  await desk.getByRole('button', { name: 'Volver a la oficina' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  return page.getByTestId('experimental-turnado-desk');
}

test('Reception mobile focus is operable by touch and keyboard at 320px without overlap or content loss', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 780 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    await enterReception(page);
    const desk = page.getByTestId('reception-evidence-workbench');
    const focus = desk.getByRole('group', { name: 'Enfocar mesa de Recepción' });
    const request = desk.getByTestId('reception-request-document');
    const folder = desk.getByTestId('reception-analysis-folder');
    await expect(request).toBeVisible();
    await expect(folder).toBeHidden();
    await page.screenshot({ path: evidencePath('01-recepcion-movil-inicial-320.png'), fullPage: true });
    const bounds = await Promise.all([
      desk.locator('.reception-workbench__mission-heading h2').boundingBox(),
      desk.locator('.reception-workbench__mission-count').boundingBox(),
    ]);
    expect(bounds[0] && bounds[1]).toBeTruthy();
    expect(bounds[0]!.x + bounds[0]!.width).toBeLessThanOrEqual(bounds[1]!.x);
    const scroll = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.width);
    const fileButton = focus.getByRole('button', { name: 'Ficha' });
    await fileButton.focus();
    await page.keyboard.press('Enter');
    await expect(fileButton).toHaveAttribute('aria-pressed', 'true');
    await expect(folder).toBeVisible();
    await expect(folder).toContainText('Ficha de análisis del expediente');
    await expect(request).toBeHidden();
    await page.screenshot({ path: evidencePath('02-recepcion-movil-ficha-320.png'), fullPage: true });
    const requestButton = focus.getByRole('button', { name: 'Solicitud' });
    const box = await requestButton.boundingBox();
    expect(box).toBeTruthy();
    await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(request).toBeVisible();
    await expect(request).toContainText('del 1 de enero al 31 de marzo de 2025');
    await expect(folder).toBeHidden();
  } finally {
    await context.close();
  }
});

test('period mismatch remains literal and is compared as sourced evidence in document and review', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterReception(page);
  await page.screenshot({ path: evidencePath('03-recepcion-desktop-inicial.png'), fullPage: true });
  const turnado = await prepareTurnadoPeriodMismatch(page);
  await expect(turnado.getByTestId('experimental-turnado-document')).toContainText('el trimestre');
  await expect(turnado.getByTestId('experimental-turnado-document')).toContainText('«el trimestre»');
  await expect(turnado.getByTestId('experimental-turnado-document')).toContainText('Solicitud original');
  await expect(turnado.getByTestId('experimental-turnado-document')).toContainText('Ficha registrada en Recepción');
  const card = turnado.locator('.experimental-turnado__area-card').first();
  await card.locator('summary').click();
  const label = (await card.locator('summary strong').innerText()).trim();
  await card.getByRole('button', { name: new RegExp(`Asignar área: ${label}`) }).click();
  await turnado.getByRole('button', { name: 'Revisar y registrar turno' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toContainText('Solicitud original');
  await expect(review).toContainText('«del 1 de enero al 31 de marzo de 2025»');
  await expect(review).toContainText('Ficha registrada en Recepción');
  await expect(review).toContainText('«el trimestre»');
  await expect(review).toContainText('Esta observación no es una calificación jurídica.');
  await expect(review).toContainText('Procedencia: Solicitud ficticia · Práctica');
  await page.screenshot({ path: evidencePath('04-turnado-desktop-revision-periodo.png') });
  await review.getByRole('button', { name: 'Editar asignaciones' }).click();
  await expect(turnado.getByTestId('experimental-turnado-document')).toContainText('el trimestre');
});

test('mobile Turnado review keeps both sourced periods readable before registration', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    await enterReception(page);
    const turnado = await prepareTurnadoPeriodMismatch(page);
    const focus = turnado.getByRole('group', { name: 'Enfocar mesa de Turnado' });
    await focus.getByRole('button', { name: 'Herramientas' }).click();
    const card = turnado.locator('.experimental-turnado__area-card').first();
    await card.locator('summary').click();
    const label = (await card.locator('summary strong').innerText()).trim();
    await card.getByRole('button', { name: new RegExp(`Asignar área: ${label}`) }).click();
    await turnado.getByRole('button', { name: 'Revisar y registrar turno' }).click();
    const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
    await expect(review).toContainText('Solicitud original');
    await expect(review).toContainText('«del 1 de enero al 31 de marzo de 2025»');
    await expect(review).toContainText('Ficha registrada en Recepción');
    await expect(review).toContainText('«el trimestre»');
    const viewport = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.width);
    await page.screenshot({ path: evidencePath('05-turnado-movil-revision-periodo-390.png') });
  } finally {
    await context.close();
  }
});
