/**
 * Presentational mapping from generic Mesa 1 practice area IDs to real UG institutional units.
 * Domain/controller area IDs remain unchanged so protected contract cases and scoring stay intact.
 */
export function getUGDisplayAreaLabel(areaId: string, fallbackLabel: string): string {
  if (areaId.endsWith(':responsible-area')) return 'Dirección de Recursos Humanos';
  if (areaId.endsWith(':archive-area')) return 'Archivo General de la UG';
  if (areaId.endsWith(':finance-area')) return 'Dirección de Recursos Financieros';
  return fallbackLabel;
}
