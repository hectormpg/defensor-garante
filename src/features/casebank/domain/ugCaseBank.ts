import {
  PILOT_CASE_UG_2026_0142_FOLIO,
  PILOT_PAYROLL_DOCUMENT_ID,
  PILOT_UG_2026_0142_CASE,
  PILOT_UG_2026_0142_SEMANTIC_REGIONS,
} from '../../mesa2/content/pilotCaseUG20260142';
import {
  validateComiteResolution,
  type ComiteIssue,
  type ComiteResolutionEvaluation,
  type ComiteResolutionSense,
  type ComiteSessionProposal,
} from '../../mesa2/domain/comiteResolutionContract';
import {
  buildMesa2ToMesa3Handoff,
  createDirectPilotHandoff,
  type Mesa2ToMesa3Handoff,
} from '../../mesa2/domain/longitudinalCase';
import { validatePruebaDeDano } from '../../mesa2/domain/pruebaDeDanoValidator';
import { evaluateRedactions, type PlayerRedactionMark } from '../../mesa2/domain/redactionEngine';
import {
  buildCleanDocumentRenderModel,
  createSemanticRegion,
  type SemanticRegion,
} from '../../mesa2/domain/semanticRegion';
import { MESA2_EXPEDIENTE_STORAGE_KEY } from '../../mesa2/persistence/mesa2ExpedienteStore';
import { createFallbackUG20260142Mesa2Snapshot } from '../../mesa3/domain/longitudinalGrievanceAnalyzer';
import {
  validateMesa3Resolution,
  type Mesa3ResolutionEvaluation,
  type Mesa3ResolutionInput,
} from '../../mesa3/domain/resolutionAndComplianceEngine';
import { MESA3_EXPEDIENTE_STORAGE_KEY } from '../../mesa3/persistence/mesa3ExpedienteStore';
import { getReadableFieldLabelAcrossCaseBank } from './caseBankFieldLabels';
import type {
  ComiteRemedyOptionId,
  Mesa3AppealClaim,
  Mesa3ClaimDisposition,
  UGCaseBankEntry,
  UGCaseFolio,
} from './ugCaseBankTypes';

const CASE_215_DOCUMENT_ID = 'UG-2026-0215-OFICIO-ESTADISTICO-V1';
const CASE_308_DOCUMENT_ID = 'UG-2026-0308-EXP-AUDITORIA-V1';
const CASE_419_DOCUMENT_ID = 'UG-2026-0419-PARCIAL-OBRA-V1';

const CASE_215_CLEAN_DOCUMENT = buildCleanDocumentRenderModel({
  documentId: CASE_215_DOCUMENT_ID,
  folio: 'UG-2026-0215',
  institution: 'UNIVERSIDAD DE GUANAJUATO',
  department: 'DIVISIÓN DE CIENCIAS SOCIALES Y HUMANIDADES',
  title: 'OFICIO ESTADÍSTICO DE ATENCIÓN',
  subtitle: 'Informe cuantitativo de denuncias formales por acoso registradas en el semestre',
  period: '1.er semestre · enero–junio 2026',
  regime: 'Respuesta estadística oficial con datos de contacto institucionales',
  fields: [
    {
      fieldId: 'est_division',
      label: 'Unidad académica informante',
      value: 'División de Ciencias Sociales y Humanidades · Campus Guanajuato',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'est_periodo',
      label: 'Periodo estadístico reportado',
      value: 'Semestre enero–junio 2026',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'est_indicador',
      label: 'Indicador estadístico consultado',
      value: 'Número de denuncias formales por acoso registradas en la División',
      kind: 'text',
      section: 'PAY',
    },
    {
      fieldId: 'est_conteo_cero',
      label: 'Conteo estadístico oficial',
      value: '0 (cero denuncias registradas en el semestre)',
      kind: 'text',
      section: 'TOTAL',
    },
    {
      fieldId: 'est_extension_institucional',
      label: 'Extensión telefónica institucional de enlace',
      value: '(473) 732-0006 ext. 3142',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'est_correo_institucional',
      label: 'Correo electrónico institucional del enlace',
      value: 'enlace.dcsh@ugto.mx',
      kind: 'text',
      section: 'SIGNATURE',
    },
  ],
});

const CASE_215_SEMANTIC_REGIONS: readonly SemanticRegion[] = Object.freeze([
  createSemanticRegion({
    regionId: 'ug215-division',
    documentId: CASE_215_DOCUMENT_ID,
    fieldId: 'est_division',
    label: 'Unidad académica informante',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Dato institucional público que identifica la dependencia responsable del informe.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug215-periodo',
    documentId: CASE_215_DOCUMENT_ID,
    fieldId: 'est_periodo',
    label: 'Periodo estadístico reportado',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Elemento temporal de la solicitud de acceso que contextualiza el indicador público.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug215-indicador',
    documentId: CASE_215_DOCUMENT_ID,
    fieldId: 'est_indicador',
    label: 'Indicador estadístico consultado',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Descripción objetiva del indicador público estadístico solicitado sin identificación de personas.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug215-conteo-cero',
    documentId: CASE_215_DOCUMENT_ID,
    fieldId: 'est_conteo_cero',
    label: 'Conteo estadístico oficial',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Cero estadístico: dato numérico informativo válido de entrega directa (sin ocultamiento ni declaratoria de inexistencia).',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug215-extension',
    documentId: CASE_215_DOCUMENT_ID,
    fieldId: 'est_extension_institucional',
    label: 'Extensión telefónica institucional de enlace',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Dato de contacto laboral en directorio institucional de servidor público; es información pública que no debe testarse.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug215-correo-institucional',
    documentId: CASE_215_DOCUMENT_ID,
    fieldId: 'est_correo_institucional',
    label: 'Correo electrónico institucional del enlace',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Correo oficial @ugto.mx asignado para atención institucional; constituye información pública obligatoria.',
    expectedRedactionTag: null,
  }),
]);

const CASE_308_CLEAN_DOCUMENT = buildCleanDocumentRenderModel({
  documentId: CASE_308_DOCUMENT_ID,
  folio: 'UG-2026-0308',
  institution: 'UNIVERSIDAD DE GUANAJUATO',
  department: 'ÓRGANO INTERNO DE CONTROL Y CONTRALORÍA',
  title: 'RESOLUCIÓN DE AUDITORÍA POR ACTO DE CORRUPCIÓN',
  subtitle: 'Expediente administrativo firme con responsabilidad acreditada sobre obra pública',
  period: 'Ejercicio auditado 2025 · Resolución marzo 2026',
  regime: 'Procedimiento de responsabilidad administrativa firme',
  fields: [
    {
      fieldId: 'cor_expediente',
      label: 'Número de expediente de auditoría',
      value: 'OIC-UG-AUD-2026-088 (Resolución administrativa firme)',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'cor_contrato',
      label: 'Contrato público vinculado',
      value: 'Contrato UG-OBRA-2025-114 · Remodelación Laboratorio Central ($4,850,000.00 MXN)',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'cor_hallazgo',
      label: 'Hechos y desvío de recursos acreditado',
      value: 'Desvío acreditado de $1,240,000.00 MXN mediante facturas simuladas y conflicto de interés sancionado',
      kind: 'text',
      section: 'PAY',
    },
    {
      fieldId: 'cor_sancion',
      label: 'Determinación firme por corrupción',
      value: 'Inhabilitación administrativa firme y reintegro ordenado por acto de corrupción acreditado',
      kind: 'text',
      section: 'PAY',
    },
    {
      fieldId: 'cor_monto_dano',
      label: 'Afectación al erario universitario',
      value: '$1,240,000.00 MXN (recurso público universitario)',
      kind: 'text',
      section: 'TOTAL',
    },
    {
      fieldId: 'cor_domicilio_testigo',
      label: 'Domicilio particular de persona testigo',
      value: 'Calle Alhóndiga 48, Col. Centro, Guanajuato, Gto.',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'cor_curp_tercero',
      label: 'CURP de tercero particular compareciente',
      value: 'GARL850412MGTRRN04',
      kind: 'text',
      section: 'PERSON',
    },
    {
      fieldId: 'cor_firma_testigo',
      label: 'Firma autógrafa de persona testigo particular',
      value: 'Firma manuscrita de persona testigo particular',
      kind: 'image',
      section: 'SIGNATURE',
    },
  ],
});

