import type { Page } from '@playwright/test';
export async function registerRouting(page: Page): Promise<void> {
 await page.getByRole('button',{name:'Registrar turnado',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Revisar y registrar'});
 if(await dialog.isVisible()) await dialog.getByRole('button',{name:'Confirmar registro'}).click();
}
