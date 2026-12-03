import { expect, test } from '@playwright/test';

test('Mesa 2 UG-2026-0142 enforces clean DOM without hints, generic labeled redaction boxes, deterministic verdict, UG Comite rules and Mesa 3 persistence', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await expect(page.getByRole('button', { name: /Entrar a Mesa 2/ })).toBeVisible();
  await page.getByRole('button', { name: /Entrar a Mesa 2/ }).click();

  const desk = page.getByTestId('mesa2-testado-desk');
  await expect(desk).toBeVisible();
  await expect(desk).toContainText('UG-2026-0142');
  await expect(desk.getByTestId('ug-procedural-clock')).toContainText('Día 4 de 5 hábiles · Respuesta');
  await expect(desk.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'amber');

  // Verify UG payroll receipt layout (PERCEPCIONES / DEDUCCIONES / NETO A PAGAR) and 6-digit NUE
  const cleanDoc = page.getByTestId('mesa2-clean-document');
  await expect(cleanDoc).toContainText('UNIVERSIDAD DE GUANAJUATO · RECIBO DE PAGO');
  await expect(cleanDoc).toContainText('104512');
  await expect(cleanDoc).toContainText('PERCEPCIONES');
  await expect(cleanDoc).toContainText('DEDUCCIONES');
  await expect(cleanDoc).toContainText('NETO A PAGAR');

  // Verify HelpTooltip (?) on Testado / Versión pública and NUE works with click and Escape
  await desk.getByTestId('help-trigger-nue').click();
  await expect(desk.getByTestId('help-popover-nue')).toContainText('Número Único de Empleado');
  await page.keyboard.press('Escape');
  await expect(desk.getByTestId('help-popover-nue')).toHaveCount(0);

  // Anti-leak invariant: zero dotted hints, zero semantic attributes, and uniform discrete hover on all 12 fields
  await cleanDoc.locator('[data-field-id="nom_nombre"]').hover();
  const hoverPublic = await cleanDoc.locator('[data-field-id="nom_nombre"]').evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, borderColor: s.borderTopColor, borderStyle: s.borderTopStyle, cursor: s.cursor };
  });
  await cleanDoc.locator('[data-field-id="nom_curp"]').hover();
  const hoverConfidential = await cleanDoc.locator('[data-field-id="nom_curp"]').evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, borderColor: s.borderTopColor, borderStyle: s.borderTopStyle, cursor: s.cursor };
  });

  expect(hoverPublic).toEqual(hoverConfidential);
  expect(hoverPublic.bg).not.toBe('rgba(0, 0, 0, 0)');
  expect(hoverPublic.borderStyle).not.toBe('dotted');

  const leakAudit = await cleanDoc.evaluate((root) => {
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.mesa2-field-btn')];
    const attrs = buttons.map((btn) =>
      [...btn.attributes].map((attr) => attr.name).filter((name) => /classif|sensitiv|expect|legal/i.test(name)),
    );
    return {
      buttonCount: buttons.length,
      leakedAttrNames: attrs.flat(),
      scrollOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

  expect(leakAudit.buttonCount).toBe(12);
  expect(leakAudit.leakedAttrNames).toEqual([]);
  expect(leakAudit.scrollOverflow).toBe(false);

  // Test Plumon Ambar generic label & term controls, then replace with Plumon Negro
  await desk.getByRole('button', { name: /Plumón Ámbar/ }).click();
  await expect(desk.getByLabel('Años de reserva')).toBeVisible();
  await cleanDoc.locator('[data-field-id="nom_empleado"]').click();
  await expect(cleanDoc.locator('[data-field-id="nom_empleado"]')).toHaveText(
    '[TESTADO: Número de empleado / usuario institucional · Reservada (3 años)]',
  );
  await desk.getByRole('button', { name: /Plumón Negro/ }).click();

  // Apply intentional marks: 1 over-redaction (nom_nombre) + omit nom_curp (1 under-redaction)
  for (const fieldId of ['nom_nombre', 'nom_rfc', 'nom_empleado', 'nom_cuenta', 'nom_prestamo', 'nom_firma']) {
    await cleanDoc.locator(`[data-field-id="${fieldId}"]`).click();
  }
  await expect(cleanDoc.locator('[data-field-id="nom_rfc"]')).toHaveText('[TESTADO: RFC · Confidencial]');
  await expect(cleanDoc.locator('[data-field-id="nom_empleado"]')).toHaveText(
    '[TESTADO: Número de empleado / usuario institucional · Confidencial]',
  );

  await desk.getByRole('button', { name: 'Confirmar versión pública' }).click();

  await expect(desk.getByTestId('mesa2-redaction-stamp')).toContainText('REGISTRADA');
  await expect(cleanDoc.getByTestId('mesa2-redaction-references')).toContainText('REFERENCIAS DE TESTADO - PÁG. 1');
  await expect(cleanDoc.getByTestId('mesa2-redaction-references')).toContainText('Art. 111 Fracc. I LTAIPEG');
  await expect(desk.getByTestId('mesa2-under-redactions')).toHaveText('1');
  await expect(desk.getByTestId('mesa2-over-redactions')).toHaveText('1');
  await expect(desk.getByTestId('mesa2-redaction-verdict')).toContainText('Sobretestado');
  await expect(desk.getByTestId('mesa2-redaction-verdict')).toContainText('Subtestado');

  // Transition to Comite UG session
  await desk.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();
  const comite = page.getByTestId('mesa2-comite-desk');
  await expect(comite).toBeVisible();
  await expect(comite.getByTestId('ug-procedural-clock')).toContainText('Día 3 de 4 hábiles · Comité UG');
  await expect(comite.getByTestId('ug-procedural-clock')).toHaveAttribute('data-clock-tone', 'amber');

  // Verify official 3 voting members + UT voice-only and desktop select compactness
  const membersList = comite.getByRole('list', { name: 'Integrantes del Comité de Transparencia UG' });
  await expect(membersList).toContainText('Secretaría General');
  await expect(membersList).toContainText('Oficina del Abogado General');
  await expect(membersList).toContainText('Defensoría de los Derechos Humanos en el Entorno Universitario');
  await expect(membersList).toContainText('Unidad de Transparencia (UT)');
  await expect(comite.getByTestId('ut-voice-only-badge')).toContainText('Voz sin voto');
  const maxSelectWidth = await membersList.evaluate((ul) =>
    Math.max(...[...ul.querySelectorAll('select')].map((s) => s.getBoundingClientRect().width)),
  );
  expect(maxSelectWidth).toBeLessThanOrEqual(180);

  // Verify responsive 390x844 layout on Comite & Testado without overflow or oversized header
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileComiteMetrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    headerHeight: Math.round(document.querySelector('[data-testid="mesa2-comite-desk"] .mesa2-header')!.getBoundingClientRect().height),
  }));
  expect(mobileComiteMetrics.overflow).toBe(false);
  expect(mobileComiteMetrics.headerHeight).toBeLessThanOrEqual(210);
  await page.setViewportSize({ width: 1280, height: 800 });

  // Verify Prueba de Dano builder & absolute exception automatic rejection
  await comite.getByLabel(/Someter clasificación de reserva temporal/).check();
  await comite.getByLabel(/actos de corrupción acreditados/i).check();
  await expect(comite.getByTestId('mesa2-prueba-de-dano-issues')).toContainText('Excepción absoluta');

  // Verify Criterio 1/16 IACIP / SO-012-2023 + Cero estadistico + Criterio SO/005/2024 rejections on Confirmar
  await comite.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await comite.getByLabel(/declarar inexistencia formal simultánea/).check();
  await comite.getByLabel(/cero estadístico/).check();
  await comite.getByLabel(/confirma o niega la existencia de la denuncia/).check();
  await comite.getByLabel(/Proteger el pronunciamiento/).uncheck();
  await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

  const errors = comite.getByTestId('mesa2-comite-errors');
  await expect(errors).toBeVisible();
  await expect(errors).toContainText('Criterio 1/16 IACIP / Acuerdo SO-012-2023');
  await expect(errors).toContainText('Cero Estadístico');
  await expect(errors).toContainText('Criterio SO/005/2024');
  await expect(errors).toContainText('Prueba de Daño');

  // Switch to valid resolution for UG-2026-0142, test legal basis distractor vs valid assembly, then emit
  await comite.getByLabel(/Someter clasificación de reserva temporal/).uncheck();
  await comite.getByLabel(/declarar inexistencia formal simultánea/).uncheck();
  await comite.getByLabel(/cero estadístico/).uncheck();
  await comite.getByLabel(/confirma o niega la existencia de la denuncia/).uncheck();
  await comite.getByLabel(/Proteger el pronunciamiento/).check();
  await comite.getByRole('button', { name: 'Modificar', exact: true }).click();

  await comite.getByTestId('mesa2-block-m2-142-distractor-inexistencia').click();
  await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();
  await expect(comite.getByTestId('mesa2-comite-errors')).toContainText('no aplica al expediente UG-2026-0142');

  await comite.getByTestId('mesa2-block-m2-142-distractor-inexistencia').click();
  await comite.getByTestId('mesa2-block-m2-142-so-005').click();
  await comite.getByTestId('mesa2-block-m2-142-ltaipeg-111').click();
  await expect(comite.getByTestId('mesa2-legal-blocks-count')).toContainText('2 bloques seleccionados');
  await comite.getByTestId('mesa2-motivation-preview').locator('summary').click();
  await expect(comite.getByTestId('mesa2-motivation-textarea')).toHaveValue(/Criterio SO\/005\/2024/);
  await expect(comite.getByTestId('mesa2-motivation-textarea')).toHaveValue(/artículos 26 fracción VIII/);

  await comite.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

  await expect(comite.getByTestId('mesa2-comite-seal')).toContainText('COMITÉ DE TRANSPARENCIA UG · MODIFICADA');
  await expect(comite.getByTestId('mesa2-mesa3-handoff-summary')).toContainText('1 subtestados · 1 sobretestados');

  // Reload and confirm Mesa 2 -> Mesa 3 longitudinal state persists with exact errors
  await page.reload();
  await page.getByRole('button', { name: /Entrar a Mesa 2/ }).click();
  await expect(page.getByTestId('mesa2-under-redactions')).toHaveText('1');
  await expect(page.getByTestId('mesa2-over-redactions')).toHaveText('1');
  await page.getByRole('tab', { name: /Sesión del Comité/ }).click();
  await expect(page.getByTestId('mesa2-comite-seal')).toContainText('COMITÉ DE TRANSPARENCIA UG · MODIFICADA');
  await expect(page.getByTestId('mesa2-mesa3-handoff-summary')).toContainText('1 subtestados · 1 sobretestados');
});
