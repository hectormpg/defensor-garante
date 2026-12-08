import { expect, test, type Page } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';
import { annotateAndRegisterUnifiedReception } from './helpers/reception-registration';
import { registerRouting } from './helpers/routing-registration';
import { registerSearchAssessment } from './helpers/search-registration';

async function completeMesa1PracticeCase(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await expect(page.getByRole('navigation', { name: 'Etapas del expediente' })).toBeVisible();

  // 1. Recepción
  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(page.locator('.golden-desk')).toBeVisible({ timeout: 15000 });
  await annotateAndRegisterUnifiedReception(page, {
    requestedOptions: ['Montos de remuneraciones pagadas'],
    clarification: 'La solicitud permite continuar',
    competence: 'Competencia parcial',
    publication: 'La información no está publicada',
  });
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  // 2. Turnado
  await openOfficeStation(page, 'Directorio y turnado');
  const routingDesk = page.getByTestId('routing-document-desk');
  await expect(routingDesk).toBeVisible({ timeout: 15000 });
  const areas = routingDesk.getByRole('list', { name: 'Áreas del expediente' }).getByRole('button');
  await areas.first().click();
  await registerRouting(page);
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  // 3. Búsqueda
  await openOfficeStation(page, 'Archivo');
  const searchDesk = page.getByTestId('search-document-desk');
  await expect(searchDesk).toBeVisible({ timeout: 15000 });
  const sources = searchDesk.locator('.evidence-reader__open');
  if ((await sources.count()) > 1) {
    await sources.nth(1).click();
  } else {
    await sources.first().click();
  }
  await page.getByRole('button', { name: 'Preparar valoración', exact: true }).click();
  await page.getByRole('button', { name: 'La evidencia permite continuar', exact: true }).click();
  await registerSearchAssessment(page);
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  // 4. Salida y cierre de Mesa 1
  await openOfficeStation(page, 'Salida y notificación');
  const outcomes = page.locator('.mesa1-choice-grid .mesa1-choice');
  await expect(outcomes.first()).toBeVisible({ timeout: 15000 });
  await outcomes.last().click();
  await page.getByRole('button', { name: 'Registrar salida' }).click();
  const confirmOutputDialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(confirmOutputDialog).toBeVisible();
  await confirmOutputDialog.getByRole('button', { name: 'Confirmar registro' }).click();
}

