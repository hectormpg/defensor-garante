import { expect, test, type Page } from '@playwright/test';

async function enterPractice(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByText(/Práctica permite conocer y ejercitar el procedimiento/)).toBeVisible();
  await expect(page.getByText('El progreso de Práctica no se conserva si recargas la página.')).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
}

async function submitTriage(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button').first().click();
  await page.getByRole('button', { name: /La solicitud permite continuar/ }).click();
  await page.getByRole('button', { name: 'Competencia parcial' }).click();
  await page.getByRole('button', { name: 'La información no está publicada' }).click();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
}

async function completedStages(page: Page): Promise<string[]> {
  return page.locator('.mesa1-progress__step.is-complete .mesa1-progress__label').allTextContents();
}

async function returnFromPracticeFeedback(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Volver al diorama' }).click();
}

async function openOutput(page: Page, expectedOpen: boolean): Promise<boolean> {
  await page.getByRole('button', { name: 'Salida y notificación' }).click();
  if (expectedOpen) {
    await expect(page.getByRole('group', { name: 'Actuación de salida' })).toBeVisible();
  } else {
    await expect(page.locator('.mesa1-experience > p[role="status"]')).toContainText('Antes de preparar la respuesta');
  }
  return page.getByRole('group', { name: 'Actuación de salida' }).count().then((count) => count === 1);
}

