import { payroll } from '../../testado/payroll';
import type { Mesa2PilotCaseDefinition } from '../domain/longitudinalCase';
import {
  buildCleanDocumentRenderModel,
  createSemanticRegion,
  type CleanDocumentField,
  type DocumentFieldSection,
  type SemanticRegion,
} from '../domain/semanticRegion';

export const PILOT_CASE_UG_2026_0142_FOLIO = 'UG-2026-0142';
export const PILOT_PAYROLL_DOCUMENT_ID = 'UG-2026-0142-PAYROLL-V1';

const SECTION_BY_FIELD: Readonly<Record<string, DocumentFieldSection>> = {
  nom_nombre: 'PERSON',
  nom_cargo: 'PERSON',
  nom_rfc: 'PERSON',
  nom_curp: 'PERSON',
  nom_empleado: 'PERSON',
  nom_cuenta: 'PERSON',
  nom_sueldo: 'PAY',
  nom_compensacion: 'PAY',
  nom_isr: 'PAY',
  nom_prestamo: 'PAY',
  nom_neto: 'TOTAL',
  nom_firma: 'SIGNATURE',
};

const cleanFields: readonly CleanDocumentField[] = payroll.map((item) => ({
  fieldId: item.id,
  label: item.label,
  value: item.value,
  kind: item.kind,
  section: SECTION_BY_FIELD[item.id] ?? 'PERSON',
}));

/**
 * Clean render model for Mesa 2 / Evaluation mode: zero dotted clues or juridical attributes.
 */
export const PILOT_UG_2026_0142_CASE: Mesa2PilotCaseDefinition = Object.freeze({
  expedienteFolio: PILOT_CASE_UG_2026_0142_FOLIO,
  title: 'Expediente UG-2026-0142 · Recibo de Nómina y Denuncia en Trámite',
  requestNarrative:
    'La persona solicitante requiere: (1) versión pública del comprobante de percepciones y deducciones del Director de Adquisiciones y Recursos Materiales correspondiente a la 2.ª quincena de mayo de 2026; y (2) confirmar si existe una denuncia administrativa en trámite contra dicha persona servidora pública.',
  pendingComplaintSummary:
    'Planteamiento ante el Comité UG: El área administrativa informa que existe una denuncia administrativa en trámite sin resolución ni sanción firme vinculada al expediente y consulta además sobre un rubro estadístico reportado en cero.',
  cleanDocument: buildCleanDocumentRenderModel({
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    folio: PILOT_CASE_UG_2026_0142_FOLIO,
    institution: 'UNIVERSIDAD DE GUANAJUATO',
    department: 'DIRECCIÓN DE RECURSOS HUMANOS',
    title: 'RECIBO DE NÓMINA',
    subtitle: 'Comprobante de percepciones y deducciones quincenales',
    period: '2.ª quincena · mayo 2026',
    regime: 'sueldos y salarios',
    fields: cleanFields,
  }),
});

/**
 * Invisible evaluation regions — strictly kept in Mesa 2 domain/evaluation layer, never exposed to DOM.
 */
export const PILOT_UG_2026_0142_SEMANTIC_REGIONS: readonly SemanticRegion[] = Object.freeze([
  createSemanticRegion({
    regionId: 'ug142-nom-nombre',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_nombre',
    label: 'Nombre del servidor público',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia sobre identidad de personas servidoras públicas que ejercen recursos públicos.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-cargo',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_cargo',
    label: 'Cargo',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia sobre puesto y funciones públicas desempeñadas.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-rfc',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_rfc',
    label: 'RFC',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Dato personal identificativo de persona física sujeto a confidencialidad sin temporalidad.',
    expectedRedactionTag: '[RFC]',
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-curp',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_curp',
    label: 'CURP',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Clave Única de Registro de Población confidencial sin temporalidad.',
    expectedRedactionTag: '[CURP]',
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-empleado',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_empleado',
    label: 'Número de empleado / usuario institucional',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Identificador interno vinculado a seguridad informática y expediente personal del trabajador.',
    expectedRedactionTag: '[ID EMPLEADO]',
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-cuenta',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_cuenta',
    label: 'Cuenta bancaria / CLABE',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Dato bancario patrimonial confidencial sin temporalidad.',
    expectedRedactionTag: '[NÚMERO DE CUENTA]',
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-sueldo',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_sueldo',
    label: 'Sueldo base',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación común de transparencia sobre remuneración bruta tabulada.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-compensacion',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_compensacion',
    label: 'Compensación garantizada',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia sobre percepciones ordinarias con cargo al erario.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-isr',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_isr',
    label: 'Deducción ISR',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Retención fiscal legal vinculada a remuneración pública bruta y neta.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-prestamo',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_prestamo',
    label: 'Deducción préstamo personal',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Obligación financiera de índole estrictamente privada y patrimonial del trabajador (confidencial sin temporalidad).',
    expectedRedactionTag: '[DATO PATRIMONIAL]',
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-neto',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_neto',
    label: 'Total neto',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación común de transparencia sobre remuneración neta percibida.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug142-nom-firma',
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    fieldId: 'nom_firma',
    label: 'Firma del servidor público',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Firma autógrafa digitalizada en recibo de nómina individual (dato biométrico/personal en esfera laboral privada).',
    expectedRedactionTag: '[FIRMA]',
  }),
]);
