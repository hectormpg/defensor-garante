import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const browser = await chromium.launch();
const phase = process.env.CAPTURE_PHASE || 'after';
mkdirSync('docs/audits/gate-8c/evidence', { recursive: true });
try {
 for (const [width,height] of [[1440,900],[1366,768],[390,844]]) {
  const context = await browser.newContext({viewport:{width,height}});
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${process.env.PLAYWRIGHT_PORT}/`);
  await page.getByRole('button',{name:'Entrar a Mesa 1'}).click();
  await page.getByRole('button',{name:'Evaluación',exact:true}).click();
  await page.getByRole('button',{name:/Solicitud de contrato de servicios profesionales/}).click();
  await page.getByRole('button',{name:/Iniciar evaluación/}).click();
  await page.getByRole('button',{name:'Bandeja de solicitudes'}).click();
  await page.screenshot({path:`docs/audits/gate-8c/evidence/${phase}-${width}.png`,fullPage:true});
  if (phase === 'after') {
   if (width < 700) {
    await page.getByRole('button',{name:'Abrir solicitud y documentos'}).click();
    await page.screenshot({path:`docs/audits/gate-8c/evidence/document-${width}.png`,fullPage:true});
    await page.getByRole('button',{name:'Cerrar documento'}).click();
   }
   for (const name of ['Copia del contrato','Vigencia','Monto','Objeto o actividades','Documentación de autorización y trámite']) await page.getByRole('button',{name,exact:true}).click();
   await page.getByRole('button',{name:'Valorar aclaración',exact:true}).click();
   await page.getByRole('button',{name:'La solicitud permite continuar',exact:true}).click();
   await page.getByRole('button',{name:'Valorar competencia',exact:true}).click();
   await page.getByRole('button',{name:'Competencia completa',exact:true}).click();
   await page.getByRole('button',{name:'Revisar publicación',exact:true}).click();
   await page.getByRole('button',{name:'Parte de la información ya está publicada',exact:true}).click();
   await page.getByRole('button',{name:'Registrar decisión',exact:true}).click();
   await page.screenshot({path:`docs/audits/gate-8c/evidence/confirm-${width}.png`,fullPage:true});
   await page.getByRole('button',{name:'Confirmar registro',exact:true}).click();
   await page.screenshot({path:`docs/audits/gate-8c/evidence/registered-${width}.png`,fullPage:true});
  }
  await context.close();
 }
} finally { await browser.close(); }
