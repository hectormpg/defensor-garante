import { expect, test, type Page } from '@playwright/test';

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
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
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
  await page.getByRole('button', { name: 'Directorio y turnado' }).click();
  for (const area of ['Unidad de diseño del programa', 'Equipo de operación de apoyos', 'Unidad de conciliación financiera']) {
    await page.getByRole('button', { name: new RegExp(area) }).click();
  }
  await expect(page.getByText(/consultó la vista electrónica sintética/)).toHaveCount(0);
  await expectNoEarlyEvaluationFeedback(page);
  await page.getByRole('button', { name: 'Registrar turnado' }).click();
}

test('Foundational Evaluation completa el expediente, conserva el resultado al recargar y permite sólo revisión', async ({ page }) => {
  await startFoundationalEvaluation(page);
  await submitFoundationalReception(page);

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toBeEnabled();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await expect(page.getByRole('button', { name: 'Registrar decisión' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Instrumentos de aprobación y convocatorias de cada ciclo' })).toBeDisabled();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  await submitFoundationalRouting(page);
  await page.getByRole('button', { name: 'Archivo' }).click();
  await expect(page.getByText(/La unidad revisó el registro sintético de instrumentos/)).toBeVisible();
  await expect(page.getByText(/La constancia no indica si se aplicó un filtro al ciclo 2024–2025/)).toBeVisible();
  await expect(page.getByText(/La unidad consultó las conciliaciones sintéticas/)).toBeVisible();
  await page.getByRole('button', { name: 'Falta acreditar una parte material de la búsqueda' }).click();
  await page.getByRole('button', { name: 'No se acredita la revisión del ciclo anterior' }).click();
  await page.getByRole('button', { name: 'No se documenta consulta de los paquetes de cierre' }).click();
  await page.getByRole('button', { name: 'Solicitar búsqueda adicional' }).click();
  await expectNoEarlyEvaluationFeedback(page);
  await page.getByRole('button', { name: 'Registrar valoración' }).click();

  await page.getByRole('button', { name: 'Salida y notificación' }).click();
  await page.getByRole('button', { name: 'Mantener abierto el expediente y solicitar búsqueda adicional' }).click();
  await expect(page.getByRole('button', { name: 'Continuar con análisis documental' })).toBeVisible();
  await expectNoEarlyEvaluationFeedback(page);
  await page.getByRole('button', { name: 'Registrar salida' }).click();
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
  await expect(page.getByRole('button', { name: 'Falta acreditar una parte material de la búsqueda' })).toBeDisabled();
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

  await page.getByRole('button', { name: 'Archivo' }).click();
  await page.getByRole('button', { name: 'La evidencia permite cerrar la búsqueda' }).click();
  await page.getByRole('button', { name: 'Registrar valoración' }).click();
  await page.getByRole('button', { name: 'Salida y notificación' }).click();
  await page.getByRole('button', { name: 'Continuar con análisis documental' }).click();
  await page.getByRole('button', { name: 'Registrar salida' }).click();
  await page.getByTestId('finalize-evaluation').click();

  await expect(page.getByRole('heading', { name: 'Error profesional principal' })).toBeVisible();
  await expect(page.getByText('Consecuencia relacionada').first()).toBeVisible();
  await page.locator('details > summary').click();
  await expect(page.getByText('Tu decisión final deriva de haber considerado suficiente una búsqueda que aún presentaba una brecha material.')).toBeVisible();
  await expect(page.getByText('Doble penalización')).toHaveCount(0);
});