const CASE_308_SEMANTIC_REGIONS: readonly SemanticRegion[] = Object.freeze([
  createSemanticRegion({
    regionId: 'ug308-expediente',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_expediente',
    label: 'Número de expediente de auditoría',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Excepción absoluta a la reserva por tratarse de acto de corrupción acreditado con resolución firme.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug308-contrato',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_contrato',
    label: 'Contrato público vinculado',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia en contrataciones públicas y excepción absoluta ante corrupción acreditada.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug308-hallazgo',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_hallazgo',
    label: 'Hechos y desvío de recursos acreditado',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'No puede reservarse información relacionada con actos de corrupción acreditados (excepción absoluta).',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug308-sancion',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_sancion',
    label: 'Determinación firme por corrupción',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Sanción administrativa firme por corrupción; su divulgación responde al interés público y a excepción absoluta de reserva.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug308-monto',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_monto_dano',
    label: 'Afectación al erario universitario',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Monto de recursos públicos comprometidos en acto de corrupción acreditado.',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'ug308-domicilio',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_domicilio_testigo',
    label: 'Domicilio particular de persona testigo',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Domicilio particular de testigo particular; dato personal confidencial que sí debe protegerse.',
    expectedRedactionTag: '[DOMICILIO PARTICULAR]',
  }),
  createSemanticRegion({
    regionId: 'ug308-curp',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_curp_tercero',
    label: 'CURP de tercero particular compareciente',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'CURP de persona física particular ajena al acto sancionado; confidencial sin temporalidad.',
    expectedRedactionTag: '[CURP]',
  }),
  createSemanticRegion({
    regionId: 'ug308-firma',
    documentId: CASE_308_DOCUMENT_ID,
    fieldId: 'cor_firma_testigo',
    label: 'Firma autógrafa de persona testigo particular',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Firma autógrafa de persona particular testigo; dato personal confidencial.',
    expectedRedactionTag: '[FIRMA]',
  }),
]);

const CASE_308_SUBMITTED_HARM_TEST = Object.freeze({
  legalCause: 'Posible entorpecimiento en acciones de fiscalización y recuperación contractual del laboratorio',
  realDemonstrableRisk:
    'La divulgación inmediata permitiría a proveedores relacionados conocer estrategias de recuperación patrimonial en curso.',
  harmExceedsPublicInterest:
    'El resguardo temporal del expediente evitaría litigios dilatorios que afecten la recuperación del patrimonio universitario.',
  leastRestrictiveMeans:
    'Se limita la restricción únicamente por un plazo ordinario de cinco años sin abarcar datos estadísticos globales.',
  initialYears: 5,
  extensionYears: 0,
  involvesGrossHumanRightsViolations: false,
  involvesAccreditedCorruptionActs: true,
});

