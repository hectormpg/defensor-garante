import { expect, test } from '@playwright/test';
import { evidencePath } from './helpers/evidence';

async function openExperimentalWorkbench(page: import('@playwright/test').Page) {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Probar mesa documental experimental' }).click();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  return page.getByTestId('reception-evidence-workbench');
}

async function selectQuote(page: import('@playwright/test').Page, quote: string): Promise<void> {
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
      element.focus();
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
      return;
    }
    throw new Error(`Quote not present in source: ${text}`);
  }, quote);
}


async function selectQuoteWithMouse(page: import('@playwright/test').Page, quote: string): Promise<void> {
  const source = page.getByRole('textbox', { name: 'Texto completo de la solicitud' });
  await source.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const points = await source.evaluate((element, text) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const start = node.textContent?.indexOf(text) ?? -1;
      if (start < 0) continue;
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + text.length);
      const lines = Array.from(range.getClientRects()).map(rect => ({ left: rect.left, right: rect.right, y: rect.top + rect.height / 2 }));
      return { start: { x: lines[0].left + 1, y: lines[0].y }, lines };
    }
    throw new Error(`Quote not present in source: ${text}`);
  }, quote);
  await page.mouse.move(points.start.x, points.start.y);
  await page.mouse.down();
  for (const line of points.lines) await page.mouse.move(line.right - 1, line.y, { steps: 5 });
  await page.mouse.up();
}

async function associate(page: import('@playwright/test').Page, field: string, quote: string): Promise<void> {
  const focus = page.getByRole('group', { name: 'Enfocar mesa de Recepción' });
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Solicitud' }).click();
  await selectQuote(page, quote);
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Ficha' }).click();
  await page.getByLabel('Campo de ficha').selectOption(field);
  await page.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
}

test('Familiarización guides extraction and lets the player correct an identification', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await openExperimentalWorkbench(page);
  await expect(scene).toBeVisible();
  const mission = scene.getByRole('region', { name: 'Misión de Recepción' });
  await expect(mission).toContainText('Qué debes hacer');
  await expect(mission).toContainText('Por qué importa');
  await expect(mission.getByTestId('reception-next-action')).toContainText('Examina la solicitud y localiza el Objeto.');
  await expect(mission.getByTestId('reception-progress-label')).toContainText('0 de 3 fragmentos');
  const deskSurface = scene.getByTestId('reception-desk-surface');
  await expect(deskSurface).toBeVisible();
  const documentLayers = await deskSurface.getByRole('region', { name: 'Solicitud recibida' }).evaluate(element => getComputedStyle(element, '::before').content);
  await expect(documentLayers).not.toBe('none');
  await expect(scene.getByRole('button', { name: 'Familiarización', pressed: true })).toBeVisible();
  await expect(scene.getByRole('button', { name: 'Práctica' })).toBeVisible();
  const source = scene.getByRole('textbox', { name: 'Texto completo de la solicitud' });
  await expect(source).toContainText('1 de enero');
  await expect(source).toContainText('CSV');
  await expect(scene.getByRole('button', { name: /Objeto:|Periodo:|Modalidad:/ })).toHaveCount(0);
  await expect(scene.getByRole('button', { name: 'Vincular fragmento a la ficha' })).toBeDisabled();
  await expect(scene.getByRole('status', { name: 'Ayuda progresiva' })).toContainText('Objeto');
  await expect(scene.getByRole('region', { name: 'Retroalimentación final del ejercicio' })).toHaveCount(0);
  await page.screenshot({ path: evidencePath('00-familiarizacion-inicial.png'), fullPage: true });

  const objectQuote = 'montos de remuneraciones pagadas';
  await selectQuoteWithMouse(page, objectQuote);
  await expect(scene.getByTestId('selected-fragment')).toHaveText(objectQuote);
  await scene.getByRole('heading', { name: 'Solicitud breve' }).evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
  });
  await expect(scene.getByTestId('selected-fragment')).toHaveText('Selecciona texto en la solicitud');
  await expect(scene.getByRole('button', { name: 'Vincular fragmento a la ficha' })).toBeDisabled();
  await selectQuoteWithMouse(page, objectQuote);
  await expect(scene.getByTestId('selected-fragment')).toHaveText(objectQuote);
  await scene.getByLabel('Campo de ficha').selectOption('OBJECT');
  await scene.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
  const sheet = scene.getByRole('list', { name: 'Ficha de análisis del expediente' });
  await expect(sheet.getByRole('listitem').filter({ hasText: 'Objeto' })).toContainText(objectQuote);
  await expect(sheet.getByRole('listitem').filter({ hasText: 'Objeto' })).toContainText('Solicitud ficticia · Familiarización');
  await expect(mission.getByTestId('reception-progress-label')).toContainText('1 de 3 fragmentos');
  await expect(mission.getByTestId('reception-next-action')).toContainText('Examina la solicitud y localiza el Periodo.');
  await expect(scene.getByRole('status', { name: 'Ayuda progresiva' })).toContainText('periodo');
  await page.screenshot({ path: evidencePath('01-extraccion-con-procedencia.png'), fullPage: true });

  const wrongPeriod = 'mi carpeta de trabajo es azul';
  await associate(page, 'PERIOD', wrongPeriod);
  await expect(scene.getByRole('region', { name: 'Retroalimentación final del ejercicio' })).toHaveCount(0);
  const periodRow = sheet.getByRole('listitem').filter({ hasText: 'Periodo' });
  await expect(periodRow).toContainText(wrongPeriod);
  await expect(sheet.getByRole('listitem').filter({ hasText: 'Periodo' })).toHaveCount(1);
  await expect(scene.getByRole('status', { name: 'Ayuda progresiva' })).toContainText('formato');
  await associate(page, 'FORMAT', 'en formato CSV mediante el portal');
  const feedback = scene.getByRole('region', { name: 'Retroalimentación final del ejercicio' });
  await expect(feedback).toContainText('Objeto: Tu fragmento recoge');
  await expect(feedback).toContainText('Periodo: Compara tu cita con «del 1 de enero al 31 de marzo de 2025»');
  await expect(feedback).toContainText('Modalidad: Tu fragmento recoge');
  await expect(scene.getByRole('status', { name: 'Ayuda progresiva' })).toHaveCount(0);
  await page.screenshot({ path: evidencePath('08-retroalimentacion-tras-error.png'), fullPage: true });
  await periodRow.getByRole('button', { name: 'Rectificar Periodo' }).click();
  await expect(scene.getByLabel('Campo de ficha')).toHaveValue('PERIOD');
  await associate(page, 'PERIOD', 'del 1 de enero al 31 de marzo de 2025');
  await expect(periodRow).toContainText('del 1 de enero al 31 de marzo de 2025');
  await expect(periodRow).not.toContainText(wrongPeriod);
  await expect(feedback).toContainText('Periodo: Tu fragmento recoge');
  await page.screenshot({ path: evidencePath('02-ficha-corregida.png'), fullPage: true });
});

