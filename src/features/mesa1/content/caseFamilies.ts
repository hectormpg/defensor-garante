import type { Mesa1CaseFamilyId } from '../domain/caseRoster';

export interface Mesa1CaseFamily {
  readonly id: Mesa1CaseFamilyId;
  readonly label: string;
  readonly learningFocus: string;
}

export const MESA1_CASE_FAMILIES: readonly Mesa1CaseFamily[] = Object.freeze([
  Object.freeze({
    id: 'NOMINA',
    label: 'Nómina y remuneraciones',
    learningFocus: 'Comprensión, competencia, búsqueda y respuesta sobre información institucional.',
  }),
  Object.freeze({
    id: 'SERVICIOS_PROFESIONALES',
    label: 'Servicios profesionales',
    learningFocus: 'Competencia parcial, varias áreas y exhaustividad de búsqueda.',
  }),
  Object.freeze({
    id: 'BECA_APOYO',
    label: 'Becas y apoyos',
    learningFocus: 'Orientación, información publicada y continuidad del expediente.',
  }),
  Object.freeze({
    id: 'OBRA_PUBLICA',
    label: 'Obra pública',
    learningFocus: 'Integración de contratación, ejecución, supervisión, pagos y modificaciones.',
  }),
]);
