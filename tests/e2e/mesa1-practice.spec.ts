import { registerSearchAssessment } from './helpers/search-registration';
import { registerRouting } from './helpers/routing-registration';
import { expect, test, type Page } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';
import { registerReception } from './helpers/reception-registration';

async function enterPractice(page: Page, seed = 4242): Promise<void> {
  await page.goto(`/?mesa1Seed=${seed}`);
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.locator('.dg-mission-info summary').click();
  await expect(page.locator('.dg-mission-info')).toContainText('En Práctica el progreso no se conserva si recargas la página');
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
}

async function submitTriage(page: Page): Promise<void> {
  await openOfficeStation(page, 'Bandeja de solicitudes');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  const tasks = sheet.locator('.golden-desk__tasks');
  const form = sheet.locator('.mesa1-task__form');
  await tasks.getByRole('button', { name: /Información solicitada/ }).click();
  await form.getByRole('button').first().click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await tasks.getByRole('button', { name: /Aclaración/ }).click();
  await form.getByRole('button', { name: /La solicitud permite continuar/ }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await tasks.getByRole('button', { name: /Competencia/ }).click();
  await form.getByRole('button', { name: 'Competencia parcial' }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await tasks.getByRole('button', { name: /Publicación/ }).click();
  await form.getByRole('button', { name: 'La información no está publicada' }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await registerReception(page);
}

async function completedStages(page: Page): Promise<string[]> {
  return page.locator('.mesa1-progress__step.is-complete .mesa1-progress__label').allTextContents();
}

async function returnFromPracticeFeedback(page: Page): Promise<void> {
  await page.getByRole('button', { name: await page.locator('[data-testid=reception-document-desk],[data-testid=golden-reception-acting-sheet],[data-testid=routing-document-desk],[data-testid=search-document-desk]').count() ? 'Volver a la oficina' : 'Volver al diorama' }).click();
}

async function openOutput(page: Page, expectedOpen: boolean): Promise<boolean> {
  await openOfficeStation(page, 'Salida');
  const output = page.getByRole('group', { name: /Actuaci/ });
  if (expectedOpen) await expect(output).toBeVisible();
  else await expect(output).toHaveCount(0);
  return output.count().then((count) => count === 1);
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
  await expect(page.locator('.scene-shell__instruction')).toContainText('Siguiente acción: abre la estación Recepción');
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
  const caseTitle = await page.locator('.scene-shell__heading h1').textContent();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  const taskContext = page.locator('.mesa1-task__case-context');
  await expect(taskContext).toHaveAttribute('data-case-id', caseId ?? '');
  await expect(taskContext).toContainText('Expediente de práctica');
  await expect(taskContext).toContainText(caseTitle ?? '');
  await expect(taskContext).not.toContainText(caseId ?? '');
  await page.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button').first().click();
  await expect(page.getByText('Selecciona todas las opciones que consideres aplicables.')).toBeVisible();
  await expect(page.getByText(/Anotar mantiene tus selecciones en este borrador/)).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('button', { name: 'Bandeja de solicitudes' })).toHaveAttribute('aria-pressed', 'true');
  expect(await completedStages(page)).toEqual([]);

  await openOfficeStation(page, 'Bandeja de solicitudes');
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  const tasks = sheet.locator('.golden-desk__tasks');
  const form = sheet.locator('.mesa1-task__form');
  await expect(form.getByRole('group', { name: '¿Qué información se solicita?' }).locator('.mesa1-choice.is-selected')).toHaveCount(1);
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await tasks.getByRole('button', { name: /Aclaración/ }).click();
  await form.getByRole('button', { name: /La solicitud permite continuar/ }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await tasks.getByRole('button', { name: /Competencia/ }).click();
  await form.getByRole('button', { name: 'Competencia parcial' }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await tasks.getByRole('button', { name: /Publicación/ }).click();
  await form.getByRole('button', { name: 'La información no está publicada' }).click();
  await sheet.getByRole('button', { name: 'Anotar valoración' }).click();
  await registerReception(page);
  const triageStatus = page.locator('[role="status"][data-decision-point-id]');
  const triageDecisionPointId = await triageStatus.getAttribute('data-decision-point-id');
  expect(triageDecisionPointId).toBe('mesa1-request-triage');
  decisions.push(`${triageDecisionPointId}: ${(await triageStatus.textContent()) ?? ''}`);
  await returnFromPracticeFeedback(page);
  const afterTriage = await completedStages(page);
  expect(afterTriage).toEqual(['Recepción']);
  await expect(page.locator('.scene-shell__instruction')).toContainText('Recepción quedó registrada. Siguiente acción: continúa en Turnado.');
  expect(await openOutput(page, false)).toBe(false);
  await openOfficeStation(page, 'Directorio y turnado');
  await page.getByRole('list', {name:'Áreas del expediente'}).getByRole('button', { name: /Área responsable de la información/ }).click();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('aria-pressed', 'true');
  expect(await completedStages(page)).toEqual(['Recepción']);

  await openOfficeStation(page, 'Directorio y turnado');
  await expect(page.getByRole('list', {name:'Áreas del expediente'}).getByRole('button', { name: /Área responsable de la información/ })).toHaveAttribute('aria-pressed', 'true');
  await registerRouting(page);
  const routingStatus = page.locator('[role="status"][data-decision-point-id]');
  const routingDecisionPointId = await routingStatus.getAttribute('data-decision-point-id');
  expect(routingDecisionPointId).toBe('mesa1-area-routing');
  decisions.push(`${routingDecisionPointId}: ${(await routingStatus.textContent()) ?? ''}`);
  await returnFromPracticeFeedback(page);
  const afterRouting = await completedStages(page);
  expect(afterRouting).toEqual(['Recepción', 'Turnado']);
  await expect(page.locator('.scene-shell__instruction')).toContainText('Siguiente acción: abre la estación Búsqueda');
  expect(await openOutput(page, false)).toBe(false);

  await openOfficeStation(page, 'Archivo');
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await registerSearchAssessment(page);
  const searchStatus = page.locator('[role="status"][data-decision-point-id]');
  const searchDecisionPointId = await searchStatus.getAttribute('data-decision-point-id');
  expect(searchDecisionPointId).toBe('mesa1-search-assessment');
  decisions.push(`${searchDecisionPointId}: ${(await searchStatus.textContent()) ?? ''}`);
  await returnFromPracticeFeedback(page);
  const afterSearch = await completedStages(page);
  expect(afterSearch).toEqual(['Recepción', 'Turnado', 'Búsqueda']);
  await expect(page.locator('.scene-shell__instruction')).toContainText('Siguiente acción: abre la estación Salida');

  const outputOpenedAfterPrerequisites = await openOutput(page, true);
  expect(outputOpenedAfterPrerequisites).toBe(true);
  await expect(page.getByRole('heading', { name: 'Preparación de salida', exact: true })).toBeVisible();
  return { renderer, afterTriage, afterRouting, afterSearch, decisions, outputInitiallyOpened, outputOpenedAfterPrerequisites };
}

test('Practice starts when no deterministic seed is configured', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  const caseMeta = page.locator('.mesa1-experience__case-meta');
  await expect(caseMeta).toBeVisible();
  await expect(caseMeta).toContainText(/Caso\s*\d+ de \d+/i);
  const variantId = await caseMeta.getAttribute('data-case-variant-id');
  const caseId = await caseMeta.getAttribute('data-case-id');
  expect(variantId).toMatch(/_/);
  expect(caseId).toMatch(/-/);
  await expect(page.locator('body')).not.toContainText(variantId!);
  await expect(page.locator('body')).not.toContainText(caseId!);
  await expect(caseMeta).not.toContainText(/código|_V\d+/i);
});

test('Practice gates response preparation until the earlier office actions are recorded', async ({ page }) => {
  await enterPractice(page);
  await page.getByRole('button', { name: /Salida y notificaci/ }).click();
  const context = page.locator('.mesa1-office-hud__context');
  await expect(context).toContainText('No disponible');
  await expect(context.getByRole('button', { name: 'Abrir actividad' })).toBeDisabled();
  await expect(page.getByRole('group', { name: /Actuaci/ })).toHaveCount(0);
});

test('Practice allows revision and selects another case without replacing history', async ({ page }) => {
  test.setTimeout(60000);
  await enterPractice(page, 4243);
  const previousCase = await page.locator('.scene-shell__heading h1').textContent();
  await submitTriage(page);

  await expect(page.getByRole('heading', { name: /Decisión registrada|Revisa tu actuación/ })).toBeVisible();
  await expect(page.getByRole('status')).toHaveAttribute('data-decision-point-id', 'mesa1-request-triage');
  await expect(page.getByRole('status')).toContainText('Decisión registrada en el expediente de práctica');

  await page.getByRole('button', { name: 'Revisar decisión' }).click();
  await expect(page.getByRole('group', { name: '¿Qué información se solicita?' }).locator('.mesa1-choice.is-selected')).toHaveCount(1);
  await registerReception(page);
  await expect(page.getByRole('heading', { name: /Decisión registrada|Revisa tu actuación/ })).toBeVisible();

  await page.getByRole('button', { name: 'Intentar otro caso de práctica' }).click();
  await expect(page.locator('.scene-shell__heading h1')).toBeVisible();
  await expect(page.locator('.scene-shell__heading h1')).not.toHaveText(previousCase ?? '');
  await expect(page.getByRole('status').filter({ hasText: 'Historial conservado: 1' })).toContainText('Historial conservado: 1');
});

test('reduced-motion 2D fallback keeps the same case and decision command', async ({ browser }) => {
  test.setTimeout(60000);
  const regularContext = await browser.newContext();
  const regularPage = await regularContext.newPage();
  await enterPractice(regularPage);
  const regularCase = await regularPage.locator('.scene-shell__heading h1').textContent();
  await submitTriage(regularPage);
  const regularCommand = await regularPage.locator('[role=status][data-decision-point-id]').textContent();
  await regularContext.close();

  const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await enterPractice(reducedPage);
  const reducedCase = await reducedPage.locator('.scene-shell__heading h1').textContent();
  await submitTriage(reducedPage);
  const reducedCommand = await reducedPage.locator('[role=status][data-decision-point-id]').textContent();

  expect(reducedCase).toBe(regularCase);
  expect(reducedCommand).toBe(regularCommand);
  await reducedContext.close();
});

test('complete Mesa 1 Practice flow preserves drafts, gates Output, and matches the 2D fallback', async ({ browser }) => {
  // Two full journeys plus WebGL context/trace teardown share this budget.
  // Keep individual assertions unchanged while allowing parallel software rendering.
  test.setTimeout(120000);
  const regularContext = await browser.newContext({ reducedMotion: 'no-preference' });
  const regularPage = await regularContext.newPage();
  const regularResult = await completeMesa1PracticeFlow(regularPage, 'WEBGL_3D');
  await regularContext.close();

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
  await reducedContext.close();
});

test('Practice clearly closes after four controller-recorded decisions', async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterPractice(page);
  await submitTriage(page);
  await returnFromPracticeFeedback(page);

  await openOfficeStation(page, 'Directorio y turnado');
  await page.getByRole('list', {name:'Áreas del expediente'}).getByRole('button', { name: /Área responsable de la información/ }).click();
  await registerRouting(page);
  await returnFromPracticeFeedback(page);

  await openOfficeStation(page, 'Archivo');
  await page.getByRole('button', { name: 'La evidencia permite continuar' }).click();
  await registerSearchAssessment(page);
  await returnFromPracticeFeedback(page);

  await openOfficeStation(page, 'Salida y notificación');
  await page.getByRole('group', { name: 'Actuación de salida' }).getByRole('button').first().click();
  await page.getByRole('button', { name: 'Registrar salida' }).click();
  await expect(page.getByRole('dialog', { name: 'Revisar y registrar' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByRole('heading', { name: 'Práctica completada' })).toBeVisible();
  await expect(page.getByText('4 etapas realizadas · 4 decisiones registradas.')).toBeVisible();
  await expect(page.getByText('Completar el flujo no implica validación jurídica de tus decisiones.')).toBeVisible();
  await page.getByRole('button', { name: 'Revisar recorrido' }).click();
  await expect(page.locator('.scene-shell__instruction')).toContainText('La misión está completa');
  await expect(page.getByRole('button', { name: 'Iniciar otra práctica' })).toHaveCount(0);
});
