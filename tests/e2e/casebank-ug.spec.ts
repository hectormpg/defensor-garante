import { expect, test } from '@playwright/test';

test.describe('UGCaseBank longitudinal selector and fixed-facts gameplay', () => {
  test('home displays all 4 UG expedientes without <select> and with zero horizontal overflow in desktop and mobile', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/');

      const bank = page.getByTestId('ug-casebank-selector');
      await expect(bank).toBeVisible();
      for (const folio of ['UG-2026-0142', 'UG-2026-0215', 'UG-2026-0308', 'UG-2026-0419']) {
        await expect(page.getByTestId(`ug-case-card-${folio}`)).toBeVisible();
        await expect(page.getByTestId(`ug-case-status-${folio}`)).toHaveText('Sin iniciar');
      }
      await expect(page.locator('select')).toHaveCount(0);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }
  });

  test('UG-2026-0215 (Cero estadístico): confirms intact public document (0 redactions), rejects inexistence, accepts REVOKE + direct delivery and persists Concluido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await page.getByTestId('open-case-UG-2026-0215').click();

    const testado = page.getByTestId('mesa2-testado-desk');
    await expect(testado).toBeVisible();
    await expect(testado).toContainText('UG-2026-0215');
    await expect(testado).toContainText('Origen: Banco de Expedientes UG');
    await expect(testado).toContainText('Selecciona cualquier campo del documento');
    await expect(testado).not.toContainText('del recibo');

    const cleanDoc = page.getByTestId('mesa2-clean-document');
    await expect(cleanDoc).toContainText('enlace.dcsh@ugto.mx');
    await expect(cleanDoc).toContainText('ext. 3142');

    // Verify floating official remision email button & modal on Mesa 2
    await page.getByTestId('open-remision-email-btn').click();
    const remisionModal = page.getByTestId('solicitud-remision-modal');
    await expect(remisionModal).toBeVisible();
    await expect(remisionModal).toContainText('110197200021526');
    await expect(remisionModal).toContainText('"Solicito conocer el número total de denuncias formales por acoso');
    await expect(remisionModal).toContainText('transparencia@ugto.mx');
    await expect(remisionModal).toContainText('473-732-0006');
    await expect(remisionModal).toContainText('34, 36, 37, 38, 39, 40 y 50');
    await page.keyboard.press('Escape');
    await expect(remisionModal).toHaveCount(0);

    await testado.getByRole('button', { name: 'Confirmar versión pública' }).click();

    await expect(testado.getByTestId('mesa2-redaction-verdict')).toContainText('6/6 (100%)');
    await expect(testado.getByTestId('mesa2-under-redactions')).toHaveText('0');
    await expect(testado.getByTestId('mesa2-over-redactions')).toHaveText('0');

    await testado.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();
    const comite = page.getByTestId('mesa2-comite-desk');
    await expect(comite.getByTestId('mesa2-fixed-facts-dossier')).toBeVisible();
    await expect(comite).toContainText('cero estadístico', { ignoreCase: true });

    // Wrong: try confirming formal inexistence
    await comite.getByRole('button', { name: 'Confirmar', exact: true }).click();
    await comite.getByText(/Declarar inexistencia formal de la información/).click();
    await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();
    await expect(comite.getByTestId('mesa2-comite-errors')).toBeVisible();

    // Correct: Revocar and order direct delivery of 0
    await comite.getByRole('button', { name: 'Revocar', exact: true }).click();
    await comite.getByText(/Rechazar declaratoria de inexistencia y ordenar entrega directa/).click();
    await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

    await expect(comite.getByTestId('mesa2-comite-seal')).toContainText('COMITÉ DE TRANSPARENCIA UG · REVOCADA');
    await expect(comite.getByTestId('mesa2-mesa3-handoff-summary')).toContainText('Expediente concluido en Mesa 2');

    await comite.getByRole('button', { name: /Volver al Banco de Expedientes/ }).click();
    await expect(page.getByTestId('ug-case-status-UG-2026-0215')).toHaveText('Concluido');

    await page.reload();
    await expect(page.getByTestId('ug-case-status-UG-2026-0215')).toHaveText('Concluido');
  });

  test('UG-2026-0308 (Reserva prohibida por corrupción): revokes 5-year reservation by absolute exception and completes Mesa 3 longitudinal control', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await page.getByTestId('open-case-UG-2026-0308').click();

    const testado = page.getByTestId('mesa2-testado-desk');
    await expect(testado).toBeVisible();
    await expect(testado).toContainText('Origen: Banco de Expedientes UG');
    const cleanDoc = page.getByTestId('mesa2-clean-document');
    // Intentional 1 over-redaction on cor_hallazgo so Mesa 3 reviews a real redaction defect + valid Comité revoke
    for (const fieldId of ['cor_hallazgo', 'cor_domicilio_testigo', 'cor_curp_tercero', 'cor_firma_testigo']) {
      await cleanDoc.locator(`[data-field-id="${fieldId}"]`).click();
    }
    await testado.getByRole('button', { name: 'Confirmar versión pública' }).click();
    await expect(testado.getByTestId('mesa2-over-redactions')).toHaveText('1');
    await expect(testado.getByTestId('mesa2-under-redactions')).toHaveText('0');

    await testado.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();
    const comite = page.getByTestId('mesa2-comite-desk');
    await expect(comite.getByTestId('mesa2-fixed-harm-test-doc')).toContainText('5 años');

    // Wrong: try confirming 5-year reservation despite corruption acts
    await comite.getByRole('button', { name: 'Confirmar', exact: true }).click();
    await comite.getByText(/Confirmar reserva temporal por 5 años/).click();
    await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();
    await expect(comite.getByTestId('mesa2-comite-errors')).toBeVisible();

    // Correct: Revocar reservation by absolute exception
    await comite.getByRole('button', { name: 'Revocar', exact: true }).click();
    await comite.getByText(/Revocar la reserva por excepción absoluta/).click();
    await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

    await expect(comite.getByTestId('mesa2-comite-seal')).toContainText('COMITÉ DE TRANSPARENCIA UG · REVOCADA');
    await comite.getByRole('button', { name: /Continuar a Mesa 3/ }).click();

    // Mesa 3 Phase 1 (read-only day 8/15)
    const adm = page.getByTestId('mesa3-admissibility-desk');
    await expect(adm).toContainText('AG-UG-RRAIP-019-2026');
    await expect(adm.getByTestId('mesa3-fixed-facts-admissibility')).toContainText('Día hábil 8 de 15');
    await expect(adm.locator('input[type="number"]')).toHaveCount(0);
    await adm.getByRole('button', { name: 'Admitir a estudio de fondo' }).click();
    await adm.getByTestId('mesa3-validate-admissibility').click();
    await adm.getByRole('button', { name: /Ir a Estudio de Fondo y Resolución/ }).click();

    // Mesa 3 Phase 2 -> MODIFICAR because Mesa 2 hid cor_hallazgo
    const res = page.getByTestId('mesa3-resolution-desk');
    await expect(res.getByTestId('mesa3-inherited-over')).toHaveText('1');
    await res.getByRole('button', { name: 'MODIFICAR', exact: true }).click();
    await res.getByRole('button', { name: 'Emitir resolución vinculante' }).click();
    await expect(res.getByTestId('mesa3-resolution-seal')).toContainText('MODIFICAR');
    await res.getByRole('button', { name: /Continuar a Fase de Cumplimiento/ }).click();

    // Mesa 3 Phase 3 -> Fixed compliance facts (day 12, no report -> SUPERIOR_REQUIREMENT_7_DAYS)
    const comp = page.getByTestId('mesa3-compliance-desk');
    await expect(comp.getByTestId('mesa3-fixed-facts-compliance')).toContainText('12 días hábiles');
    await expect(comp.locator('input[type="number"]')).toHaveCount(0);
    await comp.getByRole('button', { name: /Requerimiento al superior jerárquico \(7 días hábiles\)/ }).click();
    await comp.getByRole('button', { name: 'Sellar acuerdo de cumplimiento' }).click();

    await expect(comp.getByTestId('mesa3-compliance-seal')).toContainText('ACUERDO REGISTRADO');
    await comp.getByRole('button', { name: /Volver al Banco de Expedientes/ }).click();
    await expect(page.getByTestId('ug-case-status-UG-2026-0308')).toHaveText('Concluido');
  });

  test('UG-2026-0419 (Ampliación disfrazada y acto consentido): filters IACIP 5/22 & 4/22 claims on day 12/15 and enforces MODIFICAR', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await page.getByTestId('open-case-UG-2026-0419').click();

    const adm = page.getByTestId('mesa3-admissibility-desk');
    await expect(adm).toContainText('AG-UG-RRAIP-022-2026');
    await expect(adm.getByTestId('mesa3-fixed-facts-admissibility')).toContainText('Día hábil 12 de 15');
    await expect(adm.locator('input[type="number"]')).toHaveCount(0);

    // Verify floating remision modal on Mesa 3 & mobile responsive layout without overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId('open-remision-email-btn').click();
    const remisionModal = page.getByTestId('solicitud-remision-modal');
    await expect(remisionModal).toBeVisible();
    await expect(remisionModal).toContainText('110197200041926');
    await expect(remisionModal).toContainText('transparencia@ugto.mx');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    ).toBe(true);
    await remisionModal.getByRole('button', { name: 'Cerrar' }).click();
    await expect(remisionModal).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 800 });

    // Wrong classification check
    await adm.getByTestId('mesa3-claim-c419_contratos_2025').getByRole('button', { name: 'Admitir a fondo' }).click();
    await adm.getByTestId('mesa3-claim-c419_padron_2025').getByRole('button', { name: /4\/22 IACIP/ }).click();
    await adm.getByTestId('mesa3-claim-c419_facturas_2024').getByRole('button', { name: 'Admitir a fondo' }).click();
    await adm.getByTestId('mesa3-claim-c419_anexo_obra_2025').getByRole('button', { name: 'Admitir a fondo' }).click();
    await adm.getByTestId('mesa3-validate-admissibility').click();
    await expect(adm.getByTestId('mesa3-admissibility-errors')).toBeVisible();

    // Correct classification (2 x 4/22, 1 x 5/22, 1 valid)
    await adm.getByTestId('mesa3-claim-c419_contratos_2025').getByRole('button', { name: /4\/22 IACIP/ }).click();
    await adm.getByTestId('mesa3-claim-c419_padron_2025').getByRole('button', { name: /4\/22 IACIP/ }).click();
    await adm.getByTestId('mesa3-claim-c419_facturas_2024').getByRole('button', { name: /5\/22 IACIP/ }).click();
    await adm.getByTestId('mesa3-claim-c419_anexo_obra_2025').getByRole('button', { name: 'Admitir a fondo' }).click();
    await adm.getByTestId('mesa3-validate-admissibility').click();

    await expect(adm.getByTestId('mesa3-admissibility-verdict')).toContainText('ADMISIÓN PARCIAL DEL AGRAVIO VÁLIDO');
    await adm.getByRole('button', { name: /Ir a Estudio de Fondo y Resolución/ }).click();

    const res = page.getByTestId('mesa3-resolution-desk');
    await expect(res.getByTestId('mesa3-filtered-litis-note')).toContainText('Criterio 4/22 IACIP');
    await expect(res.getByTestId('mesa3-filtered-litis-note')).toContainText('Criterio 5/22 IACIP');

    // REVOCAR must be rejected because 2 consented items stand firm
    await res.getByRole('button', { name: 'REVOCAR', exact: true }).click();
    await res.getByRole('button', { name: 'Emitir resolución vinculante' }).click();
    await expect(res.getByTestId('mesa3-resolution-errors')).toContainText('MODIFICAR');

    await res.getByRole('button', { name: 'MODIFICAR', exact: true }).click();
    await res.getByRole('button', { name: 'Emitir resolución vinculante' }).click();
    await expect(res.getByTestId('mesa3-resolution-seal')).toContainText('MODIFICAR');
    await res.getByRole('button', { name: /Continuar a Fase de Cumplimiento/ }).click();

    const comp = page.getByTestId('mesa3-compliance-desk');
    await expect(comp.getByTestId('mesa3-fixed-facts-compliance')).toContainText('7 días hábiles');
    await comp.getByRole('button', { name: /Cumplimiento verificado · Expediente archivado/ }).click();
    await comp.getByRole('button', { name: 'Sellar acuerdo de cumplimiento' }).click();

    await expect(comp.getByTestId('mesa3-compliance-seal')).toContainText('ACUERDO REGISTRADO');
    await comp.getByRole('button', { name: /Volver al Banco de Expedientes/ }).click();
    await expect(page.getByTestId('ug-case-status-UG-2026-0419')).toHaveText('Concluido');
  });
});