test.describe('Bloque 16 · Flujo continuo multi-mesa en expedientes', () => {
  test('UG-2026-0215: Mesa 1 -> Mesa 2 en Sala 3D preserva antecedentes, concluye expediente y abre constancia final con persistencia tras recarga', async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?mesa1Seed=4242');

    await page.getByTestId('open-case-3d-UG-2026-0215').click();
    await completeMesa1PracticeCase(page);

    // Chained button after Mesa 1 completion -> enters Mesa 2 preserving 3D mode
    const continueM2 = page.getByTestId('mesa1-continue-to-mesa2');
    await expect(continueM2).toBeVisible();
    await continueM2.click();

    await expect(page.getByTestId('mesa2-3d-room')).toBeVisible();
    await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);

    const hud = page.getByTestId('room-navigation-hud');
    await hud.locator('[data-point-id="CONVOCATORIA"]').click();
    await expect(hud.locator('.mesa1-office-hud__context')).toContainText('Convocatoria', { timeout: 10000 });
    const openHudBtn = hud.getByRole('button', { name: 'Abrir actividad' });
    await expect(openHudBtn).toBeEnabled({ timeout: 10000 });
    await openHudBtn.click();
    await expect(page.locator('[data-scene-id="MESA2_CONVOCATORIA"]')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('[data-scene-id="MESA2_CONVOCATORIA"]')).toContainText('UT-UG/REM-2026/0215');
    await page.getByRole('button', { name: /Registrar lectura y pasar al Módulo de Análisis/i }).click();

    const testado = page.getByTestId('mesa2-testado-desk');
    await expect(testado).toBeVisible();
    await expect(testado.getByTestId('mesa2-mesa1-antecedents')).toContainText('UT-UG/REM-2026/0215');

    await testado.getByRole('button', { name: 'Confirmar versión pública' }).click();
    await testado.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();

    const comite = page.getByTestId('mesa2-comite-desk');
    await comite.getByRole('button', { name: 'Revocar', exact: true }).click();
    await comite.getByText(/Rechazar declaratoria de inexistencia y ordenar entrega directa/).click();
    await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

    const viewConstanciaBtn = comite.getByTestId('mesa2-view-constancia');
    await expect(viewConstanciaBtn).toBeVisible();
    await viewConstanciaBtn.click();

    const modal = page.getByTestId('ug-case-constancia-modal-UG-2026-0215');
    await expect(modal).toBeVisible();
    await expect(modal.getByTestId('constancia-stage-mesa1')).toContainText('UT-UG/REM-2026/0215');
    await expect(modal.getByTestId('constancia-stage-mesa2')).toContainText('Revocada');
    await expect(modal.getByTestId('constancia-stage-mesa3')).toHaveCount(0);

    await page.getByTestId('ug-case-constancia-close').click();
    await expect(page.getByTestId('ug-case-status-UG-2026-0215')).toHaveText('Concluido');
    await expect(page.getByTestId('ug-casebank-counter')).toContainText('1/4');

    // Reload hydration preserves deliverables, badge, and Constancia CTA
    await page.reload();
    await expect(page.getByTestId('ug-case-status-UG-2026-0215')).toHaveText('Concluido');
    await expect(page.getByTestId('ug-casebank-counter')).toContainText('1/4');
    await page.getByTestId('view-constancia-UG-2026-0215').click();
    await expect(page.getByTestId('ug-case-constancia-modal-UG-2026-0215')).toBeVisible();
  });

  test('UG-2026-0142: Mesa 1 -> Mesa 2 -> Mesa 3 encadena antecedentes completos hasta constancia final y permite reiniciar', async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?mesa1Seed=4242');

    await page.getByTestId('open-case-3d-UG-2026-0142').click();
    await completeMesa1PracticeCase(page);

    await expect(page.getByTestId('mesa1-continue-to-mesa2')).toBeVisible();
    await page.getByTestId('mesa1-continue-to-mesa2').click();

    // Mesa 2 receives real Mesa 1 handoff
    const testado = page.getByTestId('mesa2-testado-desk');
    await expect(testado).toBeVisible();
    await expect(testado.getByTestId('mesa2-mesa1-antecedents')).toContainText('UT-UG/REM-2026/0142');

    const cleanDoc = page.getByTestId('mesa2-clean-document');
    for (const fieldId of ['nom_curp', 'nom_rfc', 'nom_empleado', 'nom_cuenta', 'nom_prestamo', 'nom_firma']) {
      await cleanDoc.locator(`[data-field-id="${fieldId}"]`).click();
    }
    await testado.getByRole('button', { name: 'Confirmar versión pública' }).click();
    await testado.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();

    const comite = page.getByTestId('mesa2-comite-desk');
    await comite.getByRole('button', { name: 'Modificar', exact: true }).click();
    await comite.getByText(/Proteger el pronunciamiento sobre existencia\/inexistencia como confidencial/).click();
    await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

    await expect(comite.getByTestId('mesa2-continue-to-mesa3')).toBeVisible();
    await comite.getByTestId('mesa2-continue-to-mesa3').click();

    // Mesa 3 receives accumulated Mesa 1 -> Mesa 2 dossier
    const adm = page.getByTestId('mesa3-admissibility-desk');
    await expect(adm).toBeVisible();
    await expect(adm.getByTestId('mesa3-accumulated-antecedents')).toContainText('UT-UG/REM-2026/0142');
    await expect(adm.getByTestId('mesa3-accumulated-antecedents')).toContainText('MODIFICADA');
    await adm.getByRole('button', { name: 'Admitir a estudio de fondo', exact: true }).click();
    await adm.getByTestId('mesa3-validate-admissibility').click();
    await adm.getByRole('button', { name: /Ir a Estudio de Fondo/ }).click();

    const res = page.getByTestId('mesa3-resolution-desk');
    await expect(res.getByTestId('mesa3-resolution-mesa1-summary')).toContainText('UT-UG/REM-2026/0142');
    await res.getByRole('button', { name: 'CONFIRMAR', exact: true }).click();
    await res.getByRole('button', { name: 'Emitir resolución vinculante' }).click();
    await res.getByRole('button', { name: /Continuar a Fase de Cumplimiento/ }).click();

    const comp = page.getByTestId('mesa3-compliance-desk');
    await comp.getByRole('button', { name: 'Sin actuaciones de cumplimiento requeridas', exact: true }).click();
    await comp.getByRole('button', { name: 'Sellar acuerdo de cumplimiento' }).click();

    await expect(comp.getByTestId('mesa3-view-constancia')).toBeVisible();
    await comp.getByTestId('mesa3-view-constancia').click();

    const modal = page.getByTestId('ug-case-constancia-modal-UG-2026-0142');
    await expect(modal).toBeVisible();
    await expect(modal.getByTestId('constancia-stage-mesa1')).toContainText('UT-UG/REM-2026/0142');
    await expect(modal.getByTestId('constancia-stage-mesa2')).toContainText('Modificada');
    await expect(modal.getByTestId('constancia-stage-mesa3')).toContainText('CONFIRMAR');
    await expect(modal.getByTestId('constancia-stage-mesa3')).toContainText('Admitido a estudio de fondo');

    await page.getByTestId('ug-case-constancia-close').click();
    await expect(page.getByTestId('ug-case-status-UG-2026-0142')).toHaveText('Concluido');

    // Reload persistence and clean reset back to Sin iniciar
    await page.reload();
    await expect(page.getByTestId('ug-case-status-UG-2026-0142')).toHaveText('Concluido');
    await page.getByTestId('reset-case-UG-2026-0142').click();
    await expect(page.getByTestId('ug-case-status-UG-2026-0142')).toHaveText('Sin iniciar');
  });
});
