import { expect, test, type Page } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';
import { getOfficeOverviewCameraPose } from '../../src/features/mesa1/ui/officePresentation';

import { evidencePath } from './helpers/evidence';
async function enterOffice(page: Page, evaluation = false): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  if (evaluation) {
    await page.getByRole('button', { name: /^Evaluaci/ }).click();
    await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
    await page.getByRole('button', { name: /Iniciar evaluaci/ }).click();
  } else {
    await page.getByRole('button', { name: /Iniciar Pr/ }).click();
  }
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
}

test('mobile HUD indicates overflow, scrolls in both directions and reveals keyboard selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterOffice(page);
  const nav = page.getByRole('navigation', { name: 'Estaciones de la oficina' });
  const previous = page.getByRole('button', { name: 'Ver estaciones anteriores' });
  const next = page.getByRole('button', { name: 'Ver más estaciones' });
  await expect(next).toBeEnabled();
  await expect(previous).toBeDisabled();
  const pageY = await page.evaluate(() => window.scrollY);
  await next.click();
  await expect.poll(() => nav.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(previous).toBeEnabled();
  const output = nav.getByRole('button', { name: 'Salida y notificación', exact: true });
  await output.focus();
  await page.keyboard.press('Enter');
  await expect(output).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => output.evaluate((button) => {
    const row = button.closest('nav')!.getBoundingClientRect();
    const bounds = button.getBoundingClientRect();
    return bounds.left >= row.left && bounds.right <= row.right;
  })).toBe(true);
  await expect(next).toBeDisabled();
  expect(await page.evaluate(() => window.scrollY)).toBe(pageY);
  await page.screenshot({ path: evidencePath(`01-mobile-scroll-end-390.png`), fullPage: true });
  await previous.click();
  await expect.poll(() => nav.evaluate((element) => element.scrollLeft)).toBeLessThan(200);
  // Focusing an earlier station must reveal it without changing selection.
  const inbox = nav.getByRole('button', { name: 'Bandeja de solicitudes' });
  await inbox.focus();
  await expect(output).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(inbox).toHaveAttribute('aria-pressed', 'true');
  await expect(previous).toBeDisabled();
  await page.screenshot({ path: evidencePath(`02-mobile-focus-390.png`), fullPage: true });
  await page.setViewportSize({ width: 740, height: 900 });
  await expect(next).toBeHidden();
  await expect(previous).toBeHidden();
});

test('context collapses without losing selection or opening an activity, then reopens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterOffice(page);
  const inbox = page.getByRole('button', { name: 'Bandeja de solicitudes', exact: true });
  await inbox.click();
  const context = page.locator('.mesa1-office-hud__context');
  const toggle = context.locator('summary');
  await toggle.click();
  await expect(context).not.toHaveAttribute('open');
  await expect(inbox).toHaveAttribute('aria-pressed', 'true');
  await expect(context.getByRole('button', { name: 'Abrir actividad' })).toBeHidden();
  await expect(page.locator('.mesa1-task')).toHaveCount(0);
  await page.screenshot({ path: evidencePath(`03-mobile-collapsed-390.png`), fullPage: true });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(context).toHaveAttribute('open', '');
  await context.getByRole('button', { name: 'Abrir actividad' }).click();
  await expect(page.locator('.mesa1-task')).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(inbox).toHaveAttribute('aria-pressed', 'true');
  await expect(context.getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await page.screenshot({ path: evidencePath(`04-mobile-return-fallback-390.png`), fullPage: true });
});

