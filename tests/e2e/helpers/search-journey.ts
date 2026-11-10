import { expect, type Page } from '@playwright/test';
import { openOfficeStation } from './office-navigation';
import { registerReception } from './reception-registration';
import { registerRouting } from './routing-registration';

export async function reachTriplexSearch(page: Page): Promise<void> {
  await page.goto('/?mesa1Seed=20261030');
  await page.getByRole('button', { name: 'Entrar a Mesa 1' }).click();
  await page.getByRole('button', { name: /^Evaluación$/ }).click();
  await page.getByRole('button', { name: /Rehabilitación del Centro Comunitario Valle del Encino/ }).click();
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click();
  await openOfficeStation(page, 'Bandeja de solicitudes');
  for (const name of ['Antecedentes del procedimiento y alcance pactado', 'Constancias sobre avances, incidencias y seguimiento técnico', 'Registros de conceptos ejecutados y aplicación de recursos', 'Instrumentos y antecedentes de ajustes realizados durante los trabajos']) await page.getByRole('button', { name, exact: true }).click();
  for (const name of ['El expediente identifica la obra y el periodo', 'La entidad puede atender el asunto', 'No hay una referencia pública para la información solicitada']) await page.getByRole('button', { name, exact: true }).click();
  await registerReception(page);
  await openOfficeStation(page, 'Directorio y turnado');
  for (const name of ['Dirección de Obras Públicas', 'Supervisión de Obra', 'Tesorería y Finanzas']) await page.getByRole('button', { name, exact: true }).click();
  await registerRouting(page);
  await openOfficeStation(page, 'Archivo');
}

export async function assertDeferredSearchFeedback(page: Page): Promise<void> {
  await expect(page.getByText(/Decisión esperada|Decisión alineada|Área por reforzar|Error principal|Consecuencia relacionada|Fundamento:|\b\d+\/100\b/i)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Solicitar pista|Pedir una pista/i })).toHaveCount(0);
}
