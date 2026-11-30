import { registerOutputDecision } from './helpers/output-registration';
import { registerSearchAssessment, registerSearchRecovery } from './helpers/search-registration';
import { registerRouting } from './helpers/routing-registration';
import { expect, test, type Page } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';

async function startTriplex(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=20261030');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  const triplex = page.getByRole('button', { name: /Rehabilitación del Centro Comunitario Valle del Encino/ });
  await expect(triplex).toContainText('Caso Triplex');
  await expect(triplex).toContainText('Integra evidencia distribuida y decide si la búsqueda puede cerrarse o requiere recuperación.');
  await expect(page.getByRole('button', { name: /Caso introductorio|Caso fundacional/ })).toHaveCount(2);
  await triplex.click();
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
}

async function expectNoEarlyEvaluationFeedback(page: Page): Promise<void> {
  await expect(page.getByText(/Decisión esperada|Decisión alineada|Área por reforzar|Error principal|Consecuencia relacionada|Fundamento:|\b\d+\/100\b/i)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Solicitar pista|Pedir una pista/i })).toHaveCount(0);
}

async function submitTriplexReception(page: Page): Promise<void> {
  await openOfficeStation(page, 'Bandeja de solicitudes');
  for (const item of [
    'Antecedentes del procedimiento y alcance pactado',
    'Constancias sobre avances, incidencias y seguimiento técnico',
    'Registros de conceptos ejecutados y aplicación de recursos',
    'Instrumentos y antecedentes de ajustes realizados durante los trabajos',
  ]) await page.getByRole('button', { name: item }).click();
  await page.getByRole('button', { name: 'El expediente identifica la obra y el periodo' }).click();
  await page.getByRole('button', { name: 'La entidad puede atender el asunto' }).click();
  await page.getByRole('button', { name: 'No hay una referencia pública para la información solicitada' }).click();
  await expectNoEarlyEvaluationFeedback(page);
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
}

async function submitTriplexRouting(page: Page): Promise<void> {
  await openOfficeStation(page, 'Directorio y turnado');
  for (const area of ['Dirección de Obras Públicas', 'Supervisión de Obra', 'Tesorería y Finanzas']) {
    await page.getByRole('button', { name: area }).click();
  }
  await expectNoEarlyEvaluationFeedback(page);
  await registerRouting(page);
}

async function submitTriplexAssessment(page: Page, assessment: 'INSUFFICIENT' | 'SUFFICIENT'): Promise<void> {
  await openOfficeStation(page, 'Archivo');
  if (assessment === 'INSUFFICIENT') {
    await expect(page.getByText(/Convenio modificatorio|CM-OP-CCVE/)).toHaveCount(0);
    await page.getByRole('button', { name: 'Los documentos aún no explican íntegramente la ejecución y los pagos' }).click();
    await page.getByRole('button', { name: 'Variación entre las condiciones iniciales y los registros posteriores' }).click();
    await page.getByRole('button', { name: 'Solicitar búsqueda adicional' }).click();
  } else {
    await page.getByRole('button', { name: 'Los documentos permiten completar la atención' }).click();
  }
  await expectNoEarlyEvaluationFeedback(page);
  await registerSearchAssessment(page);
}

async function submitTriplexRecovery(page: Page, action: 'correct' | 'partial'): Promise<void> {
  await openOfficeStation(page, 'Archivo');
  const actionLabel = action === 'correct'
    ? 'Buscar documentación que autorice o formalice cambios de alcance, cantidades o monto'
    : 'Consultar el inventario patrimonial actualizado del inmueble';
  await page.getByRole('button', { name: actionLabel }).click();
  await expect(page.getByRole('button', { name: 'Registrar recuperación' })).toBeEnabled();
  await expectNoEarlyEvaluationFeedback(page);
  await registerSearchRecovery(page);
}