async function completeMesa1PracticeFlow(page: Page, renderer: 'WEBGL_3D' | 'FALLBACK_2D'): Promise<{
  readonly renderer: 'WEBGL_3D' | 'FALLBACK_2D' | 'CANVAS_WITHOUT_WEBGL';
  readonly afterTriage: string[];
  readonly afterRouting: string[];
  readonly afterSearch: string[];
  readonly decisions: string[];
  readonly outputInitiallyOpened: boolean;
  readonly outputOpenedAfterPrerequisites: boolean;
}> {
  await enterPractice(page);
  await expect(page.locator('.mesa1-experience__office')).toBeVisible();
  await expect(page.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toContainText('Siguiente acción: Recepción');
  const canvas = page.locator('.mesa1-office__stage canvas');
  if (renderer === 'WEBGL_3D') {
    await expect(canvas).toHaveCount(1);
    const liveWebglContext = await canvas.evaluate((element) => {
      const htmlCanvas = element as HTMLCanvasElement;
      const context = htmlCanvas.getContext('webgl2') ?? htmlCanvas.getContext('webgl');
      return Boolean(context && !context.isContextLost());
    });
    expect(liveWebglContext).toBe(true);
  } else {
    await expect(page.locator('.mesa1-map')).toBeVisible();
    await expect(canvas).toHaveCount(0);
  }
  const decisions: string[] = [];

  const outputInitiallyOpened = await openOutput(page, false);
  expect(outputInitiallyOpened).toBe(false);
  const caseId = await page.locator('.mesa1-experience__case-meta').getAttribute('data-case-id');
  const caseTitle = await page.locator('.mesa1-experience__topbar h1').textContent();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  const taskContext = page.locator('.mesa1-task__case-context');
  await expect(taskContext).toHaveAttribute('data-case-id', caseId ?? '');
  await expect(taskContext).toContainText('Expediente de práctica');
  await expect(taskContext).toContainText(caseTitle ?? '');
  await expect(taskContext).not.toContainText(caseId ?? '');
  await page.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button').first().click();
  await expect(page.getByText('Selecciona todas las opciones que consideres aplicables.')).toBeVisible();
  await expect(page.getByText('Las tarjetas seleccionadas son un borrador; la decisión se registra solo al confirmar al final.')).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('button', { name: 'Bandeja de solicitudes' })).toHaveAttribute('aria-pressed', 'true');
  expect(await completedStages(page)).toEqual([]);

  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await expect(page.getByRole('group', { name: '¿Qué información se solicita?' }).locator('.mesa1-choice.is-selected')).toHaveCount(1);
  await page.getByRole('button', { name: /La solicitud permite continuar/ }).click();
  await page.getByRole('button', { name: 'Competencia parcial' }).click();
  await page.getByRole('button', { name: 'La información no está publicada' }).click();
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  const triageStatus = page.locator('[role="status"][data-decision-point-id]');
  const triageDecisionPointId = await triageStatus.getAttribute('data-decision-point-id');
  expect(triageDecisionPointId).toBe('mesa1-request-triage');
  decisions.push(`${triageDecisionPointId}: ${(await triageStatus.textContent()) ?? ''}`);
  await returnFromPracticeFeedback(page);
  const afterTriage = await completedStages(page);
  expect(afterTriage).toEqual(['Recepción']);
  await expect(page.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toContainText('Siguiente acción: Turnado');
  expect(await openOutput(page, false)).toBe(false);
  await page.getByRole('button', { name: 'Directorio y turnado' }).click();
  await page.getByRole('button', { name: /Área responsable de la información/ }).click();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('aria-pressed', 'true');
  expect(await completedStages(page)).toEqual(['Recepción']);

  await page.getByRole('button', { name: 'Directorio y turnado' }).click();
  await expect(page.getByRole('button', { name: /Área responsable de la información/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Registrar turnado' }).click();
  const routingStatus = page.locator('[role="status"][data-decision-point-id]');
  const routingDecisionPointId = await routingStatus.getAttribute('data-decision-point-id');
  expect(routingDecisionPointId).toBe('mesa1-area-routing');
  decisions.push(`${routingDecisionPointId}: ${(await routingStatus.textContent()) ?? ''}`);
  await returnFromPracticeFeedback(page);
  const afterRouting = await completedStages(page);
  expect(afterRouting).toEqual(['Recepción', 'Turnado']);
  await expect(page.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toContainText('Siguiente acción: Búsqueda');
  expect(await openOutput(page, false)).toBe(false);

  await page.getByRole('button', { name: 'Archivo' }).click();
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await page.getByRole('button', { name: 'Registrar valoración' }).click();
  const searchStatus = page.locator('[role="status"][data-decision-point-id]');
  const searchDecisionPointId = await searchStatus.getAttribute('data-decision-point-id');
  expect(searchDecisionPointId).toBe('mesa1-search-assessment');
  decisions.push(`${searchDecisionPointId}: ${(await searchStatus.textContent()) ?? ''}`);
  await returnFromPracticeFeedback(page);
  const afterSearch = await completedStages(page);
  expect(afterSearch).toEqual(['Recepción', 'Turnado', 'Búsqueda']);
  await expect(page.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toContainText('Siguiente acción: Salida');

  const outputOpenedAfterPrerequisites = await openOutput(page, true);
  expect(outputOpenedAfterPrerequisites).toBe(true);
  await expect(page.getByRole('heading', { name: 'Preparar la salida del expediente' })).toBeVisible();
  return { renderer, afterTriage, afterRouting, afterSearch, decisions, outputInitiallyOpened, outputOpenedAfterPrerequisites };
}

test('Practice starts when no deterministic seed is configured', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await expect(page.locator('.mesa1-experience__case-meta')).toBeVisible();
  await expect(page.locator('.mesa1-experience__attempt-note').filter({ hasText: /Caso actual/ })).toContainText(/Caso actual\s*\d+ de \d+/i);
  const caseMeta = page.locator('.mesa1-experience__case-meta');
  await expect(caseMeta).toHaveText('Expediente de práctica');
  const variantId = await caseMeta.getAttribute('data-case-variant-id');
  const caseId = await caseMeta.getAttribute('data-case-id');
  expect(variantId).toMatch(/_/);
  expect(caseId).toMatch(/-/);
  await expect(page.locator('body')).not.toContainText(variantId!);
  await expect(page.locator('body')).not.toContainText(caseId!);
  await expect(page.locator('.mesa1-experience__attempt-note').filter({ hasText: /Caso actual/ })).not.toContainText(/código|_V\d+/i);
});

test('Practice gates response preparation until the earlier office actions are recorded', async ({ page }) => {
  await enterPractice(page);
  await page.getByRole('button', { name: 'Salida y notificación' }).click();
  await expect(page.getByRole('status')).toContainText('Antes de preparar la respuesta');
  await expect(page.getByLabel('Actuación de salida')).toHaveCount(0);
});

test('Practice allows revision and selects another case without replacing history', async ({ page }) => {
  await enterPractice(page);
  const previousCase = await page.locator('.mesa1-experience__topbar h1').textContent();
  await submitTriage(page);

  await expect(page.getByRole('heading', { name: 'Decisión registrada' })).toBeVisible();
  await expect(page.getByText('Este caso no tiene reglas Mesa 1 verificadas aplicables; solo se confirma el registro de las decisiones.')).toBeVisible();
  await expect(page.getByRole('status')).toHaveAttribute('data-decision-point-id', 'mesa1-request-triage');
  await expect(page.getByRole('status')).toContainText('Decisión registrada en el expediente de práctica');

  await page.getByRole('button', { name: 'Revisar decisión' }).click();
  await expect(page.getByRole('group', { name: '¿Qué información se solicita?' }).locator('.mesa1-choice.is-selected')).toHaveCount(1);
  await page.getByRole('button', { name: 'Registrar decisión' }).click();
  await expect(page.getByRole('heading', { name: 'Decisión registrada' })).toBeVisible();

  await page.getByRole('button', { name: 'Intentar otro caso de práctica' }).click();
  await expect(page.locator('.mesa1-experience__topbar h1')).toBeVisible();
  await expect(page.locator('.mesa1-experience__topbar h1')).not.toHaveText(previousCase ?? '');
  await expect(page.getByRole('status').filter({ hasText: 'Historial conservado: 1' })).toContainText('Historial conservado: 1');
});

test('reduced-motion 2D fallback keeps the same case and decision command', async ({ browser }) => {
  const regularContext = await browser.newContext();
  const regularPage = await regularContext.newPage();
  await enterPractice(regularPage);
  const regularCase = await regularPage.locator('.mesa1-experience__topbar h1').textContent();
  await submitTriage(regularPage);
  const regularCommand = await regularPage.getByRole('status').textContent();

  const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await enterPractice(reducedPage);
  const reducedCase = await reducedPage.locator('.mesa1-experience__topbar h1').textContent();
  await submitTriage(reducedPage);
  const reducedCommand = await reducedPage.getByRole('status').textContent();

  expect(reducedCase).toBe(regularCase);
  expect(reducedCommand).toBe(regularCommand);
  await regularContext.close();
  await reducedContext.close();
});

test('complete Mesa 1 Practice flow preserves drafts, gates Output, and matches the 2D fallback', async ({ browser }) => {
  const regularContext = await browser.newContext({ reducedMotion: 'no-preference' });
  const regularPage = await regularContext.newPage();
  const regularResult = await completeMesa1PracticeFlow(regularPage, 'WEBGL_3D');

  const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.emulateMedia({ reducedMotion: 'reduce' });
  const reducedResult = await completeMesa1PracticeFlow(reducedPage, 'FALLBACK_2D');
  await expect(reducedPage.locator('.mesa1-office__stage canvas')).toHaveCount(0);

  const { renderer: regularRenderer, ...regularFlow } = regularResult;
  const { renderer: reducedRenderer, ...reducedFlow } = reducedResult;
  expect(reducedRenderer).toBe('FALLBACK_2D');
  expect(reducedFlow).toEqual(regularFlow);
  if (regularRenderer === 'WEBGL_3D') {
    console.info('Mesa 1 E2E renderer verified: WebGL 2.5D/3D canvas.');
  } else {
    console.info(`Mesa 1 E2E renderer limitation: regular route resolved to ${regularRenderer}; no 3D coverage claimed.`);
    test.info().annotations.push({
      type: 'coverage-limit',
      description: `El contexto E2E regular resolvió a ${regularRenderer}; el recorrido regular no se reporta como cobertura 3D.`,
    });
  }
  await regularContext.close();
  await reducedContext.close();
});

test('Practice clearly closes after four controller-recorded decisions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterPractice(page);
  await submitTriage(page);
  await returnFromPracticeFeedback(page);

  await page.getByRole('button', { name: 'Directorio y turnado' }).click();
  await page.getByRole('button', { name: /Área responsable de la información/ }).click();
  await page.getByRole('button', { name: 'Registrar turnado' }).click();
  await returnFromPracticeFeedback(page);

  await page.getByRole('button', { name: 'Archivo' }).click();
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await page.getByRole('button', { name: 'Registrar valoración' }).click();
  await returnFromPracticeFeedback(page);

  await page.getByRole('button', { name: 'Salida y notificación' }).click();
  await page.getByRole('group', { name: 'Actuación de salida' }).getByRole('button').first().click();
  await page.getByRole('button', { name: 'Registrar salida' }).click();
  await expect(page.getByRole('heading', { name: 'Práctica completada' })).toBeVisible();
  await expect(page.getByText('4 etapas realizadas · 4 decisiones registradas.')).toBeVisible();
  await expect(page.getByText('Completar el flujo no implica validación jurídica de tus decisiones.')).toBeVisible();
  await page.getByRole('button', { name: 'Revisar recorrido' }).click();
  await expect(page.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toHaveText('Práctica completada');
  await expect(page.getByRole('button', { name: 'Iniciar otra práctica' })).toHaveCount(0);
});