for (const width of [320, 390, 1366, 1440]) {
  test(`procedure remains neutral without sequential locks or hints at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 680 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enterOffice(page, true);
    const stages = page.getByRole('navigation', { name: 'Etapas del expediente' });
    await expect(stages.locator('[aria-current="step"]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Directorio y turnado', exact: true }).click();
    await expect(stages.locator('[aria-current="step"]')).toHaveCount(0);
    const context = page.locator('.mesa1-office-hud__context');
    await expect(context).toContainText('Estación seleccionada');
    await expect(context).toContainText('Pendiente');
    await expect(context).not.toContainText(/No disponible|Completa primero/);
    await expect(context.getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
    await expect(page.getByTestId('finalize-evaluation')).toBeDisabled();
    await expect(page.locator('.scene-shell__instruction[aria-live]')).toContainText('sin pistas ni orden guiado');
    await expect(page.locator('.scene-shell__instruction[aria-live]')).not.toContainText('Siguiente acción');
    await expect(stages.locator('.mesa1-progress__step')).toHaveCount(4);
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      headerHeight: document.querySelector('.mesa1-experience__topbar')!.getBoundingClientRect().height,
      stagesHeight: document.querySelector('.mesa1-progress')!.getBoundingClientRect().height,
      mapLabelOverflow: [...document.querySelectorAll('.mesa1-map__zone span')].some((label) => {
        const zone = label.parentElement!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(label);
        const text = range.getBoundingClientRect();
        return text.left < zone.left || text.right > zone.right;
      }),
      overflowing: [...document.querySelectorAll('body *')].filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1).map((element) => ({ tag: element.tagName, className: element.className, right: element.getBoundingClientRect().right })),
    }));
    expect(layout.overflow, JSON.stringify(layout)).toBe(false);
    expect(layout.mapLabelOverflow, JSON.stringify(layout)).toBe(false);
    if (width < 680) {
      expect(layout.headerHeight).toBeLessThan(200);
      expect(layout.stagesHeight).toBeLessThan(100);
    }
    await page.screenshot({ path: evidencePath(`05-locked-evaluation-${width}.png`), fullPage: true });
  });
}

test.describe('touch input in the mobile 3D office', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('swipes the station row and selects with a real touch', async ({ page, context }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 390, height: 844 });
    await enterOffice(page);
    await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);
    await expect(page.locator('.mesa1-office[data-render-state="ready"]')).toBeVisible();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: evidencePath(`06-mobile-3d-initial-390.png`), fullPage: true });
    const nav = page.getByRole('navigation', { name: 'Estaciones de la oficina' });
    const bounds = await nav.boundingBox();
    if (!bounds) throw new Error('Station row is not visible');
    const cdp = await context.newCDPSession(page);
    const x = bounds.x + bounds.width - 10;
    const y = bounds.y + bounds.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let step = 1; step <= 5; step++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - step * 30, y }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => nav.evaluate((element) => element.scrollLeft)).toBeGreaterThan(20);
    await page.getByRole('button', { name: 'Ver más estaciones' }).tap();
    const output = nav.getByRole('button', { name: 'Salida y notificación', exact: true });
    await output.tap();
    await expect(output).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.mesa1-office-hud__context')).toContainText('Registra primero Recepción, Turnado y Búsqueda.');
    await expect(page.locator('.mesa1-office-hud__open')).toBeDisabled();
    await page.waitForTimeout(700);
    await page.screenshot({ path: evidencePath(`07-mobile-3d-touch-selected-390.png`), fullPage: true });
    await cdp.detach();
  });
});

test('furniture selection reveals an offscreen station after resizing and keeps the procedure stage', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterOffice(page);
  const canvas = page.locator('.mesa1-office__stage canvas');
  await expect(canvas).toHaveCount(1);
  await expect(page.locator('.mesa1-office[data-render-state="ready"]')).toBeVisible();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: evidencePath(`08-desktop-3d-initial-1440.png`), fullPage: true });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error('Office canvas is not visible');
  const pose = getOfficeOverviewCameraPose();
  const camera = new PerspectiveCamera(pose.fov, bounds.width / bounds.height, 0.1, 100);
  camera.position.set(...pose.position);
  camera.lookAt(new Vector3(...pose.target));
  camera.updateMatrixWorld();
  const printer = new Vector3(2.75, 1.17, 1.71).project(camera);
  await page.mouse.click(bounds.x + (printer.x + 1) * bounds.width / 2, bounds.y + (1 - printer.y) * bounds.height / 2);
  const output = page.getByRole('button', { name: 'Salida y notificación', exact: true });
  await expect(output).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.mesa1-progress [aria-current="step"]')).toContainText('Recepción');
  await page.waitForTimeout(700);
  await page.screenshot({ path: evidencePath(`09-desktop-furniture-selected-1440.png`), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  const nav = page.getByRole('navigation', { name: 'Estaciones de la oficina' });
  await expect.poll(() => nav.evaluate((element) => element.scrollLeft)).toBeGreaterThan(100);
  await expect.poll(() => output.evaluate((button) => {
    const row = button.closest('nav')!.getBoundingClientRect();
    const selected = button.getBoundingClientRect();
    return selected.left >= row.left && selected.right <= row.right;
  })).toBe(true);
  await expect(output).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: evidencePath(`10-mobile-furniture-selection-revealed-390.png`), fullPage: true });
});
