import { registerSearchAssessment } from './helpers/search-registration';
import { registerRouting } from './helpers/routing-registration';
import { expect, test } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';

async function expectNoEarlyFeedback(page: import('@playwright/test').Page): Promise<void> {
  await expect(page.getByText(/Decisión esperada|decisión alineada|área por reforzar|\bscore\b|Fundamento:/i)).toHaveCount(0);
}

test('Golden Evaluation finaliza, muestra el resultado, restaura la revisión y mantiene las decisiones bloqueadas', async ({ page }) => {
  await page.goto('/?mesa1Seed=20261029');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
  await expect(page.getByRole('button', { name: /Caso introductorio/ })).toContainText('Conoce la dinámica de Mesa 1 y el flujo de evaluación.');
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();

  await openOfficeStation(page, 'Bandeja de solicitudes');
  await page.getByRole('button', { name: 'Herramientas', exact: true }).click();
  for (const option of ['Copia del contrato', 'Vigencia', 'Monto', 'Objeto o actividades', 'Documentación de autorización y trámite']) {
    await page.getByRole('button', { name: option }).click();
  }
  await page.getByRole('button', { name: /Valorar aclaración/ }).click();
  await page.getByRole('button', { name: 'La solicitud permite continuar' }).click();
  await page.getByRole('button', { name: /Valorar competencia/ }).click();
  await page.getByRole('button', { name: 'Competencia completa' }).click();
  await page.getByRole('button', { name: /Revisar publicación/ }).click();
  await page.getByRole('button', { name: 'Parte de la información ya está publicada' }).click();
  await expectNoEarlyFeedback(page);
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('Resumen de valoraciones')).toBeVisible();
  const decisionSummary = page.getByRole('region', { name: 'Resumen de valoraciones' });
  for (const label of ['Información solicitada', 'Aclaración', 'Competencia', 'Publicación']) await expect(decisionSummary.getByText(label, { exact: true })).toBeVisible();
  await expect(decisionSummary.getByText('Copia del contrato')).toBeVisible();
  await expect(decisionSummary.getByText('La solicitud permite continuar')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia completa')).toBeVisible();
  await expect(decisionSummary.getByText('Parte de la información ya está publicada')).toBeVisible();
  for (const [editButton, toolButton] of [
    ['Editar identificación', 'Identificar información'],
    ['Editar aclaración', 'Valorar aclaración'],
    ['Editar competencia', 'Valorar competencia'],
    ['Editar publicación', 'Revisar publicación'],
  ]) {
    await expect(page.getByRole('button', { name: editButton })).toBeVisible();
    await page.getByRole('button', { name: editButton }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp(toolButton) })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Registrar decisión' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Editar competencia' }).click();
  await expect(page.getByRole('button', { name: 'Competencia completa' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Competencia parcial' }).click();
  await expectNoEarlyFeedback(page);
  await page.getByRole('button', { name: 'Registrar decisi\u00f3n' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia parcial')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia completa')).toHaveCount(0);
  await page.getByRole('button', { name: 'Editar competencia' }).click();
  await page.getByRole('button', { name: 'Competencia completa' }).click();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(decisionSummary.getByText('Competencia completa')).toBeVisible();
  await page.getByRole('button', { name: 'Seguir revisando' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Confirmar registro' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Seguir revisando' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByText('Respuesta registrada.', { exact: true })).toBeVisible();
  await expect(page.getByTestId('finalize-evaluation')).toBeDisabled();
  await expect(page.getByText('El cierre se habilita al registrar las cuatro etapas del expediente.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toHaveCount(0);

  await page.reload();
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toBeEnabled();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await page.getByRole('button', { name: 'Herramientas', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Registrar decisión' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Copia del contrato' })).toBeDisabled();
  await expect(page.getByText('Respuesta registrada')).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  await openOfficeStation(page, 'Directorio y turnado');
  await page.getByRole('button', { name: 'Dirección de Recursos Humanos · Contratos' }).click();
  await page.getByRole('button', { name: 'Dependencia solicitante del servicio' }).click();
  await expectNoEarlyFeedback(page);
  await registerRouting(page);
  await openOfficeStation(page, 'Archivo');
  await page.getByRole('button', { name: 'Búsqueda: DRH_CONTRATOS', exact: true }).click();
  await expect(page.getByText(/Módulo de contratos/)).toBeVisible();
  await page.getByRole('button', { name: 'Búsqueda: DEPENDENCIA_SOLICITANTE', exact: true }).click();
  await expect(page.getByText(/expediente administrativo sintético/)).toBeVisible();
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await expectNoEarlyFeedback(page);
  await registerSearchAssessment(page);

  await openOfficeStation(page, 'Salida y notificación');
  await page.getByRole('button', { name: 'Continuar a análisis de Mesa 2' }).click();
  await expectNoEarlyFeedback(page);
  await page.getByRole('button', { name: 'Registrar salida' }).click();
  await expect(page.getByTestId('finalize-evaluation')).toBeEnabled();
  await page.getByTestId('finalize-evaluation').click();

  await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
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
  await page.locator('details > summary').click();
  await page.getByRole('button', { name: 'Revisar recepción' }).click();
  await page.getByRole('button', { name: 'Herramientas', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copia del contrato' })).toBeDisabled();
  await page.getByRole('button', { name: 'Notas', exact: true }).click();
  await expect(page.getByLabel('Nota propia sobre el fragmento')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Anotar fragmento seleccionado' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Registrar decisión' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Herramientas', exact: true }).click();
  await expect(page.getByText('Respuesta registrada')).toBeVisible();
});
