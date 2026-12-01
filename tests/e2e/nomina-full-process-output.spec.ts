import { expect, test, type Locator, type Page } from '@playwright/test';
import { reserveEvidenceDirectory, writeSha256Manifest } from '../../scripts/evidence-artifacts.mjs';

declare const process: { readonly env: Readonly<Record<string, string | undefined>> };

let evidencePath: string | null = null;
const captureEnabled = process.env.GATE8O_EVIDENCE_CAPTURE === '1' || Boolean(process.env.GATE8O_EVIDENCE_RUN_ID);
test.beforeAll(() => {
  if (!captureEnabled) return;
  evidencePath = reserveEvidenceDirectory(
    'docs/audits/gate-8o-output/evidence',
    process.env.GATE8O_EVIDENCE_RUN_ID,
  );
});
test.afterAll(() => { if (evidencePath) writeSha256Manifest(evidencePath); });
const capturePath = (name: string): string => (evidencePath ? `${evidencePath}/${name}` : test.info().outputPath('evidence', name));
const objectQuote = 'importes brutos de remuneración ordinaria pagados al personal adscrito a la Coordinación ficticia de Servicios Comunitarios';
const periodQuote = 'del 1 de marzo al 30 de abril de 2025';
const modalityQuote = 'archivo CSV mediante el portal simulado';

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
    throw new Error(`Quote not present in the synthetic request: ${text}`);
  }, quote);
}

async function associateReceptionCitation(page: Page, field: string, quote: string): Promise<void> {
  const desk = page.getByTestId('reception-evidence-workbench');
  const focus = desk.getByRole('group', { name: 'Enfocar mesa de Recepción' });
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Solicitud' }).click();
  await selectQuote(page, quote);
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Ficha' }).click();
  await page.getByLabel('Campo de ficha').selectOption(field);
  await page.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
}

async function tap(page: Page, locator: Locator): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Expected touch target to be visible');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function enterMission(page: Page): Promise<Locator> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Abrir expediente de nómina' }).click();
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const reception = page.getByTestId('reception-evidence-workbench');
  await expect(reception).toBeVisible();
  await expect(reception.getByRole('button', { name: 'Práctica', pressed: true })).toBeVisible();
  await expect(reception.getByRole('textbox', { name: 'Texto completo de la solicitud' })).toContainText('Municipio ficticio de Arroyo Claro');
  await expect(reception).not.toContainText('PAGOS-ENSAYO-01');
  const focus = reception.getByRole('group', { name: 'Enfocar mesa de Recepción' });
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Ficha' }).click();
  await expect(reception.getByRole('region', { name: 'Datos pendientes de fuente' })).toContainText('Pendiente de fuente verificada');
  if (await focus.isVisible()) await focus.getByRole('button', { name: 'Solicitud' }).click();
  return reception;
}

