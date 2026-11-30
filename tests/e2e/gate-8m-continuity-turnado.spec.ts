import { expect, test, type Locator, type Page } from '@playwright/test';
import { evidencePath } from './helpers/evidence';

async function selectQuote(page: Page, quote: string): Promise<void> {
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
    throw new Error(`Quote not present in request: ${text}`);
  }, quote);
}

async function associate(page: Page, field: string, quote: string): Promise<void> {
  const focus = page.getByRole('group', { name: 'Enfocar mesa de Recepción' });
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Solicitud' }).click();
  await selectQuote(page, quote);
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Ficha' }).click();
  await page.getByLabel('Campo de ficha').selectOption(field);
  await page.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
}

async function tap(page: Page, target: Locator): Promise<void> {
  await target.scrollIntoViewIfNeeded();
  const bounds = await target.boundingBox();
  if (!bounds) throw new Error('Touch target is not visible');
  await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
}

async function registerReceptionAndOpenTurnado(page: Page, viewportLabel: 'escritorio' | 'movil'): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Probar mesa documental experimental' }).click();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

  const reception = page.getByTestId('reception-evidence-workbench');
  await reception.getByRole('button', { name: 'Práctica' }).click();
  await associate(page, 'OBJECT', 'montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos');
  await associate(page, 'PERIOD', 'el trimestre');
  await associate(page, 'FORMAT', 'formato CSV a través de este portal');
  const receptionFocus = reception.getByRole('group', { name: 'Enfocar mesa de Recepción' });
  if (await receptionFocus.isVisible()) await receptionFocus.getByRole('button', { name: 'Ficha' }).click();
  await reception.getByRole('button', { name: 'Preparar decisión' }).click();
  const decisionTool = reception.getByRole('region', { name: 'Herramienta de valoración' });
  const groups = await decisionTool.getByRole('group').all();
  await groups[0].getByRole('button').first().click();
  await groups[1].getByRole('button').first().click();
  await groups[2].getByRole('button', { name: 'Aún no determinada' }).click();
  await groups[3].getByRole('button', { name: 'Aún no puedo determinarlo' }).click();
  await decisionTool.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.getByRole('dialog', { name: 'Revisar y registrar' }).getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(reception.getByRole('region', { name: 'Actuación de Recepción registrada' })).toContainText('Ficha incorporada al expediente');
  await page.screenshot({ path: evidencePath(`01-recepcion-2.5d-${viewportLabel}.png`), fullPage: true });
  await reception.getByRole('button', { name: 'Volver a la oficina' }).click();

  const hud = page.getByTestId('office-navigation-hud');
  const turnadoStation = hud.getByRole('button', { name: 'Turnado' });
  await expect(page.getByTestId('intro-route-status')).toContainText('Recepción registrada');
  await expect(page.getByTestId('intro-route-status')).toContainText('Turnado es la siguiente actividad disponible');
  await expect(turnadoStation).toHaveAttribute('data-availability', 'available');
  await expect(turnadoStation).toHaveAttribute('aria-pressed', 'true');
  if (viewportLabel === 'escritorio') {
    const officeCanvas = page.locator('.mesa1-office canvas');
    await expect(officeCanvas).toBeVisible();
    await expect.poll(() => officeCanvas.evaluate(canvas => (canvas as HTMLCanvasElement).width > 0 && (canvas as HTMLCanvasElement).height > 0)).toBe(true);
  }
  await page.screenshot({ path: evidencePath(`02-oficina-turnado-siguiente-${viewportLabel}.png`), fullPage: true });
  await hud.getByRole('button', { name: 'Abrir actividad' }).click();
}

