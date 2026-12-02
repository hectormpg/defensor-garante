import { PILOT_UG_2026_0142_CASE } from '../../mesa2/content/pilotCaseUG20260142';

const EXTRA_CASEBANK_FIELD_LABELS: Readonly<Record<string, string>> = Object.freeze({
  est_division: 'Unidad académica informante',
  est_periodo: 'Periodo estadístico reportado',
  est_indicador: 'Indicador estadístico consultado',
  est_conteo_cero: 'Conteo estadístico oficial',
  est_extension_institucional: 'Extensión telefónica institucional de enlace',
  est_correo_institucional: 'Correo electrónico institucional del enlace',
  cor_expediente: 'Número de expediente de auditoría',
  cor_contrato: 'Contrato público vinculado',
  cor_hallazgo: 'Hechos y desvío de recursos acreditado',
  cor_sancion: 'Determinación firme por corrupción',
  cor_monto_dano: 'Afectación al erario universitario',
  cor_domicilio_testigo: 'Domicilio particular de persona testigo',
  cor_curp_tercero: 'CURP de tercero particular compareciente',
  cor_firma_testigo: 'Firma autógrafa de persona testigo particular',
  c419_contratos_2025: 'Contratos de mantenimiento preventivo 2025',
  c419_padron_2025: 'Padrón de proveedores adjudicados 2025',
  c419_facturas_2024: 'Facturas y pólizas del ejercicio fiscal 2024',
  c419_anexo_obra_2025: 'Anexo técnico y desglose presupuestal de obra 2025',
});

const PILOT_FIELD_LABELS = new Map(
  PILOT_UG_2026_0142_CASE.cleanDocument.fields.map((field) => [field.fieldId, field.label] as const),
);

export function getReadableFieldLabelAcrossCaseBank(fieldId: string): string {
  return PILOT_FIELD_LABELS.get(fieldId) ?? EXTRA_CASEBANK_FIELD_LABELS[fieldId] ?? fieldId;
}