test('Practice distinguishes request facts from accessory text and carries the current evidence into the record', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  const scene = await openExperimentalWorkbench(page);
  await scene.getByRole('button', { name: 'Práctica' }).click();
  const source = scene.getByRole('textbox', { name: 'Texto completo de la solicitud' });
  await expect(source).toContainText('ficticio Municipio de Loma Clara');
  await expect(source).toContainText('simulado@example.invalid');
  await expect(source).toContainText('preferencia de presentación');
  await expect(source).toContainText('preferencia de notificación');
  await expect(source).not.toContainText('año anterior');
  await expect(source).toContainText('no amplían el objeto ni el periodo');
  await expect(scene.getByRole('status', { name: 'Ayuda progresiva' })).toHaveCount(0);
  await expect(scene.getByRole('region', { name: 'Datos pendientes de fuente' })).toContainText('Pendiente de fuente verificada');
  await page.screenshot({ path: evidencePath('03-practica-documento-completo.png'), fullPage: true });

  const objectQuote = 'montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos';
  const periodQuote = 'del 1 de enero al 31 de marzo de 2025';
  const modalityQuote = 'formato CSV a través de este portal';
  const wrongObject = 'nombre del archivo incluyera el trimestre';
  await associate(page, 'OBJECT', wrongObject);
  const sheet = scene.getByRole('list', { name: 'Ficha de análisis del expediente' });
  const objectRow = sheet.getByRole('listitem').filter({ hasText: 'Objeto' });
  await expect(objectRow).toContainText(wrongObject);
  await page.screenshot({ path: evidencePath('04-practica-extraccion-por-corregir.png'), fullPage: true });
  await objectRow.getByRole('button', { name: 'Rectificar Objeto' }).click();
  await associate(page, 'OBJECT', objectQuote);
  await expect(objectRow).toContainText(objectQuote);
  await expect(objectRow).not.toContainText(wrongObject);
  await associate(page, 'PERIOD', periodQuote);
  await associate(page, 'FORMAT', modalityQuote);
  await expect(sheet).toContainText(objectQuote);
  await expect(sheet).toContainText(periodQuote);
  await expect(sheet).toContainText(modalityQuote);
  const mission = scene.getByRole('region', { name: 'Misión de Recepción' });
  await expect(mission.getByTestId('reception-progress-label')).toContainText('3 de 3 fragmentos');
  await expect(mission.getByTestId('reception-next-action')).toContainText('Abre Preparar decisión');
  await page.screenshot({ path: evidencePath('05-ficha-practica.png'), fullPage: true });

  await scene.getByRole('button', { name: 'Preparar decisión' }).click();
  await expect(mission.getByTestId('reception-next-action')).toContainText('Prepara tus valoraciones');
  const decisionTool = scene.getByRole('region', { name: 'Herramienta de valoración' });
  await expect(decisionTool.getByRole('region', { name: 'Evidencia que respalda esta actuación' })).toContainText(objectQuote);
  await expect(decisionTool.getByRole('region', { name: 'Evidencia que respalda esta actuación' })).toContainText(periodQuote);
  await expect(decisionTool.getByRole('button', { name: 'Solicitar pista' })).toHaveCount(0);
  const decisionGroups = await decisionTool.getByRole('group').all();
  await decisionGroups[0].getByRole('button').first().click();
  await decisionGroups[1].getByRole('button').first().click();
  await decisionGroups[2].getByRole('button', { name: 'Aún no determinada' }).click();
  await decisionGroups[3].getByRole('button', { name: 'Aún no puedo determinarlo' }).click();
  await decisionTool.getByRole('button', { name: 'Registrar decisión' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toBeVisible();
  const reviewEvidence = review.getByRole('region', { name: 'Referencias documentales de Recepción' });
  await expect(reviewEvidence).toContainText(objectQuote);
  await expect(reviewEvidence).toContainText(periodQuote);
  await expect(reviewEvidence).toContainText(modalityQuote);
  await expect(reviewEvidence).toContainText('Procedencia: Solicitud ficticia · Práctica');
  await expect(review).toContainText('Al confirmar, las decisiones elegidas quedarán registradas y la actuación pasará a solo lectura.');
  await page.screenshot({ path: evidencePath('08-revision-desktop.png') });
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  const record = scene.getByRole('region', { name: 'Actuación de Recepción registrada' });
  await expect(scene.getByRole('region', { name: 'Misión de Recepción' })).toContainText('Actuación incorporada al expediente');
  await expect(record).toContainText(objectQuote);
  await expect(record).not.toContainText(wrongObject);
  await expect(record).toContainText(periodQuote);
  await expect(record).toContainText(modalityQuote);
  await expect(record).toContainText('Solicitud ficticia · Práctica');
  await expect(record).toContainText('Decisión de Práctica · selección de la persona');
  await expect(record).toContainText('Aún no determinada');
  await expect(record.getByRole('region', { name: 'Fuentes pendientes en la actuación' })).toContainText('Pendiente de fuente verificada');
  await page.screenshot({ path: evidencePath('06-expediente-registrado.png'), fullPage: true });
  await scene.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Recepción registrada' })).toContainText('Turnado');
});


test('Practice level and sourced evidence survive leaving and reopening Reception', async ({ page }) => {
  const scene = await openExperimentalWorkbench(page);
  await scene.getByRole('button', { name: 'Práctica' }).click();
  const quote = 'montos brutos de remuneraciones pagadas';
  await associate(page, 'OBJECT', quote);
  await scene.getByRole('button', { name: 'Volver a la oficina' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const reopened = page.getByTestId('reception-evidence-workbench');
  await expect(reopened.getByRole('button', { name: 'Práctica', pressed: true })).toBeVisible();
  await expect(reopened.getByRole('textbox', { name: 'Texto completo de la solicitud' })).toContainText('ficticio Municipio de Loma Clara');
  await expect(reopened.getByRole('list', { name: 'Ficha de análisis del expediente' }).getByRole('listitem').filter({ hasText: 'Objeto' })).toContainText(quote);
  await expect(reopened.getByRole('list', { name: 'Ficha de análisis del expediente' })).toContainText('Solicitud ficticia · Práctica');
});

test('keyboard selection can create evidence without answer highlights', async ({ page }) => {
  const scene = await openExperimentalWorkbench(page);
  const source = scene.getByRole('textbox', { name: 'Texto completo de la solicitud' });
  const quote = 'montos de remuneraciones pagadas';
  await source.focus();
  await page.keyboard.press('Control+Home');
  const index = await source.evaluate((element, text) => element.textContent?.indexOf(text) ?? -1, quote);
  for (let i = 0; i < index; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.down('Shift');
  for (let i = 0; i < quote.length; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.up('Shift');
  await expect(scene.getByTestId('selected-fragment')).toHaveText(quote);
  const originalDocument = await source.innerText();
  await page.keyboard.press('Backspace');
  await expect(source).toHaveText(originalDocument);
  await page.keyboard.press('Delete');
  await expect(source).toHaveText(originalDocument);
  await selectQuote(page, quote);
  await page.keyboard.press('Control+x');
  await expect(source).toHaveText(originalDocument);
  await source.evaluate(element => {
    const input = element as HTMLDivElement;
    input.innerHTML = '<p>Texto alterado externamente</p>';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: 'Texto alterado externamente' }));
  });
  await expect(source).toHaveText(originalDocument);
  await selectQuote(page, quote);
  await scene.getByLabel('Campo de ficha').selectOption('OBJECT');
  await scene.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
  await expect(scene.getByRole('list', { name: 'Ficha de análisis del expediente' })).toContainText(quote);
});

test('touch users can associate a selected fragment', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const scene = await openExperimentalWorkbench(page);
    const mission = scene.getByRole('region', { name: 'Misión de Recepción' });
    await expect(mission).toBeInViewport();
    const pageWidth = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(pageWidth.content).toBeLessThanOrEqual(pageWidth.viewport);
    const quote = 'montos de remuneraciones pagadas';
    await selectQuote(page, quote);
    await scene.getByRole('group', { name: 'Enfocar mesa de Recepción' }).getByRole('button', { name: 'Ficha' }).click();
    await scene.getByLabel('Campo de ficha').selectOption('OBJECT');
    const associateButton = scene.getByRole('button', { name: 'Vincular fragmento a la ficha' });
    await associateButton.scrollIntoViewIfNeeded();
    const box = await associateButton.boundingBox();
    if (!box) throw new Error('Association control is not visible');
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(scene.getByRole('list', { name: 'Ficha de análisis del expediente' })).toContainText(quote);
    await page.screenshot({ path: evidencePath('07-familiarizacion-movil.png'), fullPage: true });
  } finally {
    await context.close();
  }
});