async function submitTriplexResponse(page: Page, outcome: 'correct' | 'continue' | 'request-search'): Promise<void> {
  await openOfficeStation(page, 'Salida y notificación');
  const label = outcome === 'correct'
    ? 'Preparar la respuesta con el expediente integrado'
    : outcome === 'request-search'
      ? 'Mantener abierta la búsqueda de información material'
      : 'Continuar a análisis documental';
  await page.getByRole('button', { name: label }).click();
  await expectNoEarlyEvaluationFeedback(page);
  await registerOutputDecision(page);
  await expect(page.getByTestId('finalize-evaluation')).toBeEnabled();
  await page.getByTestId('finalize-evaluation').click();
}

test('Triplex Evaluation integra la evidencia, recupera la búsqueda y restaura review-only', async ({ page }) => {
  test.setTimeout(60000);
  await startTriplex(page);
  await submitTriplexReception(page);
  await submitTriplexRouting(page);

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Archivo' })).toBeEnabled();
  await submitTriplexAssessment(page, 'INSUFFICIENT');

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await openOfficeStation(page, 'Salida');
  await expect(page.locator('.mesa1-office-hud__context')).toContainText('No disponible');
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' })).toBeDisabled();
  await openOfficeStation(page, 'Archivo');
  await expect(page.getByRole('button', { name: 'Registrar valoración' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Registrar recuperación' })).toBeDisabled();
  await expect(page.getByText(/Convenio modificatorio|CM-OP-CCVE/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Buscar documentación que autorice o formalice cambios de alcance, cantidades o monto' }).click();
  await expect(page.getByRole('button', { name: 'Registrar recuperación' })).toBeEnabled();
  await expectNoEarlyEvaluationFeedback(page);
  await registerSearchRecovery(page);

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await openOfficeStation(page, 'Archivo');
  await expect(page.getByText(/Convenio modificatorio CM-OP-CCVE-014-2025-01/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Registrar recuperación' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  await submitTriplexResponse(page, 'correct');
  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
  await expect(page.getByText(/100\/100/).first()).toBeVisible();
  await page.locator('details > summary').click();
  await expect(page.getByText('Decisiones y retroalimentación')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Revisar búsqueda' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Revisar resultado' }).click();
  await page.locator('details > summary').click();
  await page.getByRole('button', { name: 'Revisar búsqueda' }).click();
  await expect(page.getByRole('button', { name: 'Registrar recuperación' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Buscar documentación que autorice o formalice cambios de alcance, cantidades o monto' })).toBeDisabled();
});

test('Triplex feedback conecta valoración inicial suficiente con la salida prematura', async ({ page }) => {
  test.setTimeout(60000);
  await startTriplex(page);
  await submitTriplexReception(page);
  await submitTriplexRouting(page);
  await submitTriplexAssessment(page, 'SUFFICIENT');
  await submitTriplexResponse(page, 'correct');

  await expect(page.getByRole('heading', { name: 'Error profesional principal' })).toBeVisible();
  await expect(page.getByText('Consecuencia relacionada').first()).toBeVisible();
  await page.locator('details > summary').click();
  await expect(page.getByText('Tu decisión final deriva de haber considerado suficiente una búsqueda que aún presentaba una brecha material.')).toBeVisible();
  await expect(page.getByText('Doble penalización')).toHaveCount(0);
});

test('Triplex feedback distinguishes a detected gap from an incomplete recovery', async ({ page }) => {
  test.setTimeout(60000);
  await startTriplex(page);
  await submitTriplexReception(page);
  await submitTriplexRouting(page);
  await submitTriplexAssessment(page, 'INSUFFICIENT');
  await submitTriplexRecovery(page, 'partial');
  await openOfficeStation(page, 'Archivo');
  await expect(page.getByText(/Convenio modificatorio|CM-OP-CCVE/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Consultar el inventario patrimonial actualizado del inmueble' })).toBeDisabled();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await submitTriplexResponse(page, 'request-search');

  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
  await page.locator('details > summary').click();
  await expect(page.getByText(/reconociste que la búsqueda inicial aún no era suficiente/i)).toBeVisible();
  await expect(page.getByText(/nueva búsqueda no atendió la causa de la diferencia/i)).toBeVisible();
  await expect(page.getByText(/mantener abierta la búsqueda evita cerrar el expediente/i)).toBeVisible();
});
