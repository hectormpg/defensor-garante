import { expect, test } from '@playwright/test';
import { registerReception } from './helpers/reception-registration';

const evidencePath = 'docs/audits/gate-8k/evidence';

test('the optional introductory route teaches the first document action and returns to Turnado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar recorrido de Recepción' })).toBeVisible();
  await page.screenshot({ path: `${evidencePath}/00-mission-choice-desktop.png` });
  await page.getByRole('button', { name: 'Iniciar recorrido de Recepción' }).click();

  await expect(page.locator('.mesa1-experience__topbar h1')).toHaveText('Solicitud sobre remuneraciones institucionales');
  await expect(page.getByRole('button', { name: 'Abrir ejercicio sintético de Testado' })).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'Primera misión' })).toContainText('Bandeja de solicitudes');
  await page.screenshot({ path: `${evidencePath}/01-intro-office-desktop.png` });
  await page.getByRole('button', { name: 'Biblioteca normativa' }).click();
  await expect(page.locator('.mesa1-office-hud__context')).toContainText('no hay fuentes normativas verificadas');
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  await expect(page.getByRole('status')).toContainText('no tiene fuentes normativas Mesa 1 verificadas para consulta');
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

  const desk = page.getByTestId('reception-document-desk');
  await expect(desk.getByText(/Empieza leyendo la solicitud/)).toBeVisible();
  await expect(desk.getByText('Registro sintético de la solicitud con periodo y modalidad indicados.')).toBeVisible();
  await desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }).focus();
  await page.keyboard.press('Enter');
  await page.screenshot({ path: `${evidencePath}/02-document-desktop.png` });
  const evidence = desk.getByRole('region', { name: 'Bandeja de evidencias personales' });
  await expect.poll(() => page.evaluate(() => window.getSelection()?.toString() ?? '')).toContain('La persona solicitante pide los montos de remuneraciones pagadas');
  await expect(evidence.getByText(/La persona solicitante pide los montos de remuneraciones pagadas/)).toBeVisible();
  await evidence.getByLabel('Nota propia sobre el fragmento seleccionado').fill('Revisar el periodo pedido.');
  await evidence.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
  await expect(evidence.getByRole('list', { name: 'Mis anotaciones' }).getByText('Revisar el periodo pedido.')).toBeVisible();

  await desk.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button', { name: 'Montos de remuneraciones pagadas' }).click();
  await desk.getByRole('button', { name: 'La solicitud permite continuar' }).click();
  await desk.getByRole('button', { name: 'Competencia completa' }).click();
  await desk.getByRole('button', { name: 'La información no está publicada' }).click();
  await desk.getByRole('button', { name: 'Revisar y registrar' }).click();
  const review = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(review).toBeVisible();
  await page.screenshot({ path: `${evidencePath}/03-review-desktop.png` });
  await review.getByRole('button', { name: 'Confirmar registro' }).click();
  await expect(desk.getByRole('heading', { name: 'Actuación registrada', exact: true })).toBeVisible();
  await expect(desk.getByTestId('intro-next-cue')).toContainText('Siguiente actividad disponible: Turnado');
  await page.screenshot({ path: `${evidencePath}/04-registered-desktop.png` });
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();

  await expect(page.locator('.mesa1-experience__attempt-note[aria-live="polite"]')).toContainText('Siguiente acción: Turnado');
  await expect(page.getByRole('status').filter({ hasText: 'Recepción registrada' })).toContainText('Turnado');
  await expect(page.getByRole('button', { name: 'Directorio y turnado' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await page.screenshot({ path: `${evidencePath}/05-next-station-desktop.png` });
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  await expect(page.getByRole('region', { name: 'Bandeja de evidencias personales' }).getByRole('list', { name: 'Mis anotaciones' })).toContainText('Revisar el periodo pedido.');
});

test('the introductory route is usable on mobile and the next action stays visible after registration', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.screenshot({ path: `${evidencePath}/06-mission-choice-mobile.png` });
  await page.getByRole('button', { name: 'Iniciar recorrido de Recepción' }).click();
  await page.screenshot({ path: `${evidencePath}/06-intro-office-mobile.png` });
  await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
  await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();
  const desk = page.getByTestId('reception-document-desk');
  await expect(desk).toBeVisible();
  await page.screenshot({ path: `${evidencePath}/07-document-mobile.png` });
  await expect(desk.getByRole('button', { name: 'Revisar y registrar' })).toBeDisabled();
  await desk.getByRole('group', { name: '¿Qué información se solicita?' }).getByRole('button', { name: 'Montos de remuneraciones pagadas' }).click();
  await desk.getByRole('button', { name: 'La solicitud permite continuar' }).click();
  await desk.getByRole('button', { name: 'Competencia completa' }).click();
  await desk.getByRole('button', { name: 'La información no está publicada' }).click();
  await registerReception(page);
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Recepción registrada' })).toContainText('Turnado');
  await page.screenshot({ path: `${evidencePath}/08-next-station-mobile.png` });
  await expect(page.locator('body')).not.toHaveCSS('overflow-x', 'scroll');
});