async function registerReception(page: Page, reception: Locator, viewport: 'desktop' | 'mobile', evidenceViewport: string = viewport): Promise<void> {
  await associateReceptionCitation(page, 'OBJECT', objectQuote);
  await associateReceptionCitation(page, 'PERIOD', periodQuote);
  await associateReceptionCitation(page, 'FORMAT', modalityQuote);
  const sheet = reception.getByRole('list', { name: 'Ficha de análisis del expediente' });
  await expect(sheet.getByRole('listitem')).toHaveCount(3);
  await page.screenshot({ path: capturePath(`01-recepcion-ficha-extraida-${evidenceViewport}.png`), fullPage: true });
  await reception.getByRole('button', { name: 'Preparar decisión' }).click();
  const decisionTool = reception.getByRole('region', { name: 'Herramienta de valoración' });
  const groups = await decisionTool.getByRole('group').all();
  await groups[0].getByRole('button').first().click();
  await groups[1].getByRole('button').first().click();
  await groups[2].getByRole('button', { name: 'Aún no determinada' }).click();
  await groups[3].getByRole('button', { name: 'Aún no puedo determinarlo' }).click();
  await decisionTool.getByRole('button', { name: 'Registrar decisión' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toContainText(periodQuote);
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(reception.getByRole('region', { name: 'Actuación de Recepción registrada' })).toContainText(periodQuote);
  await reception.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByTestId('intro-route-status')).toContainText('Recepción registrada');
  await expect(page.getByTestId('intro-route-status')).toContainText('Turnado es la siguiente actividad disponible');
}

async function registerTurnado(page: Page, viewport: 'desktop' | 'mobile', evidenceViewport: string = viewport): Promise<void> {
  const hud = page.getByTestId('office-navigation-hud');
  await expect(hud.getByRole('button', { name: 'Turnado' })).toHaveAttribute('data-availability', 'available');
  await hud.getByRole('button', { name: 'Abrir actividad' }).click();
  const desk = page.getByTestId('experimental-turnado-desk');
  await expect(desk).toBeVisible();
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText(periodQuote);
  await expect(desk).not.toContainText('PAGOS-ENSAYO-01');
  const focus = desk.getByRole('group', { name: 'Enfocar mesa de Turnado' });
  if (viewport === 'mobile') await tap(page, focus.getByRole('button', { name: 'Herramientas' }));
  const directory = desk.locator('.experimental-turnado__directory');
  const areaNames = ['Mesa simulada de Liquidación de Pagos', 'Archivo auxiliar simulado de Nómina'];
  for (const name of areaNames) {
    const card = directory.locator('.experimental-turnado__area-card').filter({ hasText: name });
    if (viewport === 'mobile') await tap(page, card.locator('summary')); else await card.locator('summary').click();
    await expect(card).toContainText('Material ficticio del ejercicio');
    await expect(card).toContainText('Descripción ficticia del ejercicio');
    await expect(card).toContainText('no confirma custodia, existencia de documentos ni competencia real');
    if (viewport === 'mobile') await tap(page, card.getByRole('button', { name: `Asignar área: ${name}` })); else await card.getByRole('button', { name: `Asignar área: ${name}` }).click();
  }
  await expect(desk.getByRole('region', { name: 'Bandeja de asignaciones' })).toContainText(areaNames[0]);
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText(areaNames[1]);
  await page.screenshot({ path: capturePath(`02-turnado-borrador-${evidenceViewport}.png`), fullPage: true });
  const reviewTurn = desk.getByRole('button', { name: 'Revisar y registrar turno' });
  if (viewport === 'mobile') await tap(page, reviewTurn); else await reviewTurn.click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toContainText(areaNames[0]);
  await expect(review).toContainText(areaNames[1]);
  await expect(review).toContainText(periodQuote);
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(desk.getByRole('region', { name: 'Documento de Turnado registrado' })).toContainText(/solo lectura/i);
  const returnToOffice = desk.getByRole('button', { name: /Volver a la oficina|Regresar a la oficina/ });
  if (viewport === 'mobile') await tap(page, returnToOffice); else await returnToOffice.click();
  await expect(page.getByTestId('experimental-turnado-route-status')).toContainText('Búsqueda en Archivo');
}

async function openSearch(page: Page): Promise<Locator> {
  const hud = page.getByTestId('office-navigation-hud');
  await expect(hud.getByRole('button', { name: 'Archivo' })).toHaveAttribute('data-availability', 'available');
  await hud.getByRole('button', { name: 'Archivo' }).click();
  await hud.getByRole('button', { name: 'Abrir actividad' }).click();
  const desk = page.getByTestId('experimental-nomina-search-desk');
  await expect(desk).toBeVisible();
  await expect(desk.getByRole('heading', { name: 'Investiga las constancias turnadas' })).toBeVisible();
  await expect(desk).toContainText('Mesa simulada de Liquidación de Pagos');
  await expect(desk).toContainText('Archivo auxiliar simulado de Nómina');
  await expect(desk).toContainText(periodQuote);
  await expect(desk).not.toContainText('PAGOS-ENSAYO-01');
  await expect(desk.getByRole('list', { name: '0 de 4 acciones completadas' })).toBeVisible();
  await expect(desk.getByRole('status', { name: 'Siguiente acción' })).toContainText('Abre una constancia turnada.');
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('El expediente está listo');
  await expect(desk.getByRole('status', { name: 'Estado del registro' })).toContainText('Borrador en preparación');
  return desk;
}

async function playSearch(page: Page, desk: Locator, touch = false, unclear = false, evidenceViewport?: string): Promise<void> {
  const viewport = evidenceViewport ?? (touch ? 'mobile' : 'desktop');
  const focus = desk.getByRole('navigation', { name: 'Enfocar zona del escritorio' });
  if (touch) {
    await tap(page, desk.getByRole('button', { name: 'Abrir solicitud original' }));
    await expect(desk.locator('[data-document-id="@request"]')).toBeVisible();
    await expect(desk.locator('[data-document-id="@request"]')).toContainText('Municipio ficticio de Arroyo Claro');
  }
  const documentsTab = focus.getByRole('button', { name: 'Constancias (2)' });
  if (touch) await tap(page, documentsTab);
  const paymentFolder = desk.locator('.nomina-search__folder').filter({ hasText: 'Mesa simulada de Liquidación de Pagos' });
  const paymentOpen = paymentFolder.getByRole('button', { name: 'Abrir constancia' });
  if (touch) await tap(page, paymentOpen); else await paymentOpen.click();
  await expect(paymentFolder).toHaveAttribute('data-state', 'opened');
  await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-payments-report"]')).toBeVisible();
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Constancia abierta');
  await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-payments-report"]')).toContainText('PAGOS-ENSAYO-01');
  await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-payments-report"]')).toContainText('MATERIAL FICTICIO');

  const archiveFolder = desk.locator('.nomina-search__folder').filter({ hasText: 'Archivo auxiliar simulado de Nómina' });
  const archiveCompare = archiveFolder.getByRole('button', { name: 'Comparar constancia' });
  if (touch) await tap(page, archiveCompare); else await archiveCompare.click();
  await expect(archiveFolder).toHaveAttribute('data-state', 'contrasted');
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Constancia añadida al contraste');
  if (touch) await tap(page, desk.getByRole('navigation', { name: 'Enfocar constancia' }).getByRole('button', { name: /Constancia 2/ }));
  await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-archive-index"]')).toBeVisible();
  await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-archive-index"]')).toContainText('ÍNDICE DE RESPALDOS DE PRÁCTICA');
  const comparison = desk.getByRole('region', { name: 'Mesa de comparación documental' });
  await expect(comparison).toContainText('reubicación pendiente');
  await expect(desk.getByRole('list', { name: '2 de 4 acciones completadas' })).toBeVisible();
  const paperWidths = await desk.locator('.nomina-search__paper').evaluateAll((papers) => papers.map((paper) => paper.getBoundingClientRect().width));
  if (touch) {
    await expect(desk.locator('.nomina-search__paper:visible')).toHaveCount(1);
    expect(paperWidths.filter((width) => width > 0)).toHaveLength(1);
    expect(Math.min(...paperWidths.filter((width) => width > 0))).toBeGreaterThanOrEqual(300);
    const folderRows = await desk.locator('.nomina-search__folder').evaluateAll((folders) => folders.map((folder) => folder.getBoundingClientRect().top));
    expect(folderRows).toHaveLength(2);
    expect(Math.max(...folderRows) - Math.min(...folderRows)).toBeLessThanOrEqual(8);
    const folderActionHeights = await desk.locator('.nomina-search__folder .desk-tool').evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height));
    expect(Math.min(...folderActionHeights)).toBeGreaterThanOrEqual(44);
    const paperFocus = desk.getByRole('navigation', { name: 'Enfocar constancia' });
    await tap(page, paperFocus.getByRole('button', { name: /Constancia 2/ }));
    await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-archive-index"]')).toBeVisible();
    const compareSelect = desk.getByLabel('Documento de contraste');
    await compareSelect.selectOption('');
    await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-payments-report"]')).toBeVisible();
    await expect(desk.locator('.nomina-search__paper:visible')).toHaveCount(1);
    await compareSelect.selectOption('search-nomina-full-process-practice-v1-archive-index');
    await tap(page, paperFocus.getByRole('button', { name: /Constancia 2/ }));
    await expect(desk.locator('[data-document-id="search-nomina-full-process-practice-v1-archive-index"]')).toBeVisible();
    await tap(page, paperFocus.getByRole('button', { name: /Constancia 1/ }));
    const activePaper = desk.locator('[data-document-id="search-nomina-full-process-practice-v1-payments-report"]');
    await expect(activePaper).toBeVisible();
    const paperScroll = await activePaper.evaluate((paper) => ({ height: paper.clientHeight, scrollHeight: paper.scrollHeight }));
    expect(paperScroll.scrollHeight).toBeGreaterThan(paperScroll.height);
    expect(paperScroll.height).toBeLessThanOrEqual((await page.evaluate(() => window.innerHeight)) * 0.72);
    await activePaper.evaluate((paper) => { paper.scrollTop = paper.scrollHeight; });
    expect(await activePaper.evaluate((paper) => paper.scrollTop)).toBeGreaterThan(0);
    await activePaper.evaluate((paper) => { paper.scrollTop = 0; });
  } else {
    expect(paperWidths).toHaveLength(2);
    expect(Math.min(...paperWidths)).toBeGreaterThanOrEqual(360);
  }
  if (touch) {
    const navigationPosition = await focus.evaluate((element) => getComputedStyle(element).position);
    expect(navigationPosition).toBe('relative');
  }
  await page.screenshot({ path: capturePath(`03-busqueda-comparacion-${viewport}.png`), fullPage: true });

  const incidentalQuote = 'Fecha de la constancia: 12 de mayo de 2025';
  const incidentalExcerpt = desk.getByRole('button', { name: `Enfocar fragmento: ${incidentalQuote}` });
  await incidentalExcerpt.focus();
  await incidentalExcerpt.press('Space');
  const addIncidental = desk.getByRole('button', { name: 'Incorporar fragmento a hallazgos' });
  await addIncidental.focus();
  await addIncidental.press('Enter');
  const findings = desk.getByRole('region', { name: 'Hallazgos temporales y herramientas de decisión' });
  if (touch) await expect(findings.getByRole('heading', { name: 'Hallazgos provisionales' })).toBeFocused();
  await expect(findings).toContainText(incidentalQuote);
  await expect(findings).toContainText('Mesa simulada de Liquidación de Pagos');
  await expect(findings.getByRole('button', { name: 'Pendiente de corroborar' })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: capturePath(`03b-hallazgo-provisional-accesorio-${viewport}.png`), fullPage: true });
  const removeIncidental = findings.getByRole('button', { name: 'Retirar cita del borrador' });
  if (touch) await tap(page, removeIncidental); else await removeIncidental.click();
  await expect(findings).not.toContainText(incidentalQuote);
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Cita retirada de la bandeja');
  await page.screenshot({ path: capturePath(`03c-rectificacion-${viewport}.png`), fullPage: true });

  if (touch) await tap(page, documentsTab);
  const quote = 'El reporte muestra el total mensual y el número de pagos.';
  const excerpt = desk.getByRole('button', { name: `Enfocar fragmento: ${quote}` });
  if (touch) await tap(page, excerpt); else { await excerpt.focus(); await excerpt.press('Space'); }
  await expect(excerpt).toHaveAttribute('aria-pressed', 'true');
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Fragmento enfocado');
  const addFinding = desk.getByRole('button', { name: 'Incorporar fragmento a hallazgos' });
  if (touch) await tap(page, addFinding); else { await addFinding.focus(); await addFinding.press('Enter'); }
  await expect(findings).toContainText(quote);
  await expect(findings).toContainText('Mesa simulada de Liquidación de Pagos');
  await expect(findings).toContainText('Interpretación del jugador');
  await expect(findings.locator('li.is-recent')).toContainText(quote);
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Cita trasladada a la bandeja');
  await expect(desk.getByRole('list', { name: '3 de 4 acciones completadas' })).toBeVisible();
  const playerReading = findings.getByRole('button', { name: 'Lectura propia' });
  if (touch) await tap(page, playerReading); else await playerReading.click();
  await expect(playerReading).toHaveAttribute('aria-pressed', 'true');
  const restoreExpress = findings.getByRole('button', { name: 'Hecho expreso en el texto' });
  if (touch) await tap(page, restoreExpress); else await restoreExpress.click();
  await expect(restoreExpress).toHaveAttribute('aria-pressed', 'true');
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Interpretación actualizada');
  const removeFinding = findings.getByRole('button', { name: 'Retirar cita del borrador' });
  if (touch) await tap(page, removeFinding); else await removeFinding.click();
  await expect(findings).not.toContainText(quote);
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Cita retirada de la bandeja');
  if (touch) await tap(page, documentsTab);
  if (touch) await tap(page, excerpt); else { await excerpt.focus(); await excerpt.press('Space'); }
  const addAgain = desk.getByRole('button', { name: 'Incorporar fragmento a hallazgos' });
  if (touch) await tap(page, addAgain); else { await addAgain.focus(); await addAgain.press('Enter'); }
  await expect(findings).toContainText(quote);
  await expect(findings.getByRole('button', { name: 'Pendiente de corroborar' })).toHaveAttribute('aria-pressed', 'true');
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Cita trasladada a la bandeja');
  await expect(desk.getByRole('list', { name: '3 de 4 acciones completadas' })).toBeVisible();
  await page.screenshot({ path: capturePath(`04-hallazgo-con-procedencia-${viewport}.png`), fullPage: true });

  const assessment = findings.getByRole('button', { name: unclear ? 'La constancia requiere aclaración' : 'La búsqueda requiere ampliarse' });
  if (touch) await tap(page, assessment); else await assessment.click();
  const gap = findings.getByRole('button', { name: unclear ? /El índice menciona un documento/ : /El reporte consultado no contiene el desglose por concepto general/ });
  if (touch) await tap(page, gap); else await gap.click();
  const action = findings.getByRole('button', { name: unclear ? 'Pedir aclaración sobre la búsqueda' : 'Solicitar búsqueda adicional' });
  if (touch) await tap(page, action); else await action.click();
  await expect(desk.getByRole('list', { name: '4 de 4 acciones completadas' })).toBeVisible();
  await expect(desk.getByRole('status', { name: 'Estado del registro' })).toContainText('Borrador preparado');
  await expect(desk.getByRole('status', { name: 'Siguiente acción' })).toContainText('Revisa el borrador para registrarlo.');
  if (touch) {
    const box = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(box.scrollWidth).toBeLessThanOrEqual(box.width);
    await page.screenshot({ path: capturePath(`05-busqueda-hallazgos-${viewport}.png`), fullPage: true });
  }
  const register = findings.getByRole('button', { name: 'Registrar valoración' });
  if (touch) await tap(page, register); else await register.click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toContainText(unclear ? 'La constancia requiere aclaración' : 'La búsqueda requiere ampliarse');
  await expect(review).toContainText(unclear ? 'Pedir aclaración sobre la búsqueda' : 'Solicitar búsqueda adicional');
  await expect(review).toContainText(quote);
  await expect(review).toContainText('Las citas e interpretaciones de la bandeja no se guardan');
  await page.screenshot({ path: capturePath(`06-busqueda-revision-${viewport}.png`) });
  const editAssessment = review.getByRole('button', { name: 'Editar valoración' });
  if (touch) await tap(page, editAssessment); else await editAssessment.click();
  const selectedAssessment = findings.getByRole('button', { name: unclear ? 'La constancia requiere aclaración' : 'La búsqueda requiere ampliarse' });
  await expect(selectedAssessment).toHaveAttribute('aria-pressed', 'true');
  if (!touch) await expect(findings.getByRole('button', { name: unclear ? 'La constancia requiere aclaración' : 'La evidencia permite continuar' })).toBeFocused();
  const reviewAfterDecisionEdit = findings.getByRole('button', { name: 'Registrar valoración' });
  if (touch) await tap(page, reviewAfterDecisionEdit); else await reviewAfterDecisionEdit.click();
  const reviewWithEditedDecision = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(reviewWithEditedDecision).toContainText(unclear ? 'La constancia requiere aclaración' : 'La búsqueda requiere ampliarse');
  const editCitations = reviewWithEditedDecision.getByRole('button', { name: 'Editar citas' });
  if (touch) await tap(page, editCitations); else await editCitations.click();
  await expect(findings.getByRole('heading', { name: 'Hallazgos provisionales' })).toBeFocused();
  await expect(findings).toContainText(quote);
  await expect(desk.getByRole('status', { name: 'Respuesta de la mesa' })).toContainText('Revisión abierta en la bandeja');
  const reviewAgain = findings.getByRole('button', { name: 'Registrar valoración' });
  if (touch) await tap(page, reviewAgain); else await reviewAgain.click();
  const reopenedReview = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(reopenedReview).toContainText(quote);
  await reopenedReview.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(desk).toContainText('La actuación quedó incorporada al expediente');
  await expect(desk).toContainText('Actuación de Búsqueda registrada');
  await expect(desk.getByRole('heading', { name: 'La búsqueda quedó incorporada al expediente' })).toBeVisible();
  await expect(desk.getByRole('list', { name: '4 de 4 acciones completadas' })).toBeVisible();
  await expect(desk.getByRole('status', { name: 'Siguiente acción' })).toContainText('Actuación registrada');
  await expect(desk.getByRole('status', { name: 'Estado del registro' })).toContainText('Actuación registrada · solo lectura');
  await expect(desk).toContainText(unclear ? 'El índice menciona un documento cuya ubicación figura como pendiente' : 'El reporte consultado no contiene el desglose por concepto general.');
  await expect(desk).toContainText('Actuación de Búsqueda registrada');
  await expect(desk.getByRole('button', { name: 'Hecho expreso en el texto' })).toBeDisabled();
  await expect(desk).not.toContainText('No se encontró información');
  await page.screenshot({ path: capturePath(`07-expediente-con-busqueda-registrada-${viewport}.png`), fullPage: true });

  if (touch) {
    const registeredViewport = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(registeredViewport.scrollWidth).toBeLessThanOrEqual(registeredViewport.width);
  await page.screenshot({ path: capturePath(`08-expediente-con-busqueda-registrada-${viewport}.png`), fullPage: true });
  }

  const returnToOffice = desk.getByRole('button', { name: /Volver a la oficina|Regresar a la oficina/ });
  if (touch) await tap(page, returnToOffice); else await returnToOffice.click();
  const hud = page.getByTestId('office-navigation-hud');
  await expect(hud.getByRole('button', { name: 'Salida' })).toHaveAttribute('data-availability', 'available');
  await hud.getByRole('button', { name: 'Salida' }).click();
  await hud.getByRole('button', { name: 'Abrir actividad' }).click();
  const output = page.getByTestId('experimental-nomina-output-desk');
  await expect(output).toBeVisible();
  await expect(output).toContainText('Expediente de práctica · Nómina');
  await expect(output).toContainText('Solicitud recibida');
  await expect(output).toContainText(periodQuote);
  await expect(output).toContainText('EXPEDIENTE DE PRÁCTICA');
  await expect(output).toContainText(unclear ? 'Aclaración pendiente' : 'Búsqueda adicional solicitada');
  if (touch) {
    const outputWidth = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(outputWidth.scrollWidth).toBeLessThanOrEqual(outputWidth.width);
  }
  await page.screenshot({ path: capturePath(`09-salida-inicial-${viewport}.png`), fullPage: true });

  const outputFocus = output.getByRole('navigation', { name: 'Enfocar zona de Salida' });
  const documentsFocus = outputFocus.getByRole('button', { name: /Documentos/ });
  if (touch) await tap(page, documentsFocus); else await documentsFocus.click();
  await expect(output.getByRole('region', { name: 'Documentos disponibles' })).toBeVisible();
  await expect(output).toContainText('reporte de Liquidación de Pagos');
  await expect(output).toContainText('La exportación consultada no desglosa los importes por concepto general');
  await page.screenshot({ path: capturePath(`09b-salida-documentos-${viewport}.png`), fullPage: true });
  if (touch) await tap(page, outputFocus.getByRole('button', { name: 'Bandeja de decisión' }));
  else await outputFocus.getByRole('button', { name: 'Bandeja de decisión' }).click();
  if (unclear) {
    await expect(output).toContainText('La aclaración de la constancia sigue pendiente');
    await expect(output).not.toContainText('Preparar respuesta directa');
    await expect(output.getByRole('button', { name: 'Revisar y registrar actuación' })).toHaveCount(0);
    await expect(output.getByRole('region', { name: 'Bandeja de preparación de salida' })).toContainText('El registro queda deshabilitado');
    await page.screenshot({ path: capturePath('10-salida-aclaracion-pendiente-mobile.png'), fullPage: true });
  } else {
    await expect(output).toContainText(/no hay una actuación posterior de ampliación/i);
    await expect(output).not.toContainText('Preparar respuesta directa');
    const outcome = output.getByRole('button', { name: 'Solicitar búsqueda adicional' });
    if (touch) await tap(page, outcome); else await outcome.click();
    await expect(outcome).toHaveAttribute('aria-pressed', 'true');
    const reviewOutput = output.getByRole('button', { name: 'Revisar y registrar actuación' });
    if (touch) await tap(page, reviewOutput); else await reviewOutput.click();
    const outputReview = page.getByRole('dialog', { name: 'Revisar y registrar' });
    await expect(outputReview).toContainText('Solicitar búsqueda adicional');
    await expect(outputReview).toContainText('no hay ampliación posterior registrada');
    await page.screenshot({ path: capturePath(`10-salida-revision-${viewport}.png`) });
    const confirmOutput = outputReview.getByRole('button', { name: 'Confirmar registro' });
    if (touch) await tap(page, confirmOutput); else await confirmOutput.click();
    await expect(output.getByTestId('nomina-output-registered')).toContainText('Actuación incorporada al expediente');
    await expect(output.getByTestId('nomina-output-registered')).toContainText('Solicitar búsqueda adicional · destino MESA1');
    await expect(output.getByTestId('nomina-output-registered')).toContainText('No representa respuesta enviada ni notificación realizada');
    await expect(output.getByRole('button', { name: 'Revisar y registrar actuación' })).toHaveCount(0);
    await page.screenshot({ path: capturePath(`11-salida-registrada-solo-lectura-${viewport}.png`), fullPage: true });
  }
}

