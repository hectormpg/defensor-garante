import { expect, test } from '@playwright/test';

test('Mesa 3 Autoridad Garante consumes Mesa 2 UG-2026-0142 errors, validates admissibility/PIT/resolution/compliance and persists reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  // 1. Longitudinal handoff from Mesa 2 (1 over-redaction + 1 under-redaction) -> Mesa 3
  await expect(page.getByRole('button', { name: /Entrar a Mesa 3/ })).toBeVisible();
  await page.getByRole('button', { name: /Entrar a Mesa 2/ }).click();
  const cleanDoc = page.getByTestId('mesa2-clean-document');
  for (const fieldId of ['nom_nombre', 'nom_rfc', 'nom_empleado', 'nom_cuenta', 'nom_prestamo', 'nom_firma']) {
    await cleanDoc.locator(`[data-field-id="${fieldId}"]`).click();
  }
  await page.getByRole('button', { name: 'Confirmar versión pública' }).click();
  await page.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();
  await page.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();
  await page.getByRole('button', { name: /Continuar a Mesa 3/ }).click();

  // 2. Phase 1 — Admissibility (15-day clock, 5-day prevention, IACIP criteria)
  const adm = page.getByTestId('mesa3-admissibility-desk');
  await expect(adm).toBeVisible();
  await expect(adm).toContainText('AG-UG-RRAIP-014-2026');
  await expect(adm).toContainText('AUTORIDAD GARANTE UG');
  await expect(adm).not.toContainText(/mayo de 2026/i);
  await expect(adm.getByTestId('mesa3-admissibility-badge')).not.toContainText(/Mayo 2026/i);
  await expect(adm.getByTestId('ug-procedural-clock')).toContainText('Día 10 de 15 hábiles · Recurso');
  await expect(adm.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'green');

  // Extemporaneous (16 days)
  await adm.getByLabel('Días hábiles transcurridos').fill('16');
  await expect(adm.getByTestId('mesa3-admissibility-verdict')).toContainText('DESECHAMIENTO');
  await expect(adm.getByTestId('ug-procedural-clock')).toContainText('Día 16 de 15 hábiles · Recurso');
  await expect(adm.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'red');

  // IACIP 5/22 + 4/22 criteria
  await adm.getByLabel('Días hábiles transcurridos').fill('10');
  await adm.getByLabel(/Criterio 5\/22 IACIP/).check();
  await adm.getByLabel(/Criterio 4\/22 IACIP/).check();
  await expect(adm).toContainText('Criterio 5/22 IACIP');
  await expect(adm).toContainText('Criterio 4/22 IACIP');

  // Clear improcedencia & verify 5-day prevention
  await adm.getByLabel(/Criterio 5\/22 IACIP/).uncheck();
  await adm.getByLabel(/Criterio 4\/22 IACIP/).uncheck();
  await adm.getByLabel(/Faltan requisitos formales subsanables/).check();
  await expect(adm.getByTestId('mesa3-admissibility-verdict')).toContainText('PREVENCIÓN (5 DÍAS HÁBILES)');

  // Restore timely admission & advance
  await adm.getByLabel(/Faltan requisitos formales subsanables/).uncheck();
  await expect(adm.getByTestId('mesa3-admissibility-verdict')).toContainText('ADMITIDO A ESTUDIO DE FONDO');
  await adm.getByRole('button', { name: /Ir a Estudio de Fondo/ }).click();

  // 3. Phase 2 — Longitudinal grievance + Public Interest Test + Binding Resolution
  const res = page.getByTestId('mesa3-resolution-desk');
  await expect(res).toBeVisible();
  await expect(res.getByTestId('ug-procedural-clock')).toContainText('Día 14 de 20 hábiles · Fondo AG');
  await expect(res.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'green');
  await expect(res).toContainText('Expediente recibido de Mesa 1 y Mesa 2');
  await expect(res.getByTestId('mesa3-inherited-under')).toHaveText('1');
  await expect(res.getByTestId('mesa3-inherited-over')).toHaveText('1');
  await expect(res.getByTestId('mesa3-appellant-grievance')).toContainText('Nombre del servidor público');
  await expect(res.getByTestId('mesa3-appellant-grievance')).toContainText('CURP');
  await expect(res.getByTestId('mesa3-appellant-grievance')).not.toContainText('nom_nombre');
  await expect(res.getByTestId('mesa3-appellant-grievance')).not.toContainText('nom_curp');
  await expect(res).toContainText('Sobretestado de obligación de transparencia');
  await expect(res).toContainText('Subtestado con fuga de datos personales');
  await expect(res).not.toContainText('OVER_REDACTION_PUBLIC_OBLIGATION');
  await expect(res).not.toContainText('UNDER_REDACTION_PERSONAL_DATA_LEAK');
  await expect(res.getByTestId('mesa3-post-seal-suggested-sense')).toHaveCount(0);

  // CONFIRMAR must be blocked when real Mesa 2 defects exist
  await res.getByRole('button', { name: 'CONFIRMAR', exact: true }).click();
  await res.getByRole('button', { name: 'Emitir resolución vinculante' }).click();
  await expect(res.getByTestId('mesa3-resolution-errors')).toContainText('1 subtestados, 1 sobretestados');

  // Enable Public Interest Test (Idoneidad, Necesidad, Proporcionalidad), assemble legal basis blocks, and emit MODIFICAR
  await res.getByLabel(/Aplicar Prueba de Interés Público/).check();
  await expect(res.getByTestId('mesa3-public-interest-builder')).toContainText('3/3');
  await res.getByTestId('mesa3-block-m3-142-suplencia-nomina').click();
  await res.getByTestId('mesa3-block-m3-142-interes-publico-so005').click();
  await expect(res.getByTestId('mesa3-legal-blocks-count')).toContainText('2 bloques seleccionados');
  await res.getByTestId('mesa3-motivation-preview').locator('summary').click();
  await expect(res.getByTestId('mesa3-motivation-textarea')).toHaveValue(/suplencia de la queja/i);
  await res.getByRole('button', { name: 'MODIFICAR', exact: true }).click();
  await res.getByRole('button', { name: 'Emitir resolución vinculante' }).click();

  await expect(res.getByTestId('mesa3-resolution-seal')).toContainText('AUTORIDAD GARANTE UNIVERSITARIA · MODIFICAR');
  await expect(res.getByTestId('mesa3-post-seal-suggested-sense')).toContainText('MODIFICAR');
  await res.getByRole('button', { name: /Continuar a Fase de Cumplimiento/ }).click();

  // 4. Phase 3 — Compliance deadlines (10/3/5/7 days) & coercive measures / OIC vs archive
  const comp = page.getByTestId('mesa3-compliance-desk');
  await expect(comp).toBeVisible();

  await comp.getByLabel(/Entregó versión pública corregida/).uncheck();
  await comp.getByLabel('Días desde notificación').fill('12');
  await expect(comp.getByTestId('ug-procedural-clock')).toContainText('Día 12 de 10 hábiles · Cumplimiento');
  await expect(comp.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'red');
  await expect(comp.getByTestId('mesa3-compliance-outcome')).toContainText('Requerimiento al superior jerárquico (7 días hábiles)');

  await comp.getByLabel(/requerimiento al superior jerárquico por 7 días/).check();
  await comp.getByLabel(/Persiste el desacato/).check();
  await expect(comp.getByTestId('mesa3-compliance-outcome')).toContainText('Medidas de apremio y vista al Órgano Interno de Control');
  await expect(comp.getByTestId('mesa3-coercive-alert')).toContainText('Órgano Interno de Control');

  // Switch back to compliant execution & seal archival
  await comp.getByLabel(/Persiste el desacato/).uncheck();
  await comp.getByLabel(/requerimiento al superior jerárquico por 7 días/).uncheck();
  await comp.getByLabel('Días desde notificación').fill('9');
  await expect(comp.getByTestId('ug-procedural-clock')).toContainText('Día 9 de 10 hábiles · Cumplimiento');
  await expect(comp.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'amber');
  await comp.getByLabel(/Entregó versión pública corregida/).check();
  await comp.getByLabel(/vista al recurrente por 5 días/).check();
  await expect(comp.getByTestId('mesa3-compliance-outcome')).toContainText('Cumplimiento verificado · Expediente archivado');

  // Verify responsive 390x844 has zero horizontal overflow before sealing
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 800 });

  await comp.getByRole('button', { name: 'Sellar acuerdo de cumplimiento' }).click();
  await expect(comp.getByTestId('mesa3-compliance-seal')).toContainText('ACUERDO REGISTRADO');

  // Reload and enter Mesa 3 directly from home to verify persistence
  await page.reload();
  await page.getByRole('button', { name: /Entrar a Mesa 3/ }).click();
  await page.getByRole('tab', { name: /Estudio de Fondo/ }).click();
  await expect(page.getByTestId('mesa3-resolution-seal')).toContainText('AUTORIDAD GARANTE UNIVERSITARIA · MODIFICAR');
  await page.getByRole('tab', { name: /Cumplimiento y Apremio/ }).click();
  await expect(page.getByTestId('mesa3-compliance-outcome')).toContainText('Cumplimiento verificado · Expediente archivado');
});
