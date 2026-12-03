import { expect, test } from '@playwright/test';
import { createFoundationBundle } from '../../src/knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../../src/features/mesa1/content/caseVariants';

import { evidencePath } from './helpers/evidence';
const variant = createMesa1CaseVariants(createFoundationBundle()).find(({ variantId }) => variantId === 'NOMINA_DIRECT_ROUTING_V1')!;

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
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
      return;
    }
    throw new Error(`Quote not present in source: ${text}`);
  }, quote);
}

async function associate(page: import('@playwright/test').Page, field: string, quote: string): Promise<void> {
  await selectQuote(page, quote);
  await page.getByLabel('Campo de ficha').selectOption(field);
  await page.getByRole('button', { name: 'Vincular fragmento a la ficha' }).click();
}

test('experimental Turnado creates and registers a document from the immutable Reception file', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Abrir taller documental' }).click();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const reception = page.getByTestId('reception-evidence-workbench');
  await reception.getByRole('button', { name: 'Práctica' }).click();
  const objectQuote = 'montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos';
  const incorrectPeriodQuote = 'el trimestre';
  const modalityQuote = 'formato CSV a través de este portal';
  await associate(page, 'OBJECT', objectQuote);
  await associate(page, 'PERIOD', incorrectPeriodQuote);
  await associate(page, 'FORMAT', modalityQuote);
  await reception.getByRole('button', { name: 'Preparar decisión' }).click();
  const receptionDecisionTool = reception.getByRole('region', { name: 'Herramienta de valoración' });
  const receptionGroups = await receptionDecisionTool.getByRole('group').all();
  await receptionGroups[0].getByRole('button').first().click();
  await receptionGroups[1].getByRole('button').first().click();
  await receptionGroups[2].getByRole('button', { name: 'Aún no determinada' }).click();
  await receptionGroups[3].getByRole('button', { name: 'Aún no puedo determinarlo' }).click();
  await receptionDecisionTool.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.getByRole('dialog', { name: 'Revisar y registrar' }).getByRole('button', { name: 'Confirmar registro' }).click();
  await reception.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByTestId('intro-route-status')).toContainText('Turnado es la siguiente actividad disponible');
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Turnado' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

  const desk = page.getByTestId('experimental-turnado-desk');
  await expect(desk).toBeVisible();
  await expect(desk.getByRole('region', { name: 'Expediente recibido desde Recepción' })).toContainText(incorrectPeriodQuote);
  await expect(desk.getByRole('region', { name: 'Cuestiones pendientes de investigación' })).toContainText('Pendiente de fuente verificada');
  await expect(desk.getByRole('region', { name: 'Cuestiones pendientes de investigación' })).toContainText('Área que conserva la documentación');
  await expect(desk.getByRole('region', { name: 'Cuestiones pendientes de investigación' })).toContainText('Existencia de versiones públicas');
  const directory = desk.locator('.experimental-turnado__directory');
  const editableAreaButton = (label: string) => directory.getByRole('button', { name: new RegExp(`(?:Asignar área|Retirar asignación): ${label}`) });
  const document = desk.getByTestId('experimental-turnado-document');
  await expect(document).toContainText(objectQuote);
  await expect(document).toContainText(incorrectPeriodQuote);
  await expect(document).toContainText(modalityQuote);
  await expect(document).toContainText('Localizar «montos brutos de remuneraciones pagadas al personal adscrito a la Dirección de Servicios Urbanos» para «el trimestre».');
  await expect(document).toContainText('Observación didáctica de integridad textual');
  await expect(document).toContainText('del 1 de enero al 31 de marzo de 2025');
  const instructionSection = document.getByRole('heading', { name: 'Instrucción para localizar la información' }).locator('..');
  await expect(instructionSection).toContainText('sin áreas seleccionadas');
  await expect(instructionSection).not.toContainText('del 1 de enero al 31 de marzo de 2025');
  await directory.locator(':scope > summary').click();
  await page.screenshot({ path: evidencePath('00-expediente-recibido.png'), fullPage: true });
  await directory.locator(':scope > summary').click();
  const cardFor = (area: (typeof variant.options.areas)[number]) => directory.locator(`details[data-area-id=\"${area.id}\"]`);
  for (const [index, area] of variant.options.areas.entries()) {
    const card = cardFor(area);
    await expect(card.getByRole('button', { name: /Asignar área/ })).not.toBeVisible();
    await card.locator('summary').click();
    await expect(card.getByText('Material ficticio del ejercicio')).toBeVisible();
    await expect(card.getByText('No describe atribuciones reales ni confirma que estos documentos existan.')).toBeVisible();
    const expectedMaterial = ['Registros de pago y concentrados mensuales', 'Índices de transferencia y expedientes resguardados', 'Concentrados de gasto y reportes por unidad presupuestal'][index];
    await expect(card).toContainText(expectedMaterial);
    await expect(card.getByRole('button', { name: /Asignar área/ })).toBeVisible();
    await card.locator('summary').click();
  }
  await cardFor(variant.options.areas[0]).locator('summary').click();
  await page.screenshot({ path: evidencePath('01-consulta-directorio.png'), fullPage: true });
  await cardFor(variant.options.areas[0]).locator('summary').click();

  const displayAreaLabel = (area: (typeof variant.options.areas)[number]) =>
    area.id.endsWith(':responsible-area') ? 'Dirección de Recursos Humanos'
      : area.id.endsWith(':archive-area') ? 'Archivo General de la UG'
        : area.id.endsWith(':finance-area') ? 'Dirección de Recursos Financieros'
          : area.label;
  const firstArea = { ...variant.options.areas[0], label: displayAreaLabel(variant.options.areas[0]) };
  const secondArea = { ...variant.options.areas[1], label: displayAreaLabel(variant.options.areas[1]) };
  const firstButton = editableAreaButton(firstArea.label);
  const secondButton = editableAreaButton(secondArea.label);
  await cardFor(firstArea).locator('summary').click();
  await firstButton.click();
  await cardFor(firstArea).locator('summary').click();
  await cardFor(secondArea).locator('summary').click();
  await secondButton.click();
  await cardFor(secondArea).locator('summary').click();
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).toContainText(firstArea.label);
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).toContainText(secondArea.label);
  await expect(instructionSection).toContainText(firstArea.label);
  await expect(instructionSection).toContainText(secondArea.label);
  await page.screenshot({ path: evidencePath('02-borrador-con-dos-asignaciones.png'), fullPage: true });
  await cardFor(secondArea).locator('summary').click();
  await secondButton.click();
  await cardFor(secondArea).locator('summary').click();
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).not.toContainText(secondArea.label);

  await page.getByRole('button', { name: 'Revisar y registrar turno' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toBeVisible();
  await expect(review).toContainText(firstArea.label);
  await expect(review).not.toContainText(secondArea.label);
  await expect(review).toContainText('Documento que se registrará');
  await expect(review).toContainText('el trimestre');
  await expect(review).toContainText('del 1 de enero al 31 de marzo de 2025');
  await expect(review).toContainText(objectQuote);
  await expect(review).toContainText(modalityQuote);
  await expect(review).toContainText('Información de referencia');
  await expect(review).toContainText('Procedencia: Solicitud ficticia · Práctica');
  await expect(review).toContainText('Observación didáctica de integridad textual');
  await expect(review.getByRole('button', { name: 'Editar asignaciones' })).toBeVisible();
  await review.getByRole('button', { name: 'Editar asignaciones' }).click();
  await expect(review).not.toBeVisible();
  await cardFor(firstArea).locator('summary').click();
  await firstButton.click();
  await cardFor(firstArea).locator('summary').click();
  await cardFor(secondArea).locator('summary').click();
  await secondButton.click();
  await cardFor(secondArea).locator('summary').click();
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).not.toContainText(firstArea.label);
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).toContainText(secondArea.label);
  await expect(instructionSection).not.toContainText(firstArea.label);
  await expect(instructionSection).toContainText(secondArea.label);
  await page.getByRole('button', { name: 'Revisar y registrar turno' }).click();
  await expect(review).toContainText(secondArea.label);
  await expect(review).not.toContainText(firstArea.label);
  await page.screenshot({ path: evidencePath('03-revision-antes-del-registro.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(review).toBeInViewport();
  await page.screenshot({ path: evidencePath('06-revision-movil.png') });
  const referenceHeading = review.getByRole('heading', { name: 'Información de referencia' });
  await referenceHeading.scrollIntoViewIfNeeded();
  await expect(referenceHeading).toBeInViewport();
  const reviewContent = review.locator('.experimental-turnado__review-content');
  await reviewContent.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(reviewContent.getByText(modalityQuote, { exact: true })).toBeInViewport();
  await expect(reviewContent.getByText('Procedencia: Solicitud ficticia · Práctica').last()).toBeInViewport();
  await page.screenshot({ path: evidencePath('07-revision-movil-referencias.png') });
  await review.getByRole('button', { name: 'Editar asignaciones' }).click();
  await expect(review).not.toBeVisible();
  await desk.getByRole('group', { name: 'Enfocar mesa de Turnado' }).getByRole('button', { name: 'Herramientas' }).click();
  await cardFor(secondArea).locator('summary').click();
  await secondButton.click();
  await cardFor(secondArea).locator('summary').click();
  await cardFor(firstArea).locator('summary').click();
  await firstButton.click();
  await cardFor(firstArea).locator('summary').click();
  await desk.getByRole('group', { name: 'Enfocar mesa de Turnado' }).getByRole('button', { name: 'Documento' }).click();
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).toContainText(firstArea.label);
  await expect(document.getByRole('heading', { name: 'Áreas destinatarias' }).locator('..')).not.toContainText(secondArea.label);
  await desk.getByRole('group', { name: 'Enfocar mesa de Turnado' }).getByRole('button', { name: 'Herramientas' }).click();
  await page.getByRole('button', { name: 'Revisar y registrar turno' }).click();
  await expect(review).toContainText(firstArea.label);
  await expect(review).not.toContainText(secondArea.label);
  await expect(review.getByRole('button', { name: 'Confirmar registro' })).toBeInViewport();
  await page.screenshot({ path: evidencePath('08-revision-movil-editada.png') });
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(desk.getByRole('region', { name: 'Documento de Turnado registrado' })).toBeVisible();
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText('Estado: Registrado · solo lectura');
  await expect(desk.getByTestId('experimental-turnado-document')).toContainText(incorrectPeriodQuote);
  await cardFor(firstArea).locator('summary').click();
  await expect(directory.getByRole('button', { name: `Registrada: ${firstArea.label}` })).toBeDisabled();
  await expect(desk.getByRole('button', { name: /Retirar/ })).toHaveCount(0);
  await expect(desk.getByRole('region', { name: 'Asignaciones registradas' })).toContainText(firstArea.label);
  await expect(desk.getByRole('region', { name: 'Asignaciones registradas' })).not.toContainText(secondArea.label);
  await page.screenshot({ path: evidencePath('04-documento-registrado.png'), fullPage: true });

  await desk.getByRole('button', { name: 'Regresar a la oficina' }).click();
  const hud = page.getByTestId('office-navigation-hud');
  await expect(hud.getByRole('button', { name: 'Turnado' })).toHaveAttribute('data-availability', 'registered');
  await expect(hud.getByRole('button', { name: 'Archivo' })).toHaveAttribute('data-availability', 'available');
  await expect(page.getByTestId('experimental-turnado-route-status')).toContainText('Búsqueda');
  const officeCanvas = page.locator('.mesa1-office canvas');
  await expect(officeCanvas).toBeVisible();
  await expect.poll(() => officeCanvas.evaluate(canvas => (canvas as HTMLCanvasElement).width > 0 && (canvas as HTMLCanvasElement).height > 0)).toBe(true);
  await page.screenshot({ path: evidencePath('05-regreso-oficina-3d.png'), fullPage: true });
});
