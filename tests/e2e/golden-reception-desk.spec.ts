import { expect, test } from '@playwright/test';
for (const [width,height] of [[1440,900],[1366,768],[390,844]]) {
 test(`Golden reception tools work with keyboard at ${width}x${height}`, async ({ page }) => {
  await page.setViewportSize({width,height});
  await page.goto('/');
  await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();
  await page.getByRole('button',{name:'Evaluación',exact:true}).click();
  await page.getByRole('button',{name:/Solicitud de contrato de servicios profesionales/}).click();
  await page.getByRole('button',{name:/Iniciar evaluación/}).click();
  await page.getByRole('button',{name:'Bandeja de solicitudes'}).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  if (width < 700) {
   await page.getByRole('button',{name:'Abrir solicitud y documentos'}).click();
   await expect(page.getByRole('article',{name:'Solicitud y hechos del expediente'})).toBeVisible();
   await page.getByRole('button',{name:'Cerrar documento'}).click();
  }
  const card = page.getByRole('button',{name:'Copia del contrato',exact:true});
  await card.focus(); await page.keyboard.press('Space');
  await expect(card).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Valorar competencia',exact:true}).click();
  await page.getByRole('button',{name:'Identificar información',exact:true}).click();
  await expect(card).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('button',{name:'Registrar decisión'})).toBeDisabled();
  await expect(page.getByText(/Decisión esperada|Fundamento:/)).toHaveCount(0);
 });
}
