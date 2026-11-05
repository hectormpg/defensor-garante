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
  await page.getByRole('button',{name:'Herramientas',exact:true}).click();
  const card = page.getByRole('button',{name:'Copia del contrato',exact:true});
  await card.focus(); await page.keyboard.press('Space');
  await expect(card).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:/Valorar competencia/}).click();
  await page.getByRole('button',{name:/Identificar información/}).click();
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
 const sourceParagraph = article.locator('> p').first();
 const sourceText = await sourceParagraph.textContent();
 await sourceParagraph.evaluate((element) => {
  const text = element.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE) throw new Error('Narrative text node was not found');
  const range = document.createRange();
  range.setStart(text, 0); range.setEnd(text, Math.min(30, text.textContent?.length ?? 0));
  const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
 });
 await page.getByRole('button',{name:'Notas',exact:true}).click();
 await expect(page.getByText('Fragmento seleccionado:')).toBeVisible();
 await page.getByLabel('Nota propia sobre el fragmento').fill('Verificar este dato durante la lectura.');
 await page.getByRole('button',{name:'Anotar fragmento seleccionado'}).click();
 await expect(page.getByText('Verificar este dato durante la lectura.')).toBeVisible();
 await expect(page.getByRole('button',{name:/Quitar anotaci/})).toBeVisible();
 expect(await page.evaluate(() => Boolean((CSS as unknown as {highlights?:{get:(key:string)=>unknown}}).highlights?.get('dg-manual-annotation')))).toBe(true);
 await expect(sourceParagraph).toHaveText(sourceText ?? '');
 await page.getByRole('button',{name:'Herramientas',exact:true}).click();
 await expect(page.getByRole('button',{name:'Copia del contrato',exact:true})).toHaveAttribute('aria-pressed','false');
 await page.getByRole('button',{name:'Notas',exact:true}).click();
 await page.getByLabel('Mi nota').fill('Nota revisada por la persona participante.');
 await expect(page.getByLabel('Mi nota')).toHaveValue('Nota revisada por la persona participante.');
 await page.getByRole('button',{name:/Quitar anotaci/}).click();
 expect(await page.evaluate(() => Boolean((CSS as unknown as {highlights?:{get:(key:string)=>unknown}}).highlights?.get('dg-manual-annotation')))).toBe(false);
 await expect(page.getByText('Nota revisada por la persona participante.')).toHaveCount(0);
 await expect(sourceParagraph).toHaveText(sourceText ?? '');
});

