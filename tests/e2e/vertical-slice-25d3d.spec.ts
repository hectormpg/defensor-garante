import { expect, test } from '@playwright/test';

test.describe('Vertical Slice 2.5D/3D experience', () => {
  test('enters directly into 100dvh 3D office with diegetic mission selector, zero scroll and zero dev jargon', async ({ page }) => {
    for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }] as const) {
      await page.setViewportSize(viewport);
      await page.goto('/?mesa1Seed=4242');
      await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();

      const overlay = page.getByTestId('diegetic-mission-overlay');
      await expect(overlay).toBeVisible();
      await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);
      await expect(overlay).not.toContainText(/NÓMINA 2\/C2|roster habitual|Caso Triplex|mesa documental experimental/i);

      const layout = await page.evaluate(() => ({
        scrollY: window.scrollY,
        pageHeight: document.documentElement.scrollHeight,
        viewportHeight: document.documentElement.clientHeight,
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        canvasRect: document.querySelector('.mesa1-office__stage canvas')?.getBoundingClientRect().toJSON() ?? null,
      }));
      expect(layout.scrollY).toBe(0);
      expect(layout.pageHeight).toBeLessThanOrEqual(layout.viewportHeight + 1);
      expect(layout.horizontalOverflow).toBe(false);
      expect(layout.canvasRect?.height ?? 0).toBeGreaterThanOrEqual(viewport.height * 0.95);
    }
  });

  test('keeps 3D canvas unobstructed (>85% desktop height), queues click while avatar walks and marks Library coming soon', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?mesa1Seed=4242');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
    await page.getByRole('button', { name: 'Comenzar misión 1' }).click();

    await expect(page.locator('.mesa1-office[data-render-state="ready"]')).toBeVisible();
    const metrics = await page.evaluate(() => {
      const canvas = document.querySelector('.mesa1-office__stage canvas')!.getBoundingClientRect();
      const topbar = document.querySelector('.mesa1-game-topbar')!.getBoundingClientRect();
      const hud = document.querySelector('.mesa1-office-hud')!.getBoundingClientRect();
      return {
        canvasHeight: canvas.height,
        canvasTop: canvas.top,
        topbarHeight: topbar.height,
        hudTop: hud.top,
        hudHeight: hud.height,
        clearRatio: (hud.top - topbar.bottom) / window.innerHeight,
      };
    });
    expect(metrics.canvasHeight).toBeGreaterThanOrEqual(790);
    expect(metrics.hudTop).toBeGreaterThan(500);
    expect(metrics.clearRatio).toBeGreaterThan(0.55);

    const libraryStation = page.getByRole('button', { name: 'Biblioteca normativa', exact: true });
    await libraryStation.click();
    const context = page.locator('.mesa1-office-hud__context');
    const openBtn = context.getByRole('button', { name: /Abrir actividad/ });
    await expect(openBtn).toBeEnabled();
    await openBtn.click();
    const libraryModal = page.getByTestId('normative-library-modal');
    await expect(libraryModal).toBeVisible();
    await expect(libraryModal.getByRole('heading', { name: 'Plazos UG' })).toBeVisible();
    await expect(libraryModal.getByRole('heading', { name: 'Testado y Datos Personales' })).toBeVisible();
    await expect(libraryModal.getByRole('heading', { name: 'Criterios de Comité UG' })).toBeVisible();
    await expect(libraryModal.getByRole('heading', { name: 'Autoridad Garante', exact: true })).toBeVisible();
    await libraryModal.getByRole('button', { name: 'Volver a la oficina' }).click();
    await expect(libraryModal).toBeHidden();

    // Select an available station and immediately click Abrir actividad while the avatar walks (auto-queue).
    await page.getByRole('button', { name: 'Directorio y turnado', exact: true }).click();
    await expect(openBtn).toBeEnabled();
    await openBtn.click();
    await expect(page.getByTestId('routing-document-desk')).toBeVisible({ timeout: 5000 });
  });

  test('mobile 390x844 HUD does not cover the 3D office center and arrows do not overlap station chips', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?mesa1Seed=4242');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
    await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
    await expect(page.locator('.mesa1-office[data-render-state="ready"]')).toBeVisible();

    const mobileMetrics = await page.evaluate(() => {
      const canvas = document.querySelector('.mesa1-office__stage canvas')!.getBoundingClientRect();
      const topbar = document.querySelector('.mesa1-game-topbar')!.getBoundingClientRect();
      const hud = document.querySelector('.mesa1-office-hud')!.getBoundingClientRect();
      const nav = document.querySelector('.mesa1-office-hud__stations')!.getBoundingClientRect();
      const nextBtn = document.querySelector('.mesa1-office-hud__scroll[aria-label="Ver más estaciones"]')!.getBoundingClientRect();
      return {
        canvasHeight: canvas.height,
        gapBetweenBars: hud.top - topbar.bottom,
        arrowOverlapsNav: nextBtn.left < nav.right - 1,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    expect(mobileMetrics.overflow).toBe(false);
    expect(mobileMetrics.canvasHeight).toBeGreaterThanOrEqual(820);
    expect(mobileMetrics.gapBetweenBars).toBeGreaterThan(380);
    expect(mobileMetrics.arrowOverlapsNav).toBe(false);
  });

  test('unifies 2.5D Reception zoom-in desk over mounted 3D canvas, fixes 1280x800 clipping and separates Practice/Evaluation', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Evaluation mode: Golden Reception (5 options in Step 1 must all fit unclipped!)
    await page.goto('/');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
    await page.getByRole('button', { name: 'Evaluación', exact: true }).click();
    await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
    await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
    await page.getByRole('button', { name: 'Bandeja de solicitudes', exact: true }).click();
    await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

    await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(1);
    const evalDesk = page.locator('.golden-desk');
    await expect(evalDesk).toBeVisible();
    await expect(evalDesk.getByRole('button', { name: 'Solicitar pista' })).toHaveCount(0);

    const desktopChoicesFit = await page.evaluate(() => {
      const activeWork = document.querySelector('.golden-desk__active-work')!.getBoundingClientRect();
      const choices = Array.from(document.querySelectorAll('.golden-desk__form-stage .mesa1-choice')).filter(
        (element) => element.getBoundingClientRect().height > 0,
      );
      const annotateStyle = getComputedStyle(document.querySelector('.golden-desk__annotate')!);
      const reviewStyle = getComputedStyle(document.querySelector('.golden-desk__review-button')!);
      return {
        visibleCount: choices.length,
        allInsideActiveWork: choices.every((choice) => {
          const rect = choice.getBoundingClientRect();
          return rect.top >= activeWork.top - 1 && rect.bottom <= activeWork.bottom + 2;
        }),
        annotateBg: annotateStyle.backgroundImage,
        reviewBg: reviewStyle.backgroundImage,
      };
    });
    expect(desktopChoicesFit.visibleCount).toBe(5);
    expect(desktopChoicesFit.allInsideActiveWork).toBe(true);
    expect(desktopChoicesFit.annotateBg).toBe('none');
    expect(desktopChoicesFit.reviewBg).toBe('none');

    // Practice mode: same 2.5D Reception desk with Solicitar pista visible
    await page.getByRole('button', { name: 'Volver a la oficina' }).click();
    await page.getByRole('button', { name: 'Salir de Mesa 1' }).click();
    await page.evaluate(() => window.localStorage.clear());
    await page.goto('/?mesa1Seed=4242');
    await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
    await page.getByRole('button', { name: 'Iniciar Práctica' }).click();
    await page.getByRole('button', { name: 'Bandeja de solicitudes', exact: true }).click();
    await page.getByTestId('office-navigation-hud').getByRole('button', { name: 'Abrir actividad' }).click();

    const practiceDesk = page.locator('.golden-desk');
    await expect(practiceDesk).toBeVisible();
    await expect(practiceDesk.getByRole('button', { name: 'Solicitar pista' })).toBeVisible();
    await practiceDesk.getByRole('button', { name: 'Solicitar pista' }).click();
    await expect(practiceDesk.locator('.golden-desk__guidance-banner')).toContainText('Pista:');
  });
});
