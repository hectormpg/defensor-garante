import { registerRouting } from './helpers/routing-registration';
import { expect, test } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';

async function expectNoEarlyFeedback(page: import('@playwright/test').Page): Promise<void> {
  await expect(page.getByText(/Decisión esperada|decisión alineada|área por reforzar|\bscore\b|Fundamento:/i)).toHaveCount(0);
}

async function annotateReception(page: import('@playwright/test').Page, taskLabel: string, optionLabel: string): Promise<void> {
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  const task = sheet.locator('.golden-desk__tasks').getByRole('button', { name: new RegExp(taskLabel) });
  await task.click();
  await page.locator('.mesa1-task__form').getByRole('button', { name: optionLabel, exact: true }).click();
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await expect(task).toContainText('Anotada en el borrador');
}

test('Golden Evaluation finaliza, muestra el resultado, restaura la revisión y mantiene las decisiones bloqueadas', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/?mesa1Seed=20261029');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
  await expect(page.getByRole('button', { name: /Caso introductorio/ })).toContainText('Conoce la dinámica de Mesa 1 y el flujo de evaluación.');
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();

  const officeHud = page.getByTestId('office-navigation-hud');
  await expect(officeHud.locator('[aria-pressed="true"]')).toHaveCount(0);

  await openOfficeStation(page, 'Bandeja de solicitudes');
  const receptionRequest = page.getByTestId('golden-reception-request');
  const receptionSheet = page.getByTestId('golden-reception-acting-sheet');
  await expect(receptionRequest).toBeVisible();
  await expect(receptionSheet).toBeVisible();
  await expect(page.locator('.golden-desk__mission')).toContainText('Identificar información');
  await expect(page.locator('body')).not.toContainText('Golden');
  const receptionForm = page.locator('.mesa1-task__form');
  for (const option of ['Copia del contrato', 'Vigencia', 'Monto', 'Objeto o actividades', 'Documentación de autorización y trámite']) {
    await receptionForm.getByRole('button', { name: option, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await expect(page.locator('.golden-desk__mission')).toContainText('Valorar aclaración');
  await annotateReception(page, 'Aclaración', 'La solicitud permite continuar');
  await expect(page.locator('.golden-desk__mission')).toContainText('Valorar competencia');
  await annotateReception(page, 'Competencia', 'Competencia completa');
  await expect(page.locator('.golden-desk__mission')).toContainText('Revisar publicación');
  await annotateReception(page, 'Publicación', 'Parte de la información ya está publicada');
  await expectNoEarlyFeedback(page);
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const decisionSummary = page.getByRole('region', { name: 'Resumen de valoraciones' });
  await expect(decisionSummary).toBeVisible();
  for (const label of ['Información solicitada', 'Aclaración', 'Competencia', 'Publicación']) await expect(decisionSummary.getByText(label, { exact: true })).toBeVisible();
  await expect(decisionSummary.getByText('Copia del contrato')).toBeVisible();
  await expect(decisionSummary.getByText('La solicitud permite continuar')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia completa')).toBeVisible();
  await expect(decisionSummary.getByText('Parte de la información ya está publicada')).toBeVisible();
  for (const [editButton, toolButton] of [
    ['Editar identificación', 'Información solicitada'],
    ['Editar aclaración', 'Aclaración'],
    ['Editar competencia', 'Competencia'],
    ['Editar publicación', 'Publicación'],
  ]) {
    await expect(page.getByRole('button', { name: editButton })).toBeVisible();
    await page.getByRole('button', { name: editButton }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(receptionSheet.locator('.golden-desk__tasks').getByRole('button', { name: new RegExp(toolButton) })).toHaveAttribute('aria-current', 'step');
    await page.getByRole('button', { name: 'Revisar y registrar' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Editar competencia' }).click();
  await expect(page.getByRole('button', { name: 'Competencia completa' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Competencia parcial' }).click();
  await expectNoEarlyFeedback(page);
  await expect(page.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia parcial')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia completa')).toHaveCount(0);
  await page.getByRole('button', { name: 'Editar competencia' }).click();
  await page.getByRole('button', { name: 'Competencia completa' }).click();
  await page.getByRole('button', { name: 'Anotar valoración' }).click();
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia completa')).toBeVisible();
  await page.getByRole('button', { name: 'Seguir revisando' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Confirmar registro' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Seguir revisando' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Revisar y registrar' }).click();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toBeVisible();
  await expect(officeHud.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(officeHud.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('data-availability', 'pending');
  await expect(page.locator('.scene-shell__instruction')).not.toContainText(/Siguiente acci|Turnado/);
  await expect(page.getByTestId('finalize-evaluation')).toBeDisabled();
  await expect(page.getByText('El cierre se habilita al registrar las cuatro etapas del expediente.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toHaveCount(0);

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toBeEnabled();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(receptionSheet.getByText('ACTUACIÓN', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Anotar valoración' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Copia del contrato' })).toBeDisabled();
  await expect(receptionSheet).toContainText('Solo lectura');
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.locator('.scene-shell__instruction')).toContainText('sin pistas ni orden guiado');
  await expect(page.locator('.scene-shell__instruction')).not.toContainText('Turnado');

  await openOfficeStation(page, 'Directorio y turnado');
  await page.getByRole('button', { name: 'Dirección de Recursos Humanos · Contratos' }).click();
  await page.getByRole('button', { name: 'Dependencia solicitante del servicio' }).click();
  await expectNoEarlyFeedback(page);
  await registerRouting(page);
  await openOfficeStation(page, 'Archivo');
  await page.getByRole('button', { name: 'Búsqueda: DRH_CONTRATOS', exact: true }).click();
  const contractsStatement = page.getByRole('heading', { name: 'Búsqueda: DRH_CONTRATOS', exact: true });
  await expect(contractsStatement).toBeVisible();
  await expect(page.getByText(/Módulo de contratos para el ejercicio 2026/)).toBeVisible();
  await page.getByRole('button', { name: 'Búsqueda: DEPENDENCIA_SOLICITANTE', exact: true }).click();
  const requesterStatement = page.getByRole('heading', { name: 'Búsqueda: DEPENDENCIA_SOLICITANTE', exact: true });
  await expect(requesterStatement).toBeVisible();
  await expect(page.getByText(/expediente administrativo sintético/)).toBeVisible();
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await expectNoEarlyFeedback(page);
  await page.getByRole('button', { name: 'Registrar valoración', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Revisar y registrar' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(officeHud.getByRole('button', { name: 'Archivo' })).toHaveAttribute('data-availability', 'registered');
  await expect(officeHud.getByRole('button', { name: 'Salida y notificación' })).toHaveAttribute('data-availability', 'pending');

  await openOfficeStation(page, 'Salida y notificación');
  await page.getByRole('button', { name: 'Continuar a análisis de Mesa 2' }).click();
  await expectNoEarlyFeedback(page);
  await page.getByRole('button', { name: 'Registrar salida' }).click();
  await expect(page.getByRole('heading', { name: 'Revisar y registrar' })).toBeVisible();
  await expect(page.getByText('Este registro conserva la decisión del expediente; no representa un envío o notificación.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByTestId('finalize-evaluation')).toBeEnabled();
  await page.getByTestId('finalize-evaluation').click();

  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
  await expect(page.getByText('SELLO INSTITUCIONAL · DICTAMEN DE EVALUACIÓN')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resultado formativo' })).toBeVisible();
  await expect(page.getByText('Este caso ayuda a conocer la dinámica de Mesa 1 y no acredita competencia profesional.')).toBeVisible();
  await expect(page.getByText('Evaluación finalizada')).toBeVisible();
  await expect(page.getByText(/\b100\/100\b/).first()).toBeVisible();
  await page.locator('details > summary').click();
  await expect(page.getByText('Decisiones y retroalimentación')).toBeVisible();
  await expect(page.getByText('Decisión esperada').first()).toBeVisible();
  await expect(page.getByText(/Artículo 126/).first()).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Revisar resultado' }).click();
  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
  await expect(page.getByText('SELLO INSTITUCIONAL · DICTAMEN DE EVALUACIÓN')).toBeVisible();
  await page.locator('details > summary').click();
  await page.getByRole('button', { name: 'Revisar recepción' }).click();
  await expect(page.getByRole('button', { name: 'Copia del contrato' })).toBeDisabled();
  await expect(page.getByLabel('Nota propia sobre el fragmento')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Anotar fragmento seleccionado' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Anotar valoración' })).toHaveCount(0);
  await expect(page.getByTestId('golden-reception-acting-sheet')).toContainText('Solo lectura');
});