test('desktop mission carries Reception and Turnado through a registered Output', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reception = await enterMission(page);
  await page.screenshot({ path: capturePath('00-recepcion-inicial-desktop.png'), fullPage: true });
  await registerReception(page, reception, 'desktop');
  await registerTurnado(page, 'desktop');
  const desk = await openSearch(page);
  await page.screenshot({ path: capturePath('03a-busqueda-inicial-desktop.png'), fullPage: true });
  await playSearch(page, desk);
});

test('mobile touch can inspect, compare, annotate and register Search without horizontal overflow', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const reception = await enterMission(page);
    await page.screenshot({ path: capturePath('00-recepcion-inicial-mobile-unclear.png'), fullPage: true });
    await registerReception(page, reception, 'mobile', 'mobile-unclear');
    await registerTurnado(page, 'mobile', 'mobile-unclear');
    const desk = await openSearch(page);
    const initialWidth = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(initialWidth.scrollWidth).toBeLessThanOrEqual(initialWidth.width);
    await page.screenshot({ path: capturePath('03a-busqueda-inicial-mobile.png'), fullPage: true });
    await playSearch(page, desk, true, true, 'mobile-unclear');
  } finally {
    await context.close();
  }
});

test('mobile touch can register the pending-search output and see its read-only record', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const reception = await enterMission(page);
    await page.screenshot({ path: capturePath('00-recepcion-inicial-mobile-pending.png'), fullPage: true });
    await registerReception(page, reception, 'mobile', 'mobile-search-pending');
    await registerTurnado(page, 'mobile', 'mobile-search-pending');
    const desk = await openSearch(page);
    await playSearch(page, desk, true, false, 'mobile-search-pending');
  } finally {
    await context.close();
  }
});
