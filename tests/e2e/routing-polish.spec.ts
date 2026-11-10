import { test, expect, type Locator } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';
import { registerRouting } from './helpers/routing-registration';

async function contrast(locator: Locator) {
 return locator.evaluate(element => {
  const rgb=(value:string)=>value.match(/[\d.]+/g)!.slice(0,3).map(Number);
  const luminance=(color:number[])=>color.map(value=>{const n=value/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((sum,n,index)=>sum+n*[.2126,.7152,.0722][index],0);
  let ancestor:Element|null=element;let background='rgba(0, 0, 0, 0)';
  while(ancestor){background=getComputedStyle(ancestor).backgroundColor;if(background!=='rgba(0, 0, 0, 0)'&&background!=='transparent')break;ancestor=ancestor.parentElement;}
  const values=[luminance(rgb(getComputedStyle(element).color)),luminance(rgb(background))].sort((a,b)=>b-a);
  return (values[0]+.05)/(values[1]+.05);
 });
}

for(const viewport of [{width:390,height:600},{width:844,height:390}]) {
 test(`Turnado directory focus stays below toolbar in short viewport ${viewport.width}x${viewport.height}`,async({page})=>{
  await page.setViewportSize(viewport);await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?mesa1Seed=4242');await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();await page.getByRole('button',{name:'Iniciar Práctica'}).click();await openOfficeStation(page,'Directorio y turnado');
  await page.getByRole('button',{name:/Consultar bandeja/}).click();
  await page.getByRole('button',{name:'Abrir directorio',exact:true}).click();
  const summary=page.locator('.routing-directory summary');await expect(summary).toBeFocused();
  const toolbar=page.getByRole('navigation',{name:'Herramientas de Turnado'});
  await expect.poll(async()=>{const title=(await summary.boundingBox())!;const bar=(await toolbar.boundingBox())!;return title.y-(bar.y+bar.height);}).toBeGreaterThanOrEqual(0);
  await page.screenshot({path:`docs/audits/gate-8i2/evidence/06-directory-focus-${viewport.width}x${viewport.height}.png`});
 });
}

for(const width of [1440,390]) {
 test(`Turnado directory access, keyboard states and cancelable registration ${width}`,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?mesa1Seed=4242');await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();await page.getByRole('button',{name:'Iniciar Práctica'}).click();await openOfficeStation(page,'Directorio y turnado');
  const desk=page.getByTestId('routing-document-desk');const directory=desk.locator('.routing-directory');const paper=desk.getByRole('article',{name:'Hechos para valorar el turnado'});
  await expect(desk.locator('.routing-prior')).toHaveCount(0);
  const open=page.getByRole('button',{name:'Abrir directorio',exact:true});await open.focus();await page.keyboard.press('Enter');await expect(directory.locator('summary')).toBeFocused();
  if(width===1440){expect(await page.evaluate(()=>scrollY)).toBe(0);expect((await paper.boundingBox())!.y).toBeGreaterThanOrEqual(0);}
  const rows=desk.getByRole('list',{name:'Áreas del expediente'}).locator(':scope > li');
  await expect(rows.first().locator('.routing-area-state')).toHaveText('Disponible');
  await page.screenshot({path:`docs/audits/gate-8i2/evidence/01-directory-${width}.png`});
  const select=rows.first().getByRole('button');await select.focus();await page.keyboard.press('Space');
  await expect(rows.first().locator('.routing-area-state')).toHaveText('Preparada');await expect(select).toHaveText('Retirar turno');
  await expect(desk.locator('.routing-assignment-status')).toContainText('1 preparada');
  await expect(desk.getByRole('list',{name:'Turnos preparados'}).locator(':scope > li')).toHaveCount(1);
  await select.press('Enter');await expect(rows.first().locator('.routing-area-state')).toHaveText('Disponible');await select.press('Enter');
  await page.getByRole('button',{name:/Consultar bandeja/}).click();await expect(desk.locator('.routing-tray')).toBeFocused();
  await page.screenshot({path:`docs/audits/gate-8i2/evidence/02-tray-${width}.png`});
  await expect(page.getByRole('navigation',{name:'Herramientas de Turnado'})).toBeInViewport();
  await page.getByRole('button',{name:'Consultar expediente',exact:true}).click();await expect(paper).toBeFocused();
  await page.getByRole('button',{name:/Consultar bandeja/}).click();await page.getByRole('button',{name:'Registrar turnado',exact:true}).click();
  await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Registrar turnado',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Registrar turnado',exact:true}).click();await page.getByRole('button',{name:'Editar turnos',exact:true}).click();await expect(directory.locator('summary')).toBeFocused();
  await registerRouting(page);await expect(rows.first().locator('.routing-area-state')).toHaveText('Registrada');await expect(select).toBeDisabled();await expect(select).toHaveText('Registrada');
  await expect(desk.getByRole('button',{name:/Retirar turno:/})).toHaveCount(0);await expect(desk.locator('.routing-assignment-status')).toContainText('1 registrada');
  await page.screenshot({path:`docs/audits/gate-8i2/evidence/03-registered-${width}.png`});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'Volver a la oficina',exact:true}).click();await openOfficeStation(page,'Directorio y turnado');await expect(rows.first().locator('.routing-area-state')).toHaveText('Registrada');
 });

 test(`Turnado Practice feedback contrast and institutional actions ${width}`,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?mesa1Seed=4242');await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();await page.getByRole('button',{name:'Iniciar Práctica'}).click();await openOfficeStation(page,'Directorio y turnado');
  await page.getByRole('list',{name:'Áreas del expediente'}).getByRole('button').first().click();await registerRouting(page);
  await page.getByText('Consultar retroalimentación de Práctica',{exact:true}).click();
  const feedback=page.locator('.routing-feedback');await feedback.evaluate(element=>element.scrollIntoView({block:'start'}));
  await page.screenshot({path:`docs/audits/gate-8i2/evidence/04-feedback-${width}.png`});
  const heading=feedback.getByRole('heading',{name:'Decisión registrada',exact:true});expect(await contrast(heading)).toBeGreaterThanOrEqual(4.5);
  await expect(feedback.getByText('Sin calificación',{exact:true})).toBeVisible();await expect(feedback.getByText(/Este caso no tiene reglas Mesa 1 verificadas aplicables/)).toBeVisible();
  for(const button of await feedback.getByRole('button').all()) {await expect(button).toHaveClass(/desk-button/);expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);await button.focus();expect(await button.evaluate(el=>Number.parseFloat(getComputedStyle(el).outlineWidth))).toBeGreaterThanOrEqual(2);}
  await page.screenshot({path:`docs/audits/gate-8i2/evidence/05-feedback-actions-${width}.png`});
  await feedback.getByRole('button',{name:'Revisar decisión',exact:true}).press('Enter');await expect(page.getByRole('navigation',{name:'Estaciones de la oficina'})).toBeVisible();
 });
}