test('Golden Reception keeps the document, draft and personal evidence together through review', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/');
 await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
 await page.getByRole('button', { name: /Evaluaci/ }).click();
 await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
 await page.getByRole('button', { name: /Iniciar evaluaci/ }).click();
 await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();

 const article = page.getByRole('article', { name: 'Solicitud y hechos del expediente' });
 await expect(page.getByRole('navigation', { name: 'Espacios de trabajo de recepción' })).toBeVisible();
 await expect(page.getByRole('button', { name: 'Documento', exact: true })).toHaveAttribute('aria-pressed', 'true');
 const sourceParagraph = article.locator('> p').first();
 await sourceParagraph.evaluate((element) => {
  const text = element.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE) throw new Error('Narrative text node was not found');
  const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, 30);
  const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
 });
 await page.getByRole('button', { name: 'Notas', exact: true }).click();
 await page.getByLabel('Nota propia sobre el fragmento').fill('Revisar con el documento original.');
 await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
 await page.getByRole('button', { name: 'Herramientas', exact: true }).click();
 const option = page.getByRole('button', { name: 'Copia del contrato', exact: true });
 await option.click();
 for (const [index, name] of [[1, /Valorar aclaración/], [2, /Valorar competencia/], [3, /Revisar publicación/]] as const) {
  await page.getByRole('button', { name }).click();
  await page.locator('.mesa1-task__form fieldset').nth(index).getByRole('button').first().click();
 }
 await page.getByRole('button', { name: 'Consultar expediente' }).click();
 await expect(article).toBeVisible();
 await page.getByRole('button', { name: 'Notas', exact: true }).click();
 await expect(page.getByText('Revisar con el documento original.')).toBeVisible();
 await page.getByLabel('Valoración relacionada').selectOption('0');
 await expect(page.getByText('Apoyo personal para: Identificación')).toBeVisible();
 await page.getByRole('button', { name: 'Volver al fragmento' }).click();
 await expect(page.getByRole('button', { name: 'Documento', exact: true })).toHaveAttribute('aria-pressed', 'true');
 await expect(sourceParagraph).toBeFocused();
 expect(await page.evaluate(() => window.getSelection()?.toString())).toContain((await sourceParagraph.textContent())?.slice(0, 20));

 await page.getByRole('button', { name: 'Revisión', exact: true }).click();
 await expect(page.getByRole('region', { name: 'Revisión de valoraciones' }).getByText('Copia del contrato', { exact: true })).toBeVisible();
 await page.getByRole('button', { name: 'Revisar y registrar' }).click();
 const dialog = page.getByRole('dialog', { name: 'Revisar y registrar' });
 await expect(dialog).toContainText('irreversible');
 await expect(dialog).toBeFocused();
 await dialog.getByRole('button', { name: 'Editar competencia' }).click();
 await expect(dialog).not.toBeVisible();
 await expect(page.getByRole('button', { name: /Valorar competencia/ })).toHaveAttribute('aria-pressed', 'true');
 await page.getByRole('button', { name: 'Revisión', exact: true }).click();
 await page.getByRole('button', { name: 'Revisar y registrar' }).click();
 await expect(dialog).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(dialog).not.toBeVisible();
 await expect(page.getByRole('button', { name: 'Revisar y registrar' })).toBeFocused();
 await page.getByRole('button', { name: 'Notas', exact: true }).click();
 await expect(page.getByLabel('Mi nota')).toHaveValue('Revisar con el documento original.');
 await expect(page.getByLabel('Valoración relacionada')).toHaveValue('0');
 await page.getByRole('button', { name: 'Revisión', exact: true }).click();
 await expect(page.getByRole('region', { name: 'Revisión de valoraciones' })).toContainText('Copia del contrato');
 await page.getByRole('button', { name: 'Revisar y registrar' }).click();
 await page.getByRole('button', { name: 'Confirmar registro' }).click();
 await expect(page.getByRole('status')).toContainText('Respuesta registrada');
 await expect(page.getByText('Revisar con el documento original.')).toHaveCount(0);
});

test('Golden Reception keeps personal citations navigable without CSS Custom Highlight API', async ({ page }) => {
 await page.addInitScript(() => { Object.defineProperty(CSS, 'highlights', { configurable: true, value: undefined }); });
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/');
 await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
 await page.getByRole('button', { name: /Evaluaci/ }).click();
 await page.getByRole('button', { name: /Solicitud de contrato de servicios profesionales/ }).click();
 await page.getByRole('button', { name: /Iniciar evaluaci/ }).click();
 await page.getByRole('button', { name: 'Bandeja de solicitudes' }).click();
 const paragraph = page.getByRole('article', { name: 'Solicitud y hechos del expediente' }).locator('> p').first();
 await paragraph.evaluate((element) => {
  const text = element.firstChild!; const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, 20);
  window.getSelection()?.addRange(range);
 });
 await page.getByRole('button', { name: 'Notas', exact: true }).click();
 await page.getByLabel('Nota propia sobre el fragmento').fill('Nota con selección nativa.');
 await page.getByRole('button', { name: 'Anotar fragmento seleccionado' }).click();
 await expect(page.getByText('No hay resaltado del navegador disponible')).toBeVisible();
 await page.getByRole('button', { name: 'Volver al fragmento' }).click();
 await expect(paragraph).toBeFocused();
 await expect(paragraph).toHaveAttribute('data-annotation-focus', 'true');
});
