import { test, expect } from '@playwright/test';
import { openOfficeStation } from './helpers/office-navigation';
import { registerSearchAssessment, registerSearchRecovery } from './helpers/search-registration';
import { reachTriplexSearch, assertDeferredSearchFeedback } from './helpers/search-journey';
import { evidencePath } from './helpers/evidence';

for(const width of [1440,390]) {
 test(`documentary Practice search roundtrip ${width}`,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?mesa1Seed=4242');await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();await page.getByRole('button',{name:'Iniciar Práctica'}).click();await openOfficeStation(page,'Archivo');
  const desk=page.getByTestId('search-document-desk');await expect(desk).toBeVisible();await expect(page.locator('.mesa1-office__stage canvas')).toHaveCount(0);
  const capture=async(name:string)=>page.screenshot({path:evidencePath(`${name}-${width}.png`)});
  await capture('01-practice-reader');
  const texts=desk.locator('.evidence-reader__open');await texts.nth(1).focus();await page.keyboard.press('Enter');await expect(desk.getByText('Descripción incorporada al expediente. Se muestra únicamente el texto disponible.')).toBeVisible();
  await desk.getByRole('button',{name:'Comparar: Solicitud original',exact:true}).click();await expect(desk.getByRole('article',{name:'Documento para comparar'})).toBeVisible();await page.getByRole('button',{name:'Leer documento',exact:true}).click();await capture('02-practice-comparison');
  await page.getByRole('button',{name:'Preparar valoración',exact:true}).click();await expect(desk.getByRole('region',{name:'Bandeja de valoración'})).toBeFocused();
  await page.getByRole('button',{name:'La evidencia permite continuar',exact:true}).click();
  await page.getByRole('button',{name:'Volver a la oficina',exact:true}).click();await openOfficeStation(page,'Archivo');await expect(page.getByRole('button',{name:'La evidencia permite continuar',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(desk.locator('.evidence-reader__open').nth(1)).toHaveAttribute('aria-pressed','true');await expect(desk.getByRole('article',{name:'Documento para comparar'})).toBeVisible();
  await page.getByRole('button',{name:'Registrar valoración',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await capture('03-practice-review');await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Registrar valoración',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Registrar valoración',exact:true}).click();await page.getByRole('button',{name:'Editar valoración',exact:true}).first().click();await expect(page.getByRole('dialog')).not.toBeVisible();
  await registerSearchAssessment(page);await expect(desk.locator('.search-receipt')).toContainText('Valoración registrada');await expect(desk.locator('.search-record')).toContainText('La evidencia permite continuar');await expect(page.getByRole('button',{name:'Registrar valoración',exact:true})).toHaveCount(0);await capture('04-practice-registered');
  await desk.getByText('Consultar retroalimentación de Práctica',{exact:true}).click();await expect(desk.getByText('Sin calificación',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Volver a la oficina',exact:true}).click();await openOfficeStation(page,'Archivo');await expect(desk.locator('.search-record')).toContainText('La evidencia permite continuar');await page.getByRole('button',{name:'Preparar otra valoración',exact:true}).click();await expect(page.getByRole('button',{name:'Registrar valoración',exact:true})).toBeDisabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });

 test(`Triplex documentary recovery, comparison and immutable reload ${width}`,async({page})=>{
  test.setTimeout(60000);await page.setViewportSize({width,height:width===390?844:900});await page.emulateMedia({reducedMotion:'reduce'});await reachTriplexSearch(page);
  const desk=page.getByTestId('search-document-desk');const capture=async(name:string)=>page.screenshot({path:evidencePath(`${name}-${width}.png`)});
  await expect(desk.locator('.evidence-reader__open')).toHaveCount(6);await expect(page.getByText(/Convenio modificatorio|CM-OP-CCVE/)).toHaveCount(0);await assertDeferredSearchFeedback(page);
  await desk.getByText('Antecedentes disponibles',{exact:true}).click();await expect(desk.locator('.search-background')).toContainText('Dirección de Obras Públicas');
  await desk.getByRole('button',{name:'Contrato de obra OP-CCVE-014-2025',exact:true}).click();await desk.getByRole('button',{name:'Comparar: Relación de pagos',exact:true}).click();await page.getByRole('button',{name:'Leer documento',exact:true}).click();await expect(desk.getByRole('article',{name:'Documento para comparar'})).toContainText('$4,176,000.00');await capture('05-triplex-initial');
  await page.getByRole('button',{name:'Preparar valoración',exact:true}).click();await page.getByRole('button',{name:'Los documentos aún no explican íntegramente la ejecución y los pagos',exact:true}).click();await page.getByRole('button',{name:'Variación entre las condiciones iniciales y los registros posteriores',exact:true}).click();await page.getByRole('button',{name:'Solicitar búsqueda adicional',exact:true}).click();await registerSearchAssessment(page);
  await page.getByTestId('office-navigation-hud').getByRole('button',{name:'Salida y notificación',exact:true}).click();await expect(page.locator('.mesa1-office-hud__context')).toContainText('Pendiente');await expect(page.locator('.mesa1-office-hud__context')).not.toContainText('No disponible');await openOfficeStation(page,'Archivo');await expect(page.getByRole('button',{name:'Registrar valoración',exact:true})).toHaveCount(0);
  const action=page.getByRole('button',{name:'Buscar documentación que autorice o formalice cambios de alcance, cantidades o monto',exact:true});await action.click();await page.getByRole('button',{name:'Registrar recuperación',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('Actuación de recuperación');await expect(page.getByText(/Convenio modificatorio|CM-OP-CCVE/)).toHaveCount(0);await capture('06-triplex-recovery-review');await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Registrar recuperación',exact:true})).toBeFocused();await registerSearchRecovery(page);
  await page.reload();await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();await openOfficeStation(page,'Archivo');await expect(desk.locator('.evidence-reader__open')).toHaveCount(7);await expect(page.getByRole('button',{name:'Registrar recuperación',exact:true})).toHaveCount(0);await expect(action).toBeDisabled();await assertDeferredSearchFeedback(page);
  await desk.getByRole('button',{name:'Convenio modificatorio CM-OP-CCVE-014-2025-01',exact:true}).click();await desk.getByRole('button',{name:'Comparar: Contrato de obra OP-CCVE-014-2025',exact:true}).click();await page.getByRole('button',{name:'Leer documento',exact:true}).click();await expect(desk.getByRole('article',{name:'Documento abierto'})).toContainText('Monto modificado: $4,176,000.00');await expect(desk.getByRole('article',{name:'Documento abierto'})).toContainText('Recuperada mediante actuación registrada:');await capture('07-triplex-recovered');
  await page.getByRole('button',{name:'Volver a la oficina',exact:true}).click();await expect(page.getByRole('button',{name:'Salida y notificación'})).toHaveAttribute('aria-disabled','false');await capture('08-triplex-office');
 });
}

test('alternative Triplex recovery never reveals the conditional agreement',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await reachTriplexSearch(page);
 await page.getByRole('button',{name:'Los documentos aún no explican íntegramente la ejecución y los pagos',exact:true}).click();await page.getByRole('button',{name:'Variación entre las condiciones iniciales y los registros posteriores',exact:true}).click();await page.getByRole('button',{name:'Solicitar búsqueda adicional',exact:true}).click();await registerSearchAssessment(page);await openOfficeStation(page,'Archivo');await page.getByRole('button',{name:'Consultar el inventario patrimonial actualizado del inmueble',exact:true}).click();await registerSearchRecovery(page);await openOfficeStation(page,'Archivo');await expect(page.getByText(/Convenio modificatorio|CM-OP-CCVE/)).toHaveCount(0);await expect(page.locator('.evidence-reader__open')).toHaveCount(6);await assertDeferredSearchFeedback(page);
});
