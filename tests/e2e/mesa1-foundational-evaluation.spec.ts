import { registerOutputDecision } from './helpers/output-registration';
import { registerSearchAssessment } from './helpers/search-registration';
import { registerRouting } from './helpers/routing-registration';
import { expect, test, type Page } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';

async function startFoundationalEvaluation(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=20261030');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await expect(page.getByText('Las decisiones registradas quedan bloqueadas; recibirás retroalimentación después de finalizar el caso.')).toBeVisible();
  const foundational = page.getByRole('button', { name: /Apoyos estudiantiles en dos ciclos/ });
  await expect(foundational).toContainText('Caso fundacional');
  await expect(foundational).toContainText('Aplica criterios profesionales para interpretar, turnar, valorar una búsqueda y decidir la salida.');
  await foundational.click();
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
}

async function expectNoEarlyEvaluationFeedback(page: Page): Promise<void> {
  await expect(page.getByText(/Decisión esperada|Decisión alineada|Área por reforzar|Error principal|Consecuencia relacionada|Fundamento:|\b\d+\/100\b/i)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Solicitar pista|Pedir una pista/i })).toHaveCount(0);
}

async function submitFoundationalReception(page: Page): Promise<void> {
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(page.getByText('Programa sintético', { exact: true })).toBeVisible();
  await expect(page.getByText('Clave del programa', { exact: true })).toBeVisible();
  await expect(page.getByText('Ciclos solicitados', { exact: true })).toBeVisible();
  await expect(page.getByText('No se solicitan datos personales', { exact: true })).toBeVisible();
  await expect(page.getByText('Dato del expediente', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Selecciona todas las opciones que consideres aplicables.')).toBeVisible();
  await expect(page.getByText('Las tarjetas seleccionadas son un borrador; la decisión se registra solo al confirmar al final.')).toBeVisible();
  for (const option of [
    'Instrumentos de aprobación y convocatorias de cada ciclo',
    'Cortes agregados de apoyos efectivamente entregados',
    'Conciliación global de recursos aplicados',
    'Ciclos 2024–2025 y 2025–2026',
  ]) await page.getByRole('button', { name: option }).click();
  await page.getByRole('button', { name: 'Los documentos y ciclos pueden identificarse' }).click();
  await page.getByRole('button', { name: 'La institución puede atender la solicitud' }).click();
  await page.getByRole('button', { name: 'La referencia cubre sólo una parte' }).click();
  await expect(page.getByText(/consultó la vista electrónica sintética/)).toHaveCount(0);
  await expectNoEarlyEvaluationFeedback(page);
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
}

async function submitFoundationalRouting(page: Page): Promise<void> {
  await openOfficeStation(page, 'Directorio y turnado');
  for (const area of ['Unidad de diseño del programa', 'Equipo de operación de apoyos', 'Unidad de conciliación financiera']) {
    await page.getByRole('button', { name: new RegExp(area) }).click();
  }
  await expect(page.getByText(/consultó la vista electrónica sintética/)).toHaveCount(0);
  await expectNoEarlyEvaluationFeedback(page);
  await registerRouting(page);
}

test('Foundational Evaluation completa el expediente, conserva el resultado al recargar y permite sólo revisión', async ({ page }) => {
  test.setTimeout(120000); // Includes document inspection, 3D transitions, reloads and trace teardown.
  await startFoundationalEvaluation(page);
  await submitFoundationalReception(page);

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toBeEnabled();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(page.getByRole('button', { name: 'Registrar decisión' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Instrumentos de aprobación y convocatorias de cada ciclo' })).toBeDisabled();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  await submitFoundationalRouting(page);
  await openOfficeStation(page, 'Archivo');
  const openedDocument = page.getByRole('article', { name: 'Documento abierto' });
  await page.getByRole('button', { name: 'Respuesta de la unidad que definió los instrumentos', exact: true }).click();
  await expect(openedDocument.getByRole('heading', { name: 'Respuesta de la unidad que definió los instrumentos', exact: true })).toBeVisible();
  await expect(openedDocument).toContainText(/La unidad revisó el registro sintético de instrumentos/);
  await page.getByRole('button', { name: 'Respuesta del equipo que registra los lotes de apoyo', exact: true }).click();
  await expect(openedDocument.getByRole('heading', { name: 'Respuesta del equipo que registra los lotes de apoyo', exact: true })).toBeVisible();
  await expect(openedDocument).toContainText(/La constancia no indica si se aplicó un filtro al ciclo 2024–2025/);
  await page.getByRole('button', { name: 'Respuesta de la unidad que concilia transferencias', exact: true }).click();
  await expect(openedDocument.getByRole('heading', { name: 'Respuesta de la unidad que concilia transferencias', exact: true })).toBeVisible();
  await expect(openedDocument).toContainText(/La unidad consultó las conciliaciones sintéticas/);
  await page.getByRole('button', { name: 'Falta acreditar una parte material de la búsqueda' }).click();
  await page.getByRole('button', { name: 'No se acredita la revisión del ciclo anterior' }).click();
  await page.getByRole('button', { name: 'No se documenta consulta de los paquetes de cierre' }).click();
  await page.getByRole('button', { name: 'Solicitar búsqueda adicional' }).click();
  await expectNoEarlyEvaluationFeedback(page);
  await registerSearchAssessment(page);

  await openOfficeStation(page, 'Salida y notificación');
  await page.getByRole('button', { name: 'Mantener abierto el expediente y solicitar búsqueda adicional' }).click();
  await expect(page.getByRole('button', { name: 'Continuar con análisis documental' })).toBeVisible();
  await expectNoEarlyEvaluationFeedback(page);
  await registerOutputDecision(page);
  await expect(page.getByTestId('finalize-evaluation')).toBeEnabled();
  await page.getByTestId('finalize-evaluation').click();

  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resultado del caso' })).toBeVisible();
  await expect(page.getByText('Este resultado refleja únicamente este caso y no acredita por sí solo el dominio integral del programa.')).toBeVisible();
  await expect(page.getByText(/100\/100/).first()).toBeVisible();
  await expect(page.locator('details > summary')).toHaveText('Detalle de decisiones, fundamentos y auditoría');
  await expect(page.locator('details')).not.toHaveAttribute('open', '');
  await page.locator('details > summary').click();
  await expect(page.getByText('Decisiones y retroalimentación')).toBeVisible();
  await expect(page.getByText(/C3 — Búsqueda y exhaustividad/).first()).toBeVisible();
  await expect(page.getByText('Artículo 126').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Revisar búsqueda' })).toBeVisible();

  await page.getByRole('button', { name: 'Revisar búsqueda' }).click();
  const searchTray = page.getByRole('region', { name: 'Bandeja de valoración' });
  await expect(searchTray).toContainText('Solo lectura · selección propia');
  await expect(searchTray).toContainText('Falta acreditar una parte material de la búsqueda');
  await expect(searchTray).toContainText('No se acredita la revisión del ciclo anterior');
  await expect(searchTray).toContainText('No se documenta consulta de los paquetes de cierre');
  await expect(searchTray).toContainText('Solicitar búsqueda adicional');
  await expect(page.getByRole('button', { name: 'Registrar valoración' })).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Revisar resultado' }).click();
  await expect(page.getByRole('heading', { name: 'Resultado del caso' })).toBeVisible();
  await page.locator('details > summary').click();
  await page.getByRole('button', { name: 'Revisar salida' }).click();
  await expect(page.getByRole('button', { name: 'Mantener abierto el expediente y solicitar búsqueda adicional' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Registrar salida' })).toHaveCount(0);
});

test('Foundational feedback presenta Search como causa principal y Salida como consecuencia', async ({ page }) => {
  await startFoundationalEvaluation(page);
  await submitFoundationalReception(page);
  await submitFoundationalRouting(page);

  await openOfficeStation(page, 'Archivo');
  await page.getByRole('button', { name: 'La evidencia permite cerrar la búsqueda' }).click();
  await registerSearchAssessment(page);
  await openOfficeStation(page, 'Salida y notificación');
  await page.getByRole('button', { name: 'Continuar con análisis documental' }).click();
  await registerOutputDecision(page);
  await page.getByTestId('finalize-evaluation').click();

  await expect(page.getByRole('heading', { name: 'Error profesional principal' })).toBeVisible();
  await expect(page.getByText('Consecuencia relacionada').first()).toBeVisible();
  await page.locator('details > summary').click();
  await expect(page.getByText('Tu decisión final deriva de haber considerado suficiente una búsqueda que aún presentaba una brecha material.')).toBeVisible();
  await expect(page.getByText('Doble penalización')).toHaveCount(0);
});
