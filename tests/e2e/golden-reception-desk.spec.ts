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

test('Golden Reception lets the participant annotate the source text without changing decisions', async ({ page }) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();
 await page.getByRole('button',{name:/Evaluaci/}).click();
 await page.getByRole('button',{name:/Solicitud de contrato de servicios profesionales/}).click();
 await page.getByRole('button',{name:/Iniciar evaluaci/}).click();
 await page.getByRole('button',{name:'Bandeja de solicitudes'}).click();

 const article = page.getByRole('article',{name:'Solicitud y hechos del expediente'});
 await expect(page.getByText('Expediente activo',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Abrir solicitud y documentos'}).click();
 const sourceParagraph = article.locator('> p').first();
 const sourceText = await sourceParagraph.textContent();
 await sourceParagraph.evaluate((element) => {
  const text = element.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE) throw new Error('Narrative text node was not found');
  const range = document.createRange();
  range.setStart(text, 0); range.setEnd(text, Math.min(30, text.textContent?.length ?? 0));
  const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
 });
 await expect(page.getByText('Fragmento seleccionado:')).toBeVisible();
 await page.getByLabel('Nota propia sobre el fragmento').fill('Verificar este dato durante la lectura.');
 await page.getByRole('button',{name:'Anotar fragmento seleccionado'}).click();
 await expect(page.getByText('Verificar este dato durante la lectura.')).toBeVisible();
 await expect(page.getByRole('button',{name:/Quitar anotaci/})).toBeVisible();
 expect(await page.evaluate(() => Boolean((CSS as unknown as {highlights?:{get:(key:string)=>unknown}}).highlights?.get('dg-manual-annotation')))).toBe(true);
 await expect(sourceParagraph).toHaveText(sourceText ?? '');
 await expect(page.getByRole('button',{name:'Copia del contrato',exact:true})).toHaveAttribute('aria-pressed','false');
 await page.getByLabel('Mi nota').fill('Nota revisada por la persona participante.');
 await expect(page.getByLabel('Mi nota')).toHaveValue('Nota revisada por la persona participante.');
 await page.getByRole('button',{name:/Quitar anotaci/}).click();
 expect(await page.evaluate(() => Boolean((CSS as unknown as {highlights?:{get:(key:string)=>unknown}}).highlights?.get('dg-manual-annotation')))).toBe(false);
 await expect(page.getByText('Nota revisada por la persona participante.')).toHaveCount(0);
 await expect(sourceParagraph).toHaveText(sourceText ?? '');
});