async function completeTurnado(page: Page, screenshotPrefix: string, mobile = false): Promise<void> {
  const desk = page.getByTestId('experimental-turnado-desk');
  await expect(desk).toBeVisible();
  const mission = desk.getByRole('region', { name: 'Misión de Turnado' });
  await expect(mission).toContainText('Qué debes hacer');
  await expect(mission).toContainText('Por qué importa');
  await expect(mission.getByTestId('turnado-next-action')).toContainText('Consulta una carpeta');

  const receivedFile = desk.getByRole('region', { name: 'Expediente recibido desde Recepción' });
  await expect(receivedFile).toContainText('el trimestre');
  await expect(receivedFile).toContainText('Procedencia: Solicitud ficticia · Práctica');
  await expect(desk.getByRole('region', { name: 'Cuestiones pendientes de investigación' })).toContainText('Pendiente de fuente verificada');
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText('el trimestre');

  if (mobile) {
    const focus = desk.getByRole('group', { name: 'Enfocar mesa de Turnado' });
    const viewport = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.width);
    await expect(focus.getByRole('button', { name: 'Expediente' })).toHaveAttribute('aria-pressed', 'true');
    await page.screenshot({ path: evidencePath('06-turnado-movil-expediente.png'), fullPage: true });
    await tap(page, focus.getByRole('button', { name: 'Documento' }));
    await expect(desk.getByTestId('experimental-turnado-document')).toBeVisible();
    expect((await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }))).scrollWidth).toBeLessThanOrEqual(390);
    await page.screenshot({ path: evidencePath('07-turnado-movil-documento.png'), fullPage: true });
    await tap(page, focus.getByRole('button', { name: 'Herramientas' }));
  } else {
    await page.screenshot({ path: evidencePath('03-turnado-escritorio.png'), fullPage: true });
  }

  const directory = desk.locator('.experimental-turnado__directory');
  const firstCard = directory.locator('.experimental-turnado__area-card').first();
  if (mobile) await tap(page, firstCard.locator('summary'));
  else await firstCard.locator('summary').click();
  await expect(firstCard.getByText('Material ficticio del ejercicio')).toBeVisible();
  await expect(firstCard).toContainText('Posible relación con la solicitud');
  await expect(firstCard).toContainText('No describe atribuciones reales ni confirma que estos documentos existan.');
  const areaName = (await firstCard.locator('summary strong').innerText()).trim();
  if (mobile) await tap(page, firstCard.getByRole('button', { name: new RegExp(`Asignar área: ${areaName}`) }));
  else await firstCard.getByRole('button', { name: new RegExp(`Asignar área: ${areaName}`) }).click();
  await expect(desk.getByRole('region', { name: 'Bandeja de asignaciones' })).toContainText(areaName);
  await expect(desk.getByTestId('experimental-turnado-document').getByTestId('experimental-turnado-instruction')).toContainText(areaName);
  await expect(mission.getByTestId('turnado-next-action')).toContainText('Revisa el documento');

  if (mobile) {
    const focus = desk.getByRole('group', { name: 'Enfocar mesa de Turnado' });
    await page.screenshot({ path: evidencePath('08-turnado-movil-herramientas.png'), fullPage: true });
    await tap(page, focus.getByRole('button', { name: 'Documento' }));
    await expect(desk.getByTestId('experimental-turnado-document')).toContainText(areaName);
    await page.screenshot({ path: evidencePath('08a-turnado-movil-documento-asignado.png'), fullPage: true });
    await tap(page, focus.getByRole('button', { name: 'Herramientas' }));
  } else {
    await page.screenshot({ path: evidencePath('04-turnado-escritorio-asignado.png'), fullPage: true });
  }

  await desk.getByRole('button', { name: 'Revisar y registrar turno' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toContainText(areaName);
  await expect(review).toContainText('el trimestre');
  await expect(review).toContainText('Procedencia: Solicitud ficticia · Práctica');
  await expect(review).toContainText('Observación didáctica de integridad textual');
  if (mobile) {
    expect((await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }))).scrollWidth).toBeLessThanOrEqual(390);
    await page.screenshot({ path: evidencePath('09-turnado-movil-revision.png') });
  }
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(desk.getByRole('region', { name: 'Documento de Turnado registrado' })).toContainText('Actuación incorporada al expediente de práctica');
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText('Estado: Registrado · solo lectura');
  await expect(desk.getByRole('region', { name: 'Asignaciones registradas' })).toContainText(areaName);
  await expect(desk.getByRole('button', { name: new RegExp(`Registrada: ${areaName}`) })).toBeDisabled();
  await expect(desk.getByTestId('experimental-turnado-document').getByTestId('experimental-turnado-instruction')).toContainText(areaName);
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText('el trimestre');
  await page.screenshot({ path: evidencePath(`${screenshotPrefix}-turnado-registrado.png`), fullPage: true, animations: 'disabled' });
  if (mobile) {
    const focus = desk.getByRole('group', { name: 'Enfocar mesa de Turnado' });
    await tap(page, focus.getByRole('button', { name: 'Documento' }));
    await expect(desk.getByTestId('experimental-turnado-document')).toContainText('Estado: Registrado · solo lectura');
    await page.screenshot({ path: evidencePath('11-turnado-movil-documento-registrado.png'), fullPage: true });
  }
}

test('desktop playthrough registers Reception, returns to the 3D office and records Turnado', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await registerReceptionAndOpenTurnado(page, 'escritorio');
  await completeTurnado(page, '05', false);
});

test('mobile playthrough registers Reception, returns to the 3D office and records Turnado', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    await registerReceptionAndOpenTurnado(page, 'movil');
    await completeTurnado(page, '10', true);
  } finally {
    await context.close();
  }
});
