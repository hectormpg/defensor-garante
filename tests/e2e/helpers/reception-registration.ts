import { expect, type Page } from '@playwright/test';

export interface UnifiedReceptionChoices {
  readonly requestedOptions: readonly string[];
  readonly clarification: string;
  readonly competence: string;
  readonly publication: string;
}

export async function annotateAndRegisterUnifiedReception(page: Page, choices: UnifiedReceptionChoices): Promise<void> {
  const focusSheet = page.getByRole('button', { name: 'Hoja de actuación', exact: true });
  if (await focusSheet.isVisible() && (await focusSheet.getAttribute('aria-pressed')) !== 'true') {
    await focusSheet.click();
  }
  const sheet = page.getByTestId('golden-reception-acting-sheet');
  const tasks = sheet.locator('.golden-desk__tasks');
  const form = page.locator('.mesa1-task__form');

  await tasks.getByRole('button', { name: /Información solicitada/ }).click();
  for (const option of choices.requestedOptions) {
    const choice = form.getByRole('button', { name: option, exact: true });
    if ((await choice.getAttribute('aria-pressed')) !== 'true') {
      await choice.click();
    }
  }
  await page.getByRole('button', { name: 'Anotar valoración' }).click();

  const remainingSteps = [
    [/Aclaración/, choices.clarification],
    [/Competencia/, choices.competence],
    [/Publicación/, choices.publication],
  ] as const;

  for (const [taskPattern, optionLabel] of remainingSteps) {
    const taskButton = tasks.getByRole('button', { name: taskPattern });
    await taskButton.click();
    await form.getByRole('button', { name: optionLabel, exact: true }).click();
    await page.getByRole('button', { name: 'Anotar valoración' }).click();
    await expect(taskButton).toContainText('Anotada en el borrador');
  }

  const reviewButton = page.getByRole('button', { name: 'Revisar y registrar', exact: true });
  await expect(reviewButton).toBeEnabled();
  await reviewButton.click();
  const confirmation = page.getByRole('dialog', { name: 'Revisar y registrar' });
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: 'Confirmar registro' }).click();
}

export async function registerReception(page: Page): Promise<void> {
  const goldenDesk = page.locator('.golden-desk');
  if (await goldenDesk.count() > 0 && await goldenDesk.isVisible()) {
    const sheet = page.getByTestId('golden-reception-acting-sheet');
    const tasks = sheet.locator('.golden-desk__tasks > li > button');
    const count = await tasks.count();
    for (let index = 0; index < count; index += 1) {
      const taskButton = tasks.nth(index);
      const text = await taskButton.innerText();
      if (!text.includes('Anotada en el borrador')) {
        await taskButton.click();
        const annotate = page.getByRole('button', { name: 'Anotar valoración' });
        if (await annotate.isEnabled()) {
          await annotate.click();
        }
      }
    }
    await page.getByRole('button', { name: 'Revisar y registrar', exact: true }).click();
    const confirmation = page.getByRole('dialog', { name: 'Revisar y registrar' });
    if (await confirmation.isVisible()) await confirmation.getByRole('button', { name: 'Confirmar registro' }).click();
    return;
  }

  await page.getByRole('button', { name: 'Registrar decisión', exact: true }).click();
  const confirmation = page.getByRole('dialog', { name: 'Revisar y registrar' });
  if (await confirmation.isVisible()) await confirmation.getByRole('button', { name: 'Confirmar registro' }).click();
}
