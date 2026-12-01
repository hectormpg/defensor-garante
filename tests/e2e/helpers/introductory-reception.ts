import { expect, type Page } from '@playwright/test';

export async function prepareIntroductoryReception(page: Page): Promise<void> {
  const desk = page.getByTestId('reception-document-desk');
  const valuations = [
    { group: '¿Qué información se solicita?', choice: 'Montos de remuneraciones pagadas' },
    { group: 'Valoración de aclaración', choice: 'La solicitud permite continuar' },
    { group: 'Valoración de competencia', choice: 'Competencia completa' },
    { group: '¿La información ya está publicada?', choice: 'La información no está publicada' },
  ];
  for (const valuation of valuations) {
    await desk.getByRole('button', { name: 'Seleccionar párrafo de la solicitud' }).focus();
    await page.keyboard.press('Enter');
    await desk.getByRole('button', { name: 'Valorar fragmento seleccionado' }).click();
    await expect(desk.getByRole('group')).toHaveCount(1);
    const group = desk.getByRole('group', { name: valuation.group });
    await group.getByRole('button', { name: valuation.choice }).click();
    await desk.getByRole('button', { name: 'Asentar valoración' }).click();
  }
  await expect(desk.getByRole('group')).toHaveCount(0);
  await expect(desk.getByRole('button', { name: 'Revisar y registrar' })).toBeEnabled();
}
