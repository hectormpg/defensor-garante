import { expect, test, type Page } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';
import { getOfficeOverviewCameraPose } from '../../src/features/mesa1/ui/officePresentation';
import { evidencePath } from './helpers/evidence';

async function capture(page: Page, name: string): Promise<void> {
  await page.screenshot({ path: evidencePath(name), fullPage: true });
}

async function enterPractice(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=4242');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /Iniciar Pr.*ctica/ }).click();
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
}

test('office HUD keeps six stations and opens an available activity separately', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterPractice(page);
  const hud = page.getByTestId('office-navigation-hud');
  await expect(hud.getByRole('navigation', { name: 'Estaciones de la oficina' }).getByRole('button')).toHaveCount(6);
  const audioToggle = page.getByTestId('office-audio-toggle');
  const audioVolume = page.getByTestId('office-audio-volume');
  await expect(audioToggle).toContainText('Audio: Activo');
  await expect(audioVolume).toBeEnabled();
  await audioVolume.fill('55');
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem('defensor:office-sfx-volume'))).toBe('0.55');
  await audioToggle.click();
  await expect(audioToggle).toContainText('Audio: Silencio');
  await expect(audioVolume).toBeDisabled();
  await audioToggle.click();
  await expect(audioToggle).toContainText('Audio: Activo');
  await expect(audioVolume).toBeEnabled();
  await expect(audioVolume).toHaveValue('55');
  await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);
  await page.waitForTimeout(1200);
  await capture(page, '01-office-initial-1440.png');

  await page.getByRole('button', { name: 'Bandeja de solicitudes', exact: true }).click();
  await expect(page.locator('.mesa1-office-hud__context')).toContainText('Disponible');
  await expect(hud.getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await expect(page.locator('.mesa1-task')).toHaveCount(0);
  await capture(page, '02-station-selected-1440.png');

  await hud.getByRole('button', { name: 'Abrir actividad' }).click();
  await expect(page.locator('.mesa1-task')).toBeVisible();
  await capture(page, '03-activity-opened-via-hud-1440.png');

  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(hud).toBeVisible();
  await page.waitForTimeout(1200);
  await capture(page, '07-return-to-office-1440.png');

  await expect(page.getByRole('button', { name: 'Práctica de Testado' })).toBeVisible();
  await capture(page, '06-testado-context-1440.png');
  await page.getByRole('button', { name: 'Práctica de Testado' }).click();
  await expect(page.getByText(/Recibo de N/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Volver a la mesa' }).click();
  await expect(hud).toBeVisible();
  await page.waitForTimeout(1200);
});

test('direct furniture click selects the same HUD station through the directed 3D transition', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await enterPractice(page);
  const canvas = page.locator('.mesa1-office__stage canvas');
  await expect(canvas).toHaveCount(1);
  await expect(page.locator('.mesa1-office[data-render-state="ready"]')).toBeVisible();
  await page.waitForTimeout(1200);

  const canvasBounds = await canvas.boundingBox();
  if (!canvasBounds) throw new Error('Office canvas has no visible bounds');
  const pose = getOfficeOverviewCameraPose();
  const camera = new PerspectiveCamera(pose.fov, canvasBounds.width / canvasBounds.height, 0.1, 100);
  camera.position.set(...pose.position);
  camera.lookAt(new Vector3(...pose.target));
  camera.updateMatrixWorld();
  const deskTop = new Vector3(-0.1, 0.92, 0.35).project(camera);
  const target = { x: canvasBounds.x + (deskTop.x + 1) * canvasBounds.width / 2, y: canvasBounds.y + (1 - deskTop.y) * canvasBounds.height / 2 };
  await page.mouse.click(target.x, target.y);
  await expect(page.locator('.mesa1-office-hud__context')).toContainText('Mesa de expediente');
  await expect(page.getByRole('button', { name: 'Mesa de expediente', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '04-selected-via-furniture-1440.png');
});

test('Evaluation destinations show neutral status and open freely without sequential hints', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /Evaluaci/ }).click();
  await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
  await page.getByRole('button', { name: /Iniciar evaluaci/i }).click();
  await expect(page.getByTestId('office-navigation-hud')).toBeVisible();
  await expect(page.locator('.scene-shell__instruction')).not.toContainText('Siguiente acción');
  await page.getByRole('button', { name: 'Directorio y turnado', exact: true }).click();
  const context = page.locator('.mesa1-office-hud__context');
  await expect(context).toContainText('Pendiente');
  await expect(context).not.toContainText(/No disponible|Completa primero/);
  await expect(context.getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await capture(page, '05-neutral-evaluation-1440.png');
});

test('HUD supports keyboard focus and selection in the accessible 2D office', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterPractice(page);
  const nav = page.getByRole('navigation', { name: 'Estaciones de la oficina' });
  const reception = nav.getByRole('button', { name: 'Bandeja de solicitudes' });
  const desk = nav.getByRole('button', { name: 'Mesa de expediente' });
  await reception.focus();
  await page.keyboard.press('Tab');
  await expect(desk).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(desk).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.mesa1-office-hud__context')).toContainText('Disponible');
  await expect(page.locator('.mesa1-task')).toHaveCount(0);
});
test('mobile fallback keeps one horizontal HUD row without horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterPractice(page);
  await expect(page.locator('.mesa1-map')).toBeVisible();
  await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(0);
  const hud = page.getByTestId('office-navigation-hud');
  const nav = hud.getByRole('navigation', { name: 'Estaciones de la oficina' });
  await expect(nav.getByRole('button')).toHaveCount(6);
  const layout = await nav.evaluate((element) => {
    const stationNav = element as HTMLElement;
    const buttons = Array.from(stationNav.querySelectorAll('button'));
    const tops = buttons.map((button) => Math.round(button.getBoundingClientRect().top));
    const root = document.documentElement;
    return { sameRow: new Set(tops).size === 1, pageOverflow: root.scrollWidth > root.clientWidth, navScrollable: stationNav.scrollWidth > stationNav.clientWidth, touchTargetsReady: buttons.every((button) => button.getBoundingClientRect().height >= 44) };
  });
  expect(layout).toEqual({ sameRow: true, pageOverflow: false, navScrollable: true, touchTargetsReady: true });
  await capture(page, '08-office-fallback-390.png');

  await nav.getByRole('button', { name: 'Archivo', exact: true }).click();
  await expect(page.locator('.mesa1-office-hud__context')).toContainText('Disponible');
  await expect(hud.getByRole('button', { name: 'Abrir actividad' })).toBeEnabled();
  await expect(hud.getByRole('button', { name: 'Abrir actividad' })).toHaveCSS('min-height', '44px');
  await capture(page, '09-mobile-station-selected-390.png');
});
