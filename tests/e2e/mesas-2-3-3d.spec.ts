import { expect, test, type Page } from '@playwright/test';

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

async function assertFiveStepBarAndRightCardLayout(page: Page): Promise<void> {
  const layoutMetrics = await page.evaluate(() => {
    const steps = [...document.querySelectorAll('.mesa1-progress--five .mesa1-progress__step')];
    const stepTops = steps.map((el) => Math.round(el.getBoundingClientRect().top));
    const hudTop = document.querySelector('.mesa1-game-hud-top')?.getBoundingClientRect() ?? null;
    const card = document.querySelector('.mesa1-mission-card--chamber')?.getBoundingClientRect() ?? null;
    const cardHeader =
      document.querySelector('.mesa1-mission-card--chamber .mesa1-mission-card__header')?.getBoundingClientRect() ?? null;
    return {
      stepCount: steps.length,
      stepTopSpread: stepTops.length > 0 ? Math.max(...stepTops) - Math.min(...stepTops) : -1,
      hudBottom: hudTop?.bottom ?? 0,
      cardTop: card?.top ?? 0,
      cardHeaderTop: cardHeader?.top ?? 0,
      cardLeft: card?.left ?? 0,
      viewportWidth: window.innerWidth,
    };
  });
  expect(layoutMetrics.stepCount).toBe(5);
  expect(layoutMetrics.stepTopSpread).toBeLessThanOrEqual(2);
  expect(layoutMetrics.cardTop).toBeGreaterThanOrEqual(layoutMetrics.hudBottom);
  expect(layoutMetrics.cardHeaderTop).toBeGreaterThanOrEqual(layoutMetrics.hudBottom);
  expect(layoutMetrics.cardLeft).toBeGreaterThanOrEqual(layoutMetrics.viewportWidth * 0.72);
}

test.describe('Bloque 15 · Oficinas 3D en Mesa 2 y Mesa 3', () => {
  test('home exposes direct 3D entries for Mesa 2 and Mesa 3 without horizontal overflow on desktop and mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByTestId('open-case-3d-UG-2026-0308')).toBeVisible();
    await expect(page.getByTestId('open-case-3d-UG-2026-0419')).toBeVisible();
    await expect(page.getByTestId('free-practice-mesa2-3d')).toBeVisible();
    await expect(page.getByTestId('free-practice-mesa3-3d')).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow(page);
  });

  test('Mesa 2 Comité 3D room mounts WebGL canvas, supports Practice/Evaluation modes, audio controls, and overlays', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.getByTestId('open-case-3d-UG-2026-0308').click();

    await expect(page.getByTestId('mesa2-3d-room')).toBeVisible();
    await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);

    const hud = page.getByTestId('room-navigation-hud');
    await expect(hud.locator('[data-point-id]')).toHaveCount(5);
    await assertFiveStepBarAndRightCardLayout(page);

    const audioVolume = page.getByTestId('office-audio-volume');
    await audioVolume.fill('45');
    await expect.poll(() => page.evaluate(() => window.localStorage.getItem('defensor:office-sfx-volume'))).toBe('0.45');

    // Practice gates Votación before Análisis confirms redactions.
    await hud.locator('[data-point-id="VOTACION"]').click();
    await expect(hud.locator('.mesa1-office-hud__context')).toContainText('No disponible');

    // Trigger Coffee Easter Egg (Café (C)) cleanly without crashing.
    await page.getByRole('button', { name: /Caf/i }).click();

    // Switch to Evaluation: neutral Registrada/Pendiente badges, no hints, free station opening.
    await page.getByTestId('room-mode-toggle').click();
    await expect(hud).toHaveAttribute('data-neutral', 'true');
    await hud.locator('[data-point-id="VOTACION"]').click();
    await expect(hud.locator('.mesa1-office-hud__context')).toContainText('Pendiente');
    await hud.getByRole('button', { name: 'Abrir actividad' }).click();
    const votacionOverlay = page.locator('[data-scene-id="MESA2_VOTACION"]');
    await expect(votacionOverlay).toBeVisible();
    await expect(votacionOverlay).toContainText(/No hay versión pública registrada/i);
    await expect(votacionOverlay.getByRole('button', { name: /Ir al Módulo de Análisis/i })).toHaveCount(0);
    await votacionOverlay.getByRole('button', { name: 'Volver a la sala 3D' }).last().click();
    await expect(votacionOverlay).toHaveCount(0);

    // Open Normative Library and Analysis 2D overlay inside the 3D room.
    await page.getByTestId('mesa2-3d-library-btn').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    await hud.locator('[data-point-id="ANALISIS"]').click();
    await hud.getByRole('button', { name: 'Abrir actividad' }).click();
    await expect(page.getByTestId('mesa2-testado-desk')).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await page.getByRole('button', { name: '← Volver a la sala 3D' }).click();
    await expect(page.getByTestId('mesa2-3d-room')).toBeVisible();

    // Toggle seamlessly to 2D documentary view and back to 3D room.
    await page.getByRole('button', { name: 'Vista documental 2D' }).click();
    await expect(page.getByTestId('mesa2-open-3d-btn')).toBeVisible();
    await page.getByTestId('mesa2-open-3d-btn').click();
    await expect(page.getByTestId('mesa2-3d-room')).toBeVisible();
  });

  test('Mesa 3 Autoridad Garante Ponencia 3D room supports WebGL canvas, Evaluation neutrality, and mobile layout', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.getByTestId('open-case-3d-UG-2026-0419').click();

    await expect(page.getByTestId('mesa3-3d-room')).toBeVisible();
    await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);

    const hud = page.getByTestId('room-navigation-hud');
    await expect(hud.locator('[data-point-id]')).toHaveCount(5);
    await assertFiveStepBarAndRightCardLayout(page);

    // Practice locks Cumplimiento until definitive resolution is sealed.
    await hud.locator('[data-point-id="CUMPLIMIENTO"]').click();
    await expect(hud.locator('.mesa1-office-hud__context')).toContainText('No disponible');

    // Open Admisibilidad inside the 3D chamber overlay.
    await hud.locator('[data-point-id="ADMISIBILIDAD"]').click();
    await hud.getByRole('button', { name: 'Abrir actividad' }).click();
    await expect(page.getByTestId('mesa3-admissibility-desk')).toBeVisible();
    await page.getByRole('button', { name: '← Volver a la sala 3D' }).click();

    // Evaluation mode unlocks Precedentes & neutral statuses without sequential hints.
    await page.getByTestId('room-mode-toggle').click();
    await expect(hud).toHaveAttribute('data-neutral', 'true');
    await hud.locator('[data-point-id="PRECEDENTES"]').click();
    await expect(hud.locator('.mesa1-office-hud__context')).toContainText('Pendiente');
    await hud.getByRole('button', { name: 'Abrir actividad' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    // Verify free-practice mobile 390x844 has zero horizontal overflow.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByTestId('free-practice-mesa3-3d').click();
    await expect(page.getByTestId('mesa3-3d-room')).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });
});