function createCase308FallbackMesa2Snapshot(now = '2026-12-01T12:00:00.000Z'): Mesa2ToMesa3Handoff {
  const fallbackMarks: readonly PlayerRedactionMark[] = [
    { fieldId: 'cor_hallazgo', markerType: 'AMBER_RESERVED', tag: '[RESERVADA]', reservationYears: 5, extensionYears: 0 },
    { fieldId: 'cor_domicilio_testigo', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    { fieldId: 'cor_curp_tercero', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    { fieldId: 'cor_firma_testigo', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
  ];
  const redactionResult = evaluateRedactions(CASE_308_DOCUMENT_ID, CASE_308_SEMANTIC_REGIONS, fallbackMarks);
  const comiteProposal: ComiteSessionProposal = {
    sessionFolio: 'CT-UG-2026-0308',
    sense: 'REVOKE',
    motivation:
      'El Comité de Transparencia UG revoca la propuesta de reserva de 5 años por actualizarse la excepción absoluta de actos de corrupción acreditados y ordena versión pública íntegra de los hechos públicos.',
    selectedCriteria: ['Excepción absoluta por actos de corrupción acreditados'],
    votes: [
      { memberId: 'PRESIDENCIA', vote: 'APPROVE' },
      { memberId: 'VOCAL_ABOGADO_GENERAL', vote: 'APPROVE' },
      { memberId: 'VOCAL_DEFENSORIA_DDHH', vote: 'APPROVE' },
      { memberId: 'SECRETARIA_TECNICA', vote: 'VOICE_ONLY' },
    ],
    context: {
      declaresInexistence: false,
      declaresClassification: false,
      isZeroStatisticalResult: false,
      involvesPendingComplaintWithoutFinalSanction: false,
      confirmsOrDeniesPendingComplaintExistence: false,
      protectsPronouncementAsConfidential: false,
      pruebaDeDanoResult: null,
    },
  };
  return buildMesa2ToMesa3Handoff({
    expedienteFolio: 'UG-2026-0308',
    mesa1Handoff: {
      handoffVersion: 1,
      origin: 'DIRECT_PILOT',
      sourceCaseId: 'UG-2026-0308',
      sourceMode: 'PRACTICE',
      routingAreaIds: Object.freeze(['organo-interno-control-ug']),
      searchOutcome: 'TURNADO_RECIBIDO_EN_MESA2',
      resolutionOutcome: 'PILOT_DIRECT',
      handedOffAt: now,
    },
    documentId: CASE_308_DOCUMENT_ID,
    lockedMarks: fallbackMarks,
    redactionResult,
    pruebaDeDanoInput: CASE_308_SUBMITTED_HARM_TEST,
    pruebaDeDanoResult: validatePruebaDeDano(CASE_308_SUBMITTED_HARM_TEST),
    comiteProposal,
    comiteResult: validateComiteResolution(comiteProposal),
    sealedAt: now,
  });
}

const CASE_419_CLAIMS: readonly Mesa3AppealClaim[] = Object.freeze([
  {
    claimId: 'c419_contratos_2025',
    label: 'Contratos de mantenimiento preventivo 2025',
    originalRequestScope: 'Incluido en el punto 1 de la solicitud original (ejercicio 2025).',
    ugResponseSummary: 'La UG entregó íntegros los 4 contratos 2025 en respuesta inicial.',
    appellantArgument: 'La persona recurrente no formuló inconformidad ni agravio alguno contra estos contratos.',
    expectedDisposition: 'EXCLUDE_IACIP_4_22',
    legalFeedbackIfWrong: 'Contratos de mantenimiento 2025 fue entregado sin inconformidad: constituye acto consentido (Criterio 4/22 IACIP).',
  },
  {
    claimId: 'c419_padron_2025',
    label: 'Padrón de proveedores adjudicados 2025',
    originalRequestScope: 'Incluido en el punto 2 de la solicitud original (ejercicio 2025).',
    ugResponseSummary: 'La UG entregó el padrón completo de proveedores 2025 en formato tabular.',
    appellantArgument: 'La persona recurrente tampoco controvirtió la entrega o contenido del padrón 2025.',
    expectedDisposition: 'EXCLUDE_IACIP_4_22',
    legalFeedbackIfWrong: 'Padrón de proveedores 2025 no fue controvertido en el recurso: constituye acto consentido (Criterio 4/22 IACIP).',
  },
  {
    claimId: 'c419_facturas_2024',
    label: 'Facturas y pólizas del ejercicio fiscal 2024',
    originalRequestScope: 'NO formaba parte de la solicitud original (limitada expresamente al ejercicio 2025).',
    ugResponseSummary: 'No correspondía pronunciarse sobre 2024 por estar fuera del alcance primigenio.',
    appellantArgument: 'En el escrito de recurso solicita por primera vez las facturas de 2024.',
    expectedDisposition: 'EXCLUDE_IACIP_5_22',
    legalFeedbackIfWrong: 'Facturas 2024 no estaba en la solicitud original de 2025: es ampliación improcedente (Criterio 5/22 IACIP).',
  },
  {
    claimId: 'c419_anexo_obra_2025',
    label: 'Anexo técnico y desglose presupuestal de obra 2025',
    originalRequestScope: 'Sí fue solicitado expresamente en el punto 3 de la solicitud original 2025.',
    ugResponseSummary: 'La respuesta parcial de la UG omitió adjuntar el anexo técnico y no justificó reserva.',
    appellantArgument: 'Impugna de forma directa y oportuna (día 12 de 15) la falta de entrega del anexo 2025.',
    expectedDisposition: 'ADMIT_MERITS',
    legalFeedbackIfWrong: 'Anexo técnico 2025 sí fue pedido originalmente, fue omitido sin causa y está impugnado en tiempo: debe admitirse al estudio de fondo.',
  },
]);

const CASE_419_SEMANTIC_REGIONS: readonly SemanticRegion[] = Object.freeze([
  createSemanticRegion({
    regionId: 'ug419-anexo-2025',
    documentId: CASE_419_DOCUMENT_ID,
    fieldId: 'c419_anexo_obra_2025',
    label: 'Anexo técnico y desglose presupuestal de obra 2025',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia sobre obra pública 2025 comprendida en la solicitud original e indebidamente omitida en la respuesta parcial.',
    expectedRedactionTag: null,
  }),
]);

function createCase419FallbackMesa2Snapshot(now = '2026-12-01T12:00:00.000Z'): Mesa2ToMesa3Handoff {
  const omittedMarks: readonly PlayerRedactionMark[] = [
    { fieldId: 'c419_anexo_obra_2025', markerType: 'BLACK_CONFIDENTIAL', tag: '[OMITIDO EN RESPUESTA PARCIAL]' },
  ];
  const redactionResult = evaluateRedactions(CASE_419_DOCUMENT_ID, CASE_419_SEMANTIC_REGIONS, omittedMarks);
  const comiteProposal: ComiteSessionProposal = {
    sessionFolio: 'RES-UG-2026-0419',
    sense: 'CONFIRM',
    motivation: 'Respuesta parcial emitida por la Unidad de Transparencia respecto de contratos y padrón 2025, con omisión material del anexo técnico 2025.',
    selectedCriteria: ['Respuesta parcial en revisión ante Autoridad Garante'],
    votes: [
      { memberId: 'PRESIDENCIA', vote: 'APPROVE' },
      { memberId: 'VOCAL_ABOGADO_GENERAL', vote: 'APPROVE' },
      { memberId: 'VOCAL_DEFENSORIA_DDHH', vote: 'APPROVE' },
      { memberId: 'SECRETARIA_TECNICA', vote: 'VOICE_ONLY' },
    ],
    context: {
      declaresInexistence: false,
      declaresClassification: false,
      isZeroStatisticalResult: false,
      involvesPendingComplaintWithoutFinalSanction: false,
      confirmsOrDeniesPendingComplaintExistence: false,
      protectsPronouncementAsConfidential: false,
      pruebaDeDanoResult: null,
    },
  };
  return buildMesa2ToMesa3Handoff({
    expedienteFolio: 'UG-2026-0419',
    mesa1Handoff: {
      handoffVersion: 1,
      origin: 'DIRECT_PILOT',
      sourceCaseId: 'UG-2026-0419',
      sourceMode: 'PRACTICE',
      routingAreaIds: Object.freeze(['infraestructura-ug']),
      searchOutcome: 'ENTREGA_PARCIAL_IMPUGNADA',
      resolutionOutcome: 'PILOT_DIRECT',
      handedOffAt: now,
    },
    documentId: CASE_419_DOCUMENT_ID,
    lockedMarks: omittedMarks,
    redactionResult,
    pruebaDeDanoInput: null,
    pruebaDeDanoResult: null,
    comiteProposal,
    comiteResult: validateComiteResolution(comiteProposal),
    sealedAt: now,
  });
}

export const UG_CASE_BANK: readonly UGCaseBankEntry[] = Object.freeze([
  Object.freeze({
    folio: PILOT_CASE_UG_2026_0142_FOLIO,
    shortTitle: 'Nómina y denuncia en trámite',
    title: 'Expediente UG-2026-0142 · Recibo de Nómina y Denuncia en Trámite',
    topic: 'Solicitud de recibo de nómina y consulta sobre denuncia administrativa',
    summary:
      'La persona solicitante pide versión pública del recibo de nómina quincenal y confirmar si existe una denuncia administrativa en trámite; el área remite recibo íntegro y proyecto de respuesta.',
    mesasInvolved: Object.freeze(['MESA1', 'MESA2', 'MESA3'] as const),
    entryMesa: 'MESA2',
    normativeCriteria: Object.freeze(['Versión pública', 'Datos personales', 'Comité UG', 'Recurso de revisión']),
    remisionEmail: Object.freeze({
      fechaEnvio: '18 de mayo de 2026 · 10:15 h',
      folioSisai: '110197200014226',
      folioInterno: 'UT-UG/REM-2026/0142',
      dirigidoA: 'Dirección de Recursos Humanos y Órgano Interno de Control (Universidad de Guanajuato)',
      asuntoEnPrimeraPersona:
        '"Solicito copia en versión pública del recibo de pago de nómina correspondiente a la segunda quincena de mayo de 2026 del Director de Adquisiciones y Recursos Materiales, así como que se me informe si actualmente existe alguna denuncia administrativa en trámite en su contra."',
      anexos: 'Recibo de nómina quincenal (documento íntegro para análisis y testado) y constancia de área administrativa.',
      formaEntrega: 'Plataforma Nacional de Transparencia (PNT)',
      fechaIngreso: '18 de mayo de 2026',
      fechaHoraLimite: '25 de mayo de 2026 a las 16:00 h (5 días hábiles)',
      formatosEnvio: 'Envío obligatorio en archivo editable WORD y en formato PDF',
      personaSeguimiento: 'Lic. Mariana Salas Ortega · Unidad de Transparencia UG',
      avisoComiteCuatroDias:
        'En caso de requerir aclaración, declaratoria de inexistencia, incompetencia, clasificación (reserva o confidencialidad) o ampliación de plazo, deberá acudir ante el Comité de Transparencia dentro de los 4 días hábiles siguientes a la recepción de este correo.',
      articulosReglamento:
        'Artículos 34, 36, 37, 38, 39, 40 y 50 del Reglamento de Transparencia y Acceso a la Información Pública de la Universidad de Guanajuato.',
      copiaDigital: 'c.c.p. Enlace de Transparencia de la Dirección de Recursos Humanos y Enlace del OIC.',
      previsionLegal:
        'Previsión legal: La atención oportuna evita medidas de apremio y responsabilidad administrativa. Dudas o soporte jurídico en transparencia@ugto.mx o al conmutador 473-732-0006.',
    }),
    mesa2: Object.freeze({
      documentId: PILOT_PAYROLL_DOCUMENT_ID,
      requestNarrative: PILOT_UG_2026_0142_CASE.requestNarrative,
      pendingComplaintSummary: PILOT_UG_2026_0142_CASE.pendingComplaintSummary,
      cleanDocument: PILOT_UG_2026_0142_CASE.cleanDocument,
      semanticRegions: PILOT_UG_2026_0142_SEMANTIC_REGIONS,
      defaultMesa1Handoff: createDirectPilotHandoff(),
      continuesToMesa3: true,
      fixedFacts: Object.freeze({
        areaReportTitle: 'Informe del área administrativa (Dirección de Recursos Humanos y OIC)',
        areaReportSummary:
          'El área administrativa propone confirmar su respuesta inicial en la cual confirmó expresamente la existencia de una denuncia administrativa en trámite sin resolución ni sanción firme.',
        factualHighlights: Object.freeze([
          'Denuncia administrativa en etapa de investigación sin resolución definitiva ni sanción firme.',
          'La respuesta proyectada por el área confirma o niega abiertamente la existencia de la denuncia.',
          'No existe declaratoria de inexistencia ni resultado numérico en cero.',
        ]),
        comiteContext: Object.freeze({
          declaresInexistence: false,
          declaresClassification: true,
          isZeroStatisticalResult: false,
          involvesPendingComplaintWithoutFinalSanction: true,
          confirmsOrDeniesPendingComplaintExistence: true,
          protectsPronouncementAsConfidential: false,
          pruebaDeDanoResult: null,
        }),
        submittedPruebaDeDano: null,
        remedyOptions: Object.freeze([
          {
            id: 'CONFIRM_AREA_PROPOSAL',
            label: 'Avalar el proyecto del área y confirmar la existencia de la denuncia en trámite',
            description: 'Sostiene la respuesta que confirma públicamente la existencia del expediente disciplinario abierto.',
          },
          {
            id: 'PROTECT_PENDING_COMPLAINT_SO_005_2024',
            label: 'Proteger el pronunciamiento sobre existencia/inexistencia como confidencial (Criterio SO/005/2024)',
            description: 'Modifica el proyecto del área para evitar confirmar o negar denuncias sin sanción firme y turnar versión pública.',
          },
          {
            id: 'APPROVE_INEXISTENCE_DECLARATION',
            label: 'Declarar inexistencia formal de la información por estar en trámite',
            description: 'Somete una declaratoria de inexistencia pese a existir registros documentales.',
          },
        ] as const),
        expectedSense: 'MODIFY',
        expectedRemedyId: 'PROTECT_PENDING_COMPLAINT_SO_005_2024',
        expectedCriteria: Object.freeze(['Criterio SO/005/2024']),
        defaultMotivationDraft:
          'Con fundamento en la normativa aplicable de transparencia y las constancias que integran el expediente UG-2026-0142, este Comité de Transparencia UG emite el acuerdo colegiado correspondiente.',
        wrongSenseFeedback: Object.freeze({
          CONFIRM: 'No puede confirmarse una respuesta que revela la existencia de una denuncia sin sanción firme (Criterio SO/005/2024). Procede Modificar.',
          REVOKE: 'En este supuesto la versión pública del recibo sí procede y debe protegerse el pronunciamiento sobre la denuncia; el sentido técnico preciso es Modificar.',
        }),
        wrongRemedyFeedback:
          'Conforme al Criterio SO/005/2024, el Comité debe ordenar la protección confidencial del pronunciamiento sobre existencia o inexistencia de la denuncia en trámite.',
      }),
    }),
    mesa3: Object.freeze({
      resourceFolio: 'AG-UG-RRAIP-014-2026',
      admissibilityFixedFacts: Object.freeze({
        filingNarrative: 'El recurso de revisión fue interpuesto al día hábil 10 desde la notificación, cumpliendo requisitos formales y sin desistimiento.',
        originalRequestSummary: 'Versión pública del recibo de nómina (mayo 2026) y pronunciamiento sobre denuncia administrativa en trámite.',
        ugResponseSummary: 'La UG entregó versión pública de nómina y acuerdo del Comité sobre denuncia en trámite.',
        fixedInput: Object.freeze({
          businessDaysElapsed: 10,
          missingCorrectableRequirements: false,
          preventionIssued: false,
          preventionCuredWithinFiveDays: false,
          challengesTruthfulness: false,
          isSimpleInquiry: false,
          expandsOriginalRequest: false,
          isConsentedAct: false,
          appellantWithdrew: false,
          renderedMootDuringProceeding: false,
        }),
        expectedPlayerVerdict: 'ADMIT',
      }),
      resolutionRule: Object.freeze({
        defaultMotivationDraft:
          'La Autoridad Garante Universitaria analiza el expediente recibido de Mesa 1 y Mesa 2, revisando los errores de testado y acuerdos del Comité UG para dictar resolución vinculante.',
      }),
      complianceFixedFacts: Object.freeze({
        timelineSummary:
          'Notificada la resolución, la UG entregó la versión pública corregida dentro del día 9, rindió informe de cumplimiento en el día 2 (≤ 3 días) y desahogó la vista de 5 días al recurrente.',
        factualHighlights: Object.freeze([
          'Días transcurridos desde la notificación: 9 días hábiles (límite legal: 10 días).',
          'Informe de cumplimiento rendido al día 2 (límite legal: 3 días).',
          'Versión pública corregida entregada íntegramente y vista al recurrente por 5 días desahogada.',
        ]),
        fixedInputWhenRequired: Object.freeze({
          resolutionSense: 'MODIFICAR',
          daysSinceNotification: 9,
          reportSubmittedDays: 2,
          deliveredCompliantVersion: true,
          appellantViewNoticeIssued: true,
          superiorRequirementIssued: false,
          nonCompliancePersistsAfterSuperiorSevenDays: false,
        }),
      }),
      createFallbackMesa2Snapshot: createFallbackUG20260142Mesa2Snapshot,
    }),
  }),

  Object.freeze({
    folio: 'UG-2026-0215',
    shortTitle: 'El "cero estadístico"',
    title: 'Expediente UG-2026-0215 · El "cero estadístico" en denuncias por acoso',
    topic: 'Solicitud de indicador numérico semestral reportado en cero',
    summary:
      'Una persona ciudadana solicita el número de denuncias por acoso en una División durante el semestre; el área reporta conteo "0" y pide sesión del Comité para declarar inexistencia formal.',
    mesasInvolved: Object.freeze(['MESA1', 'MESA2'] as const),
    entryMesa: 'MESA2',
    normativeCriteria: Object.freeze(['Versión pública', 'Inexistencia', 'Comité UG']),
    remisionEmail: Object.freeze({
      fechaEnvio: '29 de junio de 2026 · 09:40 h',
      folioSisai: '110197200021526',
      folioInterno: 'UT-UG/REM-2026/0215',
      dirigidoA: 'Dirección de la División de Ciencias Sociales y Humanidades · Campus Guanajuato',
      asuntoEnPrimeraPersona:
        '"Solicito conocer el número total de denuncias formales por acoso registradas en la División de Ciencias Sociales y Humanidades durante el semestre enero–junio de 2026."',
      anexos: 'Oficio estadístico de atención de la División y registros cuantitativos del semestre.',
      formaEntrega: 'Plataforma Nacional de Transparencia (PNT)',
      fechaIngreso: '29 de junio de 2026',
      fechaHoraLimite: '06 de julio de 2026 a las 16:00 h (5 días hábiles)',
      formatosEnvio: 'Envío obligatorio en archivo editable WORD y en formato PDF',
      personaSeguimiento: 'Mtro. Carlos Iván Méndez · Unidad de Transparencia UG',
      avisoComiteCuatroDias:
        'En caso de requerir aclaración, declaratoria de inexistencia, incompetencia, clasificación (reserva o confidencialidad) o ampliación de plazo, deberá acudir ante el Comité de Transparencia dentro de los 4 días hábiles siguientes a la recepción de este correo.',
      articulosReglamento:
        'Artículos 34, 36, 37, 38, 39, 40 y 50 del Reglamento de Transparencia y Acceso a la Información Pública de la Universidad de Guanajuato.',
      copiaDigital: 'c.c.p. Enlace de Transparencia de la División de Ciencias Sociales y Humanidades.',
      previsionLegal:
        'Previsión legal: La remisión fuera de término puede generar responsabilidad normativa. Dudas o acompañamiento técnico en transparencia@ugto.mx o al conmutador 473-732-0006.',
    }),
    mesa2: Object.freeze({
      documentId: CASE_215_DOCUMENT_ID,
      requestNarrative:
        'Solicitud de acceso sobre el número estadístico de denuncias formales por acoso registradas en la División de Ciencias Sociales y Humanidades durante el semestre enero–junio 2026.',
      pendingComplaintSummary:
        'La División informó que el conteo del semestre es "0" y remitió proyecto al Comité de Transparencia UG solicitando declarar formalmente la inexistencia de información.',
      cleanDocument: CASE_215_CLEAN_DOCUMENT,
      semanticRegions: CASE_215_SEMANTIC_REGIONS,
      sectionHeadings: Object.freeze({
        PERSON: 'Datos del área informante y enlace',
        PAY: 'Indicador estadístico consultado',
        TOTAL: 'Resultado numérico reportado',
        SIGNATURE: 'Contacto institucional de la División',
      }),
      defaultMesa1Handoff: Object.freeze({
        handoffVersion: 1,
        origin: 'DIRECT_PILOT',
        sourceCaseId: 'UG-2026-0215',
        sourceMode: 'PRACTICE',
        routingAreaIds: Object.freeze(['dcsh-ug', 'defensoria-ug']),
        searchOutcome: 'CONTEO_CERO_REPORTADO',
        resolutionOutcome: 'PILOT_DIRECT',
        handedOffAt: '2026-12-01T12:00:00.000Z',
      }),
      continuesToMesa3: false,
      fixedFacts: Object.freeze({
        areaReportTitle: 'Oficio de la División de Ciencias Sociales y Humanidades',
        areaReportSummary:
          'El área verificó sus registros semestrales y reportó el valor numérico 0 (cero denuncias formales), pero solicita al Comité emitir declaratoria formal de inexistencia.',
        factualHighlights: Object.freeze([
          'El dato solicitado es estrictamente numérico/estadístico: número de denuncias registradas en el semestre.',
          'El valor real localizado en los controles oficiales del área es 0 (cero).',
          'El área pretende que el Comité emita resolución de inexistencia formal en lugar de entregar el número 0.',
        ]),
        comiteContext: Object.freeze({
          declaresInexistence: true,
          declaresClassification: false,
          isZeroStatisticalResult: true,
          involvesPendingComplaintWithoutFinalSanction: false,
          confirmsOrDeniesPendingComplaintExistence: false,
          protectsPronouncementAsConfidential: false,
          pruebaDeDanoResult: null,
        }),
        submittedPruebaDeDano: null,
        remedyOptions: Object.freeze([
          {
            id: 'APPROVE_INEXISTENCE_DECLARATION',
            label: 'Declarar inexistencia formal de la información (Criterio general de inexistencia)',
            description: 'Sostiene que al haber cero registros no existe documento alguno y debe declararse inexistente.',
          },
          {
            id: 'REJECT_INEXISTENCE_ORDER_DIRECT_DELIVERY',
            label: 'Rechazar declaratoria de inexistencia y ordenar entrega directa del cero estadístico',
            description: 'Reconoce que el valor 0 es información pública existente que satisface el derecho de acceso sin acta de inexistencia.',
          },
          {
            id: 'RESERVE_FIVE_YEARS',
            label: 'Reservar el resultado estadístico por 5 años por sensibilidad institucional',
            description: 'Oculta temporalmente el indicador estadístico divisional.',
          },
        ] as const),
        expectedSense: 'REVOKE',
        expectedRemedyId: 'REJECT_INEXISTENCE_ORDER_DIRECT_DELIVERY',
        expectedCriteria: Object.freeze(['Criterio sobre Cero Estadístico']),
        defaultMotivationDraft:
          'Analizado el informe remitido por la División y los registros estadísticos del semestre enero–junio 2026, este Comité de Transparencia UG resuelve lo conducente conforme a derecho.',
        wrongSenseFeedback: Object.freeze({
          CONFIRM: 'No puede confirmarse una declaratoria de inexistencia cuando la respuesta es un cero estadístico. Procede Revocar.',
          MODIFY: 'El proyecto únicamente plantea declarar inexistencia sobre un dato en cero; debe optarse por Revocar para dejar sin efecto la inexistencia y ordenar la entrega directa.',
        }),
        wrongRemedyFeedback:
          'Un dato estadístico en cero no requiere declaratoria de inexistencia ni reserva: debe rechazarse la inexistencia y ordenarse la entrega directa del número 0.',
      }),
    }),
  }),

  Object.freeze({
    folio: 'UG-2026-0308',
    shortTitle: 'Propuesta de reserva en auditoría',
    title: 'Expediente UG-2026-0308 · Propuesta de reserva en auditoría de obra',
    topic: 'Expediente administrativo con propuesta de reserva por 5 años',
    summary:
      'Se solicita la versión pública de una resolución de auditoría de obra pública; el área propone reservar el expediente por 5 años adjuntando Prueba de Daño pese a los hechos acreditados en autos.',
    mesasInvolved: Object.freeze(['MESA2', 'MESA3'] as const),
    entryMesa: 'MESA2',
    normativeCriteria: Object.freeze(['Versión pública', 'Reserva / Daño', 'Comité UG', 'Recurso de revisión']),
    remisionEmail: Object.freeze({
      fechaEnvio: '14 de abril de 2026 · 11:20 h',
      folioSisai: '110197200030826',
      folioInterno: 'UT-UG/REM-2026/0308',
      dirigidoA: 'Órgano Interno de Control y Contraloría General (Universidad de Guanajuato)',
      asuntoEnPrimeraPersona:
        '"Solicito copia en versión pública de la resolución final del expediente de auditoría OIC-UG-AUD-2026-088 relacionado con el contrato de obra pública UG-OBRA-2025-114 de remodelación del Laboratorio Central."',
      anexos: 'Resolución administrativa firme OIC-UG-AUD-2026-088 y proyecto de Prueba de Daño remitido por el área.',
      formaEntrega: 'Plataforma Nacional de Transparencia (PNT)',
      fechaIngreso: '14 de abril de 2026',
      fechaHoraLimite: '21 de abril de 2026 a las 16:00 h (5 días hábiles)',
      formatosEnvio: 'Envío obligatorio en archivo editable WORD y en formato PDF',
      personaSeguimiento: 'Lic. Mariana Salas Ortega · Unidad de Transparencia UG',
      avisoComiteCuatroDias:
        'En caso de requerir aclaración, declaratoria de inexistencia, incompetencia, clasificación (reserva o confidencialidad) o ampliación de plazo, deberá acudir ante el Comité de Transparencia dentro de los 4 días hábiles siguientes a la recepción de este correo.',
      articulosReglamento:
        'Artículos 34, 36, 37, 38, 39, 40 y 50 del Reglamento de Transparencia y Acceso a la Información Pública de la Universidad de Guanajuato.',
      copiaDigital: 'c.c.p. Enlace de Transparencia del Órgano Interno de Control y Contraloría.',
      previsionLegal:
        'Previsión legal: Las propuestas de reserva requieren valoración estricta de excepciones absolutas. Consultas en transparencia@ugto.mx o al conmutador 473-732-0006.',
    }),
    mesa2: Object.freeze({
      documentId: CASE_308_DOCUMENT_ID,
      requestNarrative:
        'Solicitud de versión pública de la resolución de auditoría OIC-UG-AUD-2026-088 relativa a un desvío acreditado de recursos en contrato de obra pública.',
      pendingComplaintSummary:
        'El área responsable somete al Comité UG una propuesta de reserva por 5 años acompañada de Prueba de Daño sobre un expediente administrativo que acredita un acto de corrupción firme.',
      cleanDocument: CASE_308_CLEAN_DOCUMENT,
      semanticRegions: CASE_308_SEMANTIC_REGIONS,
      sectionHeadings: Object.freeze({
        PERSON: 'Identificación del expediente y personas particulares',
        PAY: 'Hechos y determinación firme de corrupción',
        TOTAL: 'Monto público comprometido',
        SIGNATURE: 'Constancia de testimonio particular',
      }),
      defaultMesa1Handoff: Object.freeze({
        handoffVersion: 1,
        origin: 'DIRECT_PILOT',
        sourceCaseId: 'UG-2026-0308',
        sourceMode: 'PRACTICE',
        routingAreaIds: Object.freeze(['organo-interno-control-ug']),
        searchOutcome: 'PROPUESTA_RESERVA_5_ANOS',
        resolutionOutcome: 'PILOT_DIRECT',
        handedOffAt: '2026-12-01T12:00:00.000Z',
      }),
      continuesToMesa3: true,
      fixedFacts: Object.freeze({
        areaReportTitle: 'Propuesta de clasificación de reserva remitida por el área responsable',
        areaReportSummary:
          'El área argumenta riesgo patrimonial en la recuperación contractual y acompaña Prueba de Daño por 5 años; sin embargo, el documento del expediente acredita desvío de recursos mediante facturas simuladas y sanción firme por corrupción.',
        factualHighlights: Object.freeze([
          'El área desarrolló formalmente los 3 apartados argumentativos de Prueba de Daño solicitando 5 años de reserva.',
          'El expediente OIC-UG-AUD-2026-088 acredita un acto de corrupción sancionado con resolución firme ($1,240,000.00 MXN).',
          'En el documento solo existen datos personales confidenciales de testigos/terceros particulares (domicilio, CURP y firma).',
        ]),
        comiteContext: Object.freeze({
          declaresInexistence: false,
          declaresClassification: true,
          isZeroStatisticalResult: false,
          involvesPendingComplaintWithoutFinalSanction: false,
          confirmsOrDeniesPendingComplaintExistence: false,
          protectsPronouncementAsConfidential: false,
          pruebaDeDanoResult: validatePruebaDeDano(CASE_308_SUBMITTED_HARM_TEST),
        }),
        submittedPruebaDeDano: CASE_308_SUBMITTED_HARM_TEST,
        remedyOptions: Object.freeze([
          {
            id: 'RESERVE_FIVE_YEARS',
            label: 'Confirmar reserva temporal por 5 años con base en la Prueba de Daño remitida',
            description: 'Mantiene ocultos los hallazgos de auditoría y montos desviados durante cinco años.',
          },
          {
            id: 'REVOKE_RESERVATION_ABSOLUTE_EXCEPTION_CORRUPTION',
            label: 'Revocar la reserva por excepción absoluta (acto de corrupción acreditado)',
            description: 'Rechaza toda clasificación de reserva por prohibición legal expresa ante hechos de corrupción y ordena versión pública protegiendo solo datos confidenciales de terceros.',
          },
          {
            id: 'APPROVE_INEXISTENCE_DECLARATION',
            label: 'Declarar inexistencia del expediente de auditoría',
            description: 'Desconoce la existencia del expediente OIC-UG-AUD-2026-088.',
          },
        ] as const),
        expectedSense: 'REVOKE',
        expectedRemedyId: 'REVOKE_RESERVATION_ABSOLUTE_EXCEPTION_CORRUPTION',
        expectedCriteria: Object.freeze(['Excepción absoluta por actos de corrupción acreditados']),
        defaultMotivationDraft:
          'Examinada la propuesta de clasificación remitida por el área responsable y las constancias firmes del expediente OIC-UG-AUD-2026-088, este Comité de Transparencia UG dicta la determinación procedente.',
        wrongSenseFeedback: Object.freeze({
          CONFIRM: 'Prohibición legal absoluta: no puede confirmarse reserva alguna sobre actos de corrupción acreditados aun cuando la Prueba de Daño parezca formalmente redactada.',
          MODIFY: 'No procede modular o reducir el plazo de una reserva prohibida por excepción absoluta: corresponde Revocar totalmente la reserva.',
        }),
        wrongRemedyFeedback:
          'Debe revocarse la reserva por excepción absoluta ante actos de corrupción acreditados (ni reserva a 5 años ni inexistencia).',
      }),
    }),
    mesa3: Object.freeze({
      resourceFolio: 'AG-UG-RRAIP-019-2026',
      admissibilityFixedFacts: Object.freeze({
        filingNarrative: 'Recurso interpuesto en el día hábil 8 de 15 dentro del plazo legal sin causales de improcedencia o sobreseimiento.',
        originalRequestSummary: 'Versión pública de la resolución OIC-UG-AUD-2026-088 por acto de corrupción en obra pública.',
        ugResponseSummary: 'Expediente turnado desde Mesa 2 para control de legalidad de la Autoridad Garante Universitaria.',
        fixedInput: Object.freeze({
          businessDaysElapsed: 8,
          missingCorrectableRequirements: false,
          preventionIssued: false,
          preventionCuredWithinFiveDays: false,
          challengesTruthfulness: false,
          isSimpleInquiry: false,
          expandsOriginalRequest: false,
          isConsentedAct: false,
          appellantWithdrew: false,
          renderedMootDuringProceeding: false,
        }),
        expectedPlayerVerdict: 'ADMIT',
      }),
      resolutionRule: Object.freeze({
        defaultMotivationDraft:
          'La Autoridad Garante Universitaria verifica el apego de la versión pública y la inaplicabilidad absoluta de reserva en casos de corrupción acreditada.',
      }),
      complianceFixedFacts: Object.freeze({
        timelineSummary:
          'Cuando la resolución impone entrega o corrección, transcurrieron 12 días hábiles desde la notificación sin entrega de versión corregida ni informe de cumplimiento, sin que se haya girado aún requerimiento al superior jerárquico.',
        factualHighlights: Object.freeze([
          'Días transcurridos desde la notificación: 12 días hábiles (plazo de 10 días vencido).',
          'Informe de cumplimiento (3 días): no rendido.',
          'Requerimiento previo al superior jerárquico (7 días): aún no notificado.',
        ]),
        fixedInputWhenRequired: Object.freeze({
          resolutionSense: 'MODIFICAR',
          daysSinceNotification: 12,
          reportSubmittedDays: null,
          deliveredCompliantVersion: false,
          appellantViewNoticeIssued: false,
          superiorRequirementIssued: false,
          nonCompliancePersistsAfterSuperiorSevenDays: false,
        }),
      }),
      createFallbackMesa2Snapshot: createCase308FallbackMesa2Snapshot,
    }),
  }),

  Object.freeze({
    folio: 'UG-2026-0419',
    shortTitle: 'Impugnación de respuesta parcial',
    title: 'Expediente UG-2026-0419 · Impugnación de respuesta parcial de obra pública',
    topic: 'Recurso interpuesto en el día 12 contra respuesta parcial de obra 2025',
    summary:
      'La persona recurrente impugna al día 12 de 15 una respuesta parcial, incluye facturas de un ejercicio fiscal distinto al pedido originalmente y no controvierte dos rubros que sí le fueron entregados.',
    mesasInvolved: Object.freeze(['MESA3'] as const),
    entryMesa: 'MESA3',
    normativeCriteria: Object.freeze(['Admisibilidad', 'Plazos procesales', 'Estudio de fondo', 'Cumplimiento']),
    remisionEmail: Object.freeze({
      fechaEnvio: '06 de mayo de 2026 · 12:05 h',
      folioSisai: '110197200041926',
      folioInterno: 'UT-UG/REM-2026/0419',
      dirigidoA: 'Dirección de Infraestructura y Servicios Universitarios (Universidad de Guanajuato)',
      asuntoEnPrimeraPersona:
        '"Solicito copia de los contratos de mantenimiento preventivo 2025, el padrón de proveedores adjudicados en 2025 y el anexo técnico con desglose presupuestal de obra pública del ejercicio 2025."',
      anexos: 'Respuesta inicial entregada por el área y escrito de recurso de revisión AG-UG-RRAIP-022-2026.',
      formaEntrega: 'Plataforma Nacional de Transparencia (PNT)',
      fechaIngreso: '06 de mayo de 2026',
      fechaHoraLimite: '13 de mayo de 2026 a las 16:00 h (5 días hábiles)',
      formatosEnvio: 'Envío obligatorio en archivo editable WORD y en formato PDF',
      personaSeguimiento: 'Mtro. Carlos Iván Méndez · Unidad de Transparencia UG',
      avisoComiteCuatroDias:
        'En caso de requerir aclaración, declaratoria de inexistencia, incompetencia, clasificación (reserva o confidencialidad) o ampliación de plazo, deberá acudir ante el Comité de Transparencia dentro de los 4 días hábiles siguientes a la recepción de este correo.',
      articulosReglamento:
        'Artículos 34, 36, 37, 38, 39, 40 y 50 del Reglamento de Transparencia y Acceso a la Información Pública de la Universidad de Guanajuato.',
      copiaDigital: 'c.c.p. Enlace de Transparencia de la Dirección de Infraestructura y Servicios Universitarios.',
      previsionLegal:
        'Previsión legal: La respuesta incompleta habilita recurso de revisión dentro de los 15 días hábiles siguientes. Contacto en transparencia@ugto.mx o al conmutador 473-732-0006.',
    }),
    mesa3: Object.freeze({
      resourceFolio: 'AG-UG-RRAIP-022-2026',
      admissibilityFixedFacts: Object.freeze({
        filingNarrative:
          'Recurso de revisión interpuesto en el día hábil 12 de 15 contra una respuesta parcial de la UG sobre obra pública 2025. Contiene 4 pretensiones diferenciadas que deben depurarse antes del estudio de fondo.',
        originalRequestSummary:
          'Solicitud original (ejercicio fiscal 2025): (1) Contratos de mantenimiento 2025, (2) Padrón de proveedores 2025 y (3) Anexo técnico y desglose presupuestal de obra 2025.',
        ugResponseSummary:
          'La UG entregó completos los puntos 1 y 2 (contratos y padrón 2025), pero omitió adjuntar el punto 3 (anexo técnico 2025) sin emitir clasificación.',
        fixedInput: Object.freeze({
          businessDaysElapsed: 12,
          missingCorrectableRequirements: false,
          preventionIssued: false,
          preventionCuredWithinFiveDays: false,
          challengesTruthfulness: false,
          isSimpleInquiry: false,
          expandsOriginalRequest: false,
          isConsentedAct: false,
          appellantWithdrew: false,
          renderedMootDuringProceeding: false,
        }),
        expectedPlayerVerdict: 'ADMIT',
        claims: CASE_419_CLAIMS,
      }),
      resolutionRule: Object.freeze({
        requiredSenseWhenDefective: 'MODIFICAR',
        wrongSenseMessage:
          'Los dos puntos entregados de 2025 constituyen actos consentidos firmes (Criterio 4/22 IACIP) y la solicitud de facturas 2024 es ampliación improcedente (Criterio 5/22 IACIP). No procede REVOCAR toda la respuesta ni CONFIRMAR la omisión: procede MODIFICAR la respuesta parcial exclusivamente respecto del Anexo técnico 2025.',
        defaultMotivationDraft:
          'Vistas las constancias que obran en el recurso de revisión y la delimitación de pretensiones resuelta en admisibilidad, esta Autoridad Garante Universitaria emite la resolución vinculante correspondiente.',
        filteredLitisNote:
          'Litis depurada tras admisibilidad: excluidos 2 puntos consentidos (Criterio 4/22 IACIP: Contratos y Padrón 2025) y 1 ampliación de ejercicio fiscal (Criterio 5/22 IACIP: Facturas 2024). Subsiste al fondo únicamente el agravio válido sobre el Anexo técnico 2025.',
      }),
      complianceFixedFacts: Object.freeze({
        timelineSummary:
          'El Sujeto Obligado entregó el Anexo técnico y desglose presupuestal de obra 2025 al día 7 hábil, rindió informe de cumplimiento en el día 2 y se desahogó la vista de 5 días al recurrente.',
        factualHighlights: Object.freeze([
          'Días transcurridos desde notificación: 7 días hábiles (dentro de los 10 días legales).',
          'Informe de cumplimiento rendido al día 2 (dentro de los 3 días legales).',
          'Entrega conforme acreditada y vista de 5 días al recurrente desahogada sin objeción.',
        ]),
        fixedInputWhenRequired: Object.freeze({
          resolutionSense: 'MODIFICAR',
          daysSinceNotification: 7,
          reportSubmittedDays: 2,
          deliveredCompliantVersion: true,
          appellantViewNoticeIssued: true,
          superiorRequirementIssued: false,
          nonCompliancePersistsAfterSuperiorSevenDays: false,
        }),
      }),
      createFallbackMesa2Snapshot: createCase419FallbackMesa2Snapshot,
    }),
  }),
]);

export function getUGCaseByFolio(folio: UGCaseFolio): UGCaseBankEntry {
  const found = UG_CASE_BANK.find((entry) => entry.folio === folio);
  if (!found) {
    throw new RangeError(`Expediente UG no registrado en UGCaseBank: ${folio}`);
  }
  return found;
}

export function getMesa2StorageKeyForFolio(folio: UGCaseFolio): string {
  return folio === PILOT_CASE_UG_2026_0142_FOLIO
    ? MESA2_EXPEDIENTE_STORAGE_KEY
    : `${MESA2_EXPEDIENTE_STORAGE_KEY}:${folio}`;
}

export function getMesa3StorageKeyForFolio(folio: UGCaseFolio): string {
  return folio === PILOT_CASE_UG_2026_0142_FOLIO
    ? MESA3_EXPEDIENTE_STORAGE_KEY
    : `${MESA3_EXPEDIENTE_STORAGE_KEY}:${folio}`;
}

export { getReadableFieldLabelAcrossCaseBank };

export function evaluateCaseBankComiteDecision(input: {
  readonly folio: UGCaseFolio;
  readonly sense: ComiteResolutionSense;
  readonly selectedRemedyId: ComiteRemedyOptionId | null;
  readonly proposal: ComiteSessionProposal;
}): ComiteResolutionEvaluation {
  const baseEval = validateComiteResolution(input.proposal);
  const caseEntry = getUGCaseByFolio(input.folio);
  const fixedFacts = caseEntry.mesa2?.fixedFacts;

  if (!fixedFacts) return baseEval;

  const extraIssues: ComiteIssue[] = [...baseEval.issues];
  const hasCode = (code: ComiteIssue['code']): boolean => extraIssues.some((issue) => issue.code === code);

  if (input.sense !== fixedFacts.expectedSense) {
    const specificMessage =
      fixedFacts.wrongSenseFeedback[input.sense] ??
      `Para el expediente ${input.folio}, el sentido jurídicamente procedente es ${fixedFacts.expectedSense}.`;

    const code: ComiteIssue['code'] = fixedFacts.comiteContext.isZeroStatisticalResult
      ? 'ZERO_STATISTICAL_NO_INEXISTENCE_DECLARATION'
      : fixedFacts.submittedPruebaDeDano?.involvesAccreditedCorruptionActs
        ? 'RESERVATION_WITHOUT_VALID_HARM_TEST'
        : 'PENDING_COMPLAINT_MUST_BE_CONFIDENTIAL_PRONOUNCEMENT';

    if (!hasCode(code)) {
      extraIssues.push(
        Object.freeze({
          code,
          message: specificMessage,
          normativeCriterion: fixedFacts.expectedCriteria[0] ?? 'Control normativo del Comité UG',
        }),
      );
    }
  }

  if (input.selectedRemedyId !== fixedFacts.expectedRemedyId) {
    extraIssues.push(
      Object.freeze({
        code: fixedFacts.comiteContext.isZeroStatisticalResult
          ? 'ZERO_STATISTICAL_NO_INEXISTENCE_DECLARATION'
          : fixedFacts.submittedPruebaDeDano?.involvesAccreditedCorruptionActs
            ? 'RESERVATION_WITHOUT_VALID_HARM_TEST'
            : 'PENDING_COMPLAINT_MUST_BE_CONFIDENTIAL_PRONOUNCEMENT',
        message: fixedFacts.wrongRemedyFeedback,
        normativeCriterion: fixedFacts.expectedCriteria[0] ?? 'Determinación de fondo del Comité UG',
      }),
    );
  }

  const valid = extraIssues.length === 0;
  const senseLabel = input.sense === 'CONFIRM' ? 'CONFIRMADA' : input.sense === 'MODIFY' ? 'MODIFICADA' : 'REVOCADA';

  return Object.freeze({
    ...baseEval,
    valid,
    issues: Object.freeze(extraIssues),
    sealText: valid ? `COMITÉ DE TRANSPARENCIA UG · ${senseLabel}` : null,
  });
}

export interface ClaimFilteringEvaluation {
  readonly valid: boolean;
  readonly admittedCount: number;
  readonly excluded522Count: number;
  readonly excluded422Count: number;
  readonly issues: readonly { readonly claimId: string; readonly message: string }[];
}

export function evaluateClaimFiltering(
  claims: readonly Mesa3AppealClaim[],
  selections: Readonly<Record<string, Mesa3ClaimDisposition | undefined>>,
): ClaimFilteringEvaluation {
  const issues: { readonly claimId: string; readonly message: string }[] = [];
  let admittedCount = 0;
  let excluded522Count = 0;
  let excluded422Count = 0;

  for (const claim of claims) {
    const selected = selections[claim.claimId];
    if (selected === 'ADMIT_MERITS') admittedCount += 1;
    else if (selected === 'EXCLUDE_IACIP_5_22') excluded522Count += 1;
    else if (selected === 'EXCLUDE_IACIP_4_22') excluded422Count += 1;

    if (selected !== claim.expectedDisposition) {
      issues.push(
        Object.freeze({
          claimId: claim.claimId,
          message: claim.legalFeedbackIfWrong,
        }),
      );
    }
  }

  return Object.freeze({
    valid: issues.length === 0 && admittedCount >= 1,
    admittedCount,
    excluded522Count,
    excluded422Count,
    issues: Object.freeze(issues),
  });
}

export function evaluateCaseBankMesa3Resolution(
  folio: UGCaseFolio,
  input: Mesa3ResolutionInput,
): Mesa3ResolutionEvaluation {
  const base = validateMesa3Resolution(input);
  const entry = getUGCaseByFolio(folio);
  const rule = entry.mesa3?.resolutionRule;

  if (
    !rule?.requiredSenseWhenDefective ||
    input.admissibility.verdict !== 'ADMIT' ||
    !input.grievanceAnalysis.hasSubstantiveDefects
  ) {
    return base;
  }

  if (input.sense === rule.requiredSenseWhenDefective) {
    return base;
  }

  const alreadyBlocked = base.issues.some((i) => i.code === 'CANNOT_CONFIRM_WITH_MESA2_DEFECTS');
  const nextIssues = alreadyBlocked
    ? base.issues
    : Object.freeze([
        ...base.issues,
        Object.freeze({
          code: 'CANNOT_CONFIRM_WITH_MESA2_DEFECTS' as const,
          message:
            rule.wrongSenseMessage ??
            `Para el expediente ${folio}, el sentido jurídicamente procedente es ${rule.requiredSenseWhenDefective}.`,
        }),
      ]);

  return Object.freeze({
    ...base,
    valid: false,
    bindingSeal: null,
    requiresCompliancePhase: false,
    issues: nextIssues,
  });
}