test('mobile Reception carries the mission through documentary review and registration', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const scene = await openExperimentalWorkbench(page);
    await scene.getByRole('button', { name: 'Práctica' }).click();
    const mission = scene.getByRole('region', { name: 'Misión de Recepción' });
    const pageWidth = async () => page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect((await pageWidth()).content).toBeLessThanOrEqual((await pageWidth()).viewport);
    await associate(page, 'OBJECT', 'montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos');
    await associate(page, 'PERIOD', 'del 1 de enero al 31 de marzo de 2025');
    await associate(page, 'FORMAT', 'formato CSV a través de este portal');
    await scene.getByRole('button', { name: 'Preparar decisión' }).click();
    const decisionTool = scene.getByRole('region', { name: 'Herramienta de valoración' });
    const decisionGroups = await decisionTool.getByRole('group').all();
    await decisionGroups[0].getByRole('button').first().click();
    await decisionGroups[1].getByRole('button').first().click();
    await decisionGroups[2].getByRole('button', { name: 'Aún no determinada' }).click();
    await decisionGroups[3].getByRole('button', { name: 'Aún no puedo determinarlo' }).click();
    await decisionTool.getByRole('button', { name: 'Registrar decisión' }).click();
    const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
    const references = review.getByRole('region', { name: 'Referencias documentales de Recepción' });
    await expect(references).toContainText('del 1 de enero al 31 de marzo de 2025');
    await expect(references).toContainText('Procedencia: Solicitud ficticia · Práctica');
    expect((await pageWidth()).content).toBeLessThanOrEqual((await pageWidth()).viewport);
    await page.screenshot({ path: evidencePath('09-revision-movil.png') });
    await references.scrollIntoViewIfNeeded();
    await page.screenshot({ path: evidencePath('10-revision-movil-referencias.png') });
    await review.evaluate(element => { element.scrollTop = element.scrollHeight; });
    await page.screenshot({ path: evidencePath('12-revision-movil-confirmacion.png') });
    await review.getByRole('button', { name: 'Confirmar registro' }).click();
    const registeredRecord = scene.getByRole('region', { name: 'Actuación de Recepción registrada' });
    await expect(registeredRecord).toBeVisible();
    await expect(mission.getByTestId('reception-next-action')).toContainText('Actuación incorporada al expediente');
    expect((await pageWidth()).content).toBeLessThanOrEqual((await pageWidth()).viewport);
    await registeredRecord.scrollIntoViewIfNeeded();
    await page.screenshot({ path: evidencePath('11-registro-movil.png') });
  } finally {
    await context.close();
  }
});
