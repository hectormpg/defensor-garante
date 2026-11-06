import { expect, test, type Page } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';

async function enterPracticeOffice(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
  await expect(page.getByRole('navigation', { name: 'Etapas del expediente' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Estaciones de la oficina' })).toBeVisible();
}

test('Testado formativo abre desde la oficina, registra y vuelve a la misma sesión', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterPracticeOffice(page);

  const caseId = await page.locator('.mesa1-experience__case-meta').getAttribute('data-case-id');
  const officeCanvas = page.locator('.mesa1-office__stage canvas');
  await expect(officeCanvas).toHaveCount(1);
  const webglActive = await officeCanvas.evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return Boolean(context && !context.isContextLost());
  });
  expect(webglActive).toBe(true);
  await page.waitForTimeout(1200);
  const stageState = await page.getByRole('navigation', { name: 'Etapas del expediente' }).locator('.mesa1-progress__step').evaluateAll((steps) => steps.map((step) => step.getAttribute('aria-label')));
  await expect(page.getByRole('navigation', { name: 'Etapas del expediente' }).locator('.mesa1-progress__step')).toHaveCount(4);
  await expect(page.getByRole('navigation', { name: 'Estaciones de la oficina' }).getByRole('button')).toHaveCount(6);
  await expect(page.getByRole('button', { name: 'Abrir ejercicio sintético de Testado' })).toBeVisible();
  await page.screenshot({ path: 'docs/audits/gate-8f2/evidence/01-office.png' });

  await openOfficeStation(page, 'Bandeja de solicitudes');
  await expect(page.getByRole('group', { name: '¿Qué información se solicita?' })).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('button', { name: 'Bandeja de solicitudes' })).toHaveAttribute('aria-pressed', 'true');
  await expect(officeCanvas).toHaveCount(1);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'docs/audits/gate-8f2/evidence/02-testado-contextual-access.png' });

  await page.getByRole('button', { name: 'Abrir ejercicio sintético de Testado' }).click();
  await expect(page.getByRole('heading', { name: 'Recibo de Nómina' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Navegación de Mesa 1' })).toBeHidden();
  await expect(page.getByText(/no constituye valoración jurídica ni certificación/)).toBeVisible();
  await page.screenshot({ path: 'docs/audits/gate-8f2/evidence/03-payroll-desk.png' });

  await page.getByRole('button', { name: /Plumón/ }).click();
  await page.getByRole('button', { name: 'RFC', exact: true }).click();
  await page.getByRole('button', { name: 'Revisar y registrar', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(page.getByText('Actuación registrada. El documento está en solo lectura.')).toBeVisible();
  await page.screenshot({ path: 'docs/audits/gate-8f2/evidence/04-registered.png' });
  await page.getByRole('button', { name: 'Consultar registro', exact: true }).click();

  await page.getByRole('button', { name: 'Volver a la mesa' }).click();
  await expect(page.getByRole('navigation', { name: 'Etapas del expediente' })).toBeVisible();
  await expect(page.locator('.mesa1-experience__case-meta')).toHaveAttribute('data-case-id', caseId ?? '');
  const returnedStageState = await page.getByRole('navigation', { name: 'Etapas del expediente' }).locator('.mesa1-progress__step').evaluateAll((steps) => steps.map((step) => step.getAttribute('aria-label')));
  expect(returnedStageState).toEqual(stageState);
  await expect(page.getByRole('navigation', { name: 'Etapas del expediente' }).locator('.mesa1-progress__step')).toHaveCount(4);
  await expect(page.getByRole('navigation', { name: 'Estaciones de la oficina' }).getByRole('button')).toHaveCount(6);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'docs/audits/gate-8f2/evidence/05-return-to-office.png' });
});

test('Testado también vuelve a la oficina 2D sin modificar el flujo de etapas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterPracticeOffice(page);
  await expect(page.locator('.mesa1-map')).toBeVisible();
  await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Estaciones de la oficina' }).getByRole('button')).toHaveCount(6);
  const stageState = await page.getByRole('navigation', { name: 'Etapas del expediente' }).locator('.mesa1-progress__step').evaluateAll((steps) => steps.map((step) => step.getAttribute('aria-label')));
  await page.getByRole('button', { name: 'Abrir ejercicio sintético de Testado' }).click();
  await expect(page.getByRole('heading', { name: 'Recibo de Nómina' })).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la mesa' }).click();
  await expect(page.locator('.mesa1-map')).toBeVisible();
  const returnedStageState = await page.getByRole('navigation', { name: 'Etapas del expediente' }).locator('.mesa1-progress__step').evaluateAll((steps) => steps.map((step) => step.getAttribute('aria-label')));
  expect(returnedStageState).toEqual(stageState);
});
