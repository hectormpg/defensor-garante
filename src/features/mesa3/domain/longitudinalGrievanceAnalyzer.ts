import { getReadableFieldLabelAcrossCaseBank } from '../../casebank/domain/caseBankFieldLabels';
import {
  PILOT_CASE_UG_2026_0142_FOLIO,
  PILOT_PAYROLL_DOCUMENT_ID,
  PILOT_UG_2026_0142_SEMANTIC_REGIONS,
} from '../../mesa2/content/pilotCaseUG20260142';
import { validateComiteResolution, type ComiteSessionProposal } from '../../mesa2/domain/comiteResolutionContract';
import {
  buildMesa2ToMesa3Handoff,
  createDirectPilotHandoff,
  type Mesa2ToMesa3Handoff,
} from '../../mesa2/domain/longitudinalCase';
import { evaluateRedactions, type PlayerRedactionMark } from '../../mesa2/domain/redactionEngine';

const OFFICIAL_RRAIP_FOLIOS: Readonly<Record<string, string>> = Object.freeze({
  'UG-2026-0142': 'AG-UG-RRAIP-014-2026',
  'UG-2026-0308': 'AG-UG-RRAIP-019-2026',
  'UG-2026-0419': 'AG-UG-RRAIP-022-2026',
});

export function resolveOfficialRraipFolio(expedienteFolio: string): string {
  return OFFICIAL_RRAIP_FOLIOS[expedienteFolio] ?? 'AG-UG-RRAIP-022-2026';
}

export type GrievanceOrigin = 'MESA2_STORED' | 'DIRECT_FALLBACK_SNAPSHOT';

export type SubstantiveDefectCode =
  | 'OVER_REDACTION_PUBLIC_OBLIGATION'
  | 'UNDER_REDACTION_PERSONAL_DATA_LEAK'
  | 'CLASSIFICATION_OR_TEMPORALITY_ERROR'
  | 'INVALID_COMITE_RESOLUTION';

export interface LongitudinalGrievanceAnalysis {
  readonly resourceFolio: string;
  readonly origin: GrievanceOrigin;
  readonly appellantGrievance: string;
  readonly justifiedReportSummary: string;
  readonly defects: readonly {
    readonly code: SubstantiveDefectCode;
    readonly summary: string;
    readonly affectedFields: readonly string[];
  }[];
  readonly suggestedBackgroundSense: 'CONFIRMAR' | 'MODIFICAR' | 'REVOCAR';
  readonly overRedactionsCount: number;
  readonly underRedactionsCount: number;
  readonly markerOrTemporalityErrorsCount: number;
  readonly hasSubstantiveDefects: boolean;
}

/**
 * Snapshot piloto longitudinal de respaldo cuando el usuario ingresa directamente a Mesa 3 desde la portada
 * sin haber completado antes Mesa 2 en esta sesión.
 */
export function createFallbackUG20260142Mesa2Snapshot(now = '2026-12-01T12:00:00.000Z'): Mesa2ToMesa3Handoff {
  const fallbackMarks: readonly PlayerRedactionMark[] = [
    { fieldId: 'nom_nombre', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' }, // sobretestado
    { fieldId: 'nom_rfc', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    // nom_curp omitido -> subtestado con fuga de dato personal
    { fieldId: 'nom_empleado', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    { fieldId: 'nom_cuenta', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    { fieldId: 'nom_prestamo', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
    { fieldId: 'nom_firma', markerType: 'BLACK_CONFIDENTIAL', tag: '[CONFIDENCIAL]' },
  ];

  const redactionResult = evaluateRedactions(
    PILOT_PAYROLL_DOCUMENT_ID,
    PILOT_UG_2026_0142_SEMANTIC_REGIONS,
    fallbackMarks,
  );

  const comiteProposal: ComiteSessionProposal = {
    sessionFolio: `CT-${PILOT_CASE_UG_2026_0142_FOLIO}`,
    sense: 'MODIFY',
    motivation:
      'El Comité de Transparencia UG determina proteger como confidencial el pronunciamiento sobre existencia de denuncias administrativas en trámite sin sanción firme conforme al Criterio SO/005/2024 y turnar la versión pública.',
    selectedCriteria: ['Criterio SO/005/2024'],
    votes: [
      { memberId: 'PRESIDENCIA', vote: 'APPROVE' },
      { memberId: 'VOCAL_ABOGADO_GENERAL', vote: 'APPROVE' },
      { memberId: 'VOCAL_DEFENSORIA_DDHH', vote: 'APPROVE' },
      { memberId: 'SECRETARIA_TECNICA', vote: 'VOICE_ONLY' },
    ],
    context: {
      declaresInexistence: false,
      declaresClassification: true,
      isZeroStatisticalResult: false,
      involvesPendingComplaintWithoutFinalSanction: true,
      confirmsOrDeniesPendingComplaintExistence: false,
      protectsPronouncementAsConfidential: true,
      pruebaDeDanoResult: null,
    },
  };

  const comiteResult = validateComiteResolution(comiteProposal);

  return buildMesa2ToMesa3Handoff({
    expedienteFolio: PILOT_CASE_UG_2026_0142_FOLIO,
    mesa1Handoff: createDirectPilotHandoff(now),
    documentId: PILOT_PAYROLL_DOCUMENT_ID,
    lockedMarks: fallbackMarks,
    redactionResult,
    pruebaDeDanoInput: null,
    pruebaDeDanoResult: null,
    comiteProposal,
    comiteResult,
    sealedAt: now,
  });
}

export function analyzeLongitudinalGrievance(
  handoff: Mesa2ToMesa3Handoff,
  origin: GrievanceOrigin,
): LongitudinalGrievanceAnalysis {
  const { persistedErrorsForMesa3, comiteResult, expedienteFolio } = handoff;
  const defects: {
    readonly code: SubstantiveDefectCode;
    readonly summary: string;
    readonly affectedFields: readonly string[];
  }[] = [];

  if (persistedErrorsForMesa3.overRedactions > 0) {
    defects.push(
      Object.freeze({
        code: 'OVER_REDACTION_PUBLIC_OBLIGATION',
        summary: `Sobretestado en ${persistedErrorsForMesa3.overRedactions} campo(s) que constituyen obligaciones comunes de transparencia pública.`,
        affectedFields: Object.freeze([...persistedErrorsForMesa3.overRedactedFieldIds]),
      }),
    );
  }

  if (persistedErrorsForMesa3.underRedactions > 0) {
    defects.push(
      Object.freeze({
        code: 'UNDER_REDACTION_PERSONAL_DATA_LEAK',
        summary: `Subtestado con fuga de datos personales confidenciales en ${persistedErrorsForMesa3.underRedactions} campo(s) sin protección.`,
        affectedFields: Object.freeze([...persistedErrorsForMesa3.leakedFieldIds]),
      }),
    );
  }

  const markerOrTemporalityErrorsCount =
    persistedErrorsForMesa3.markerMismatches + persistedErrorsForMesa3.invalidTemporalityCount;
  if (markerOrTemporalityErrorsCount > 0) {
    defects.push(
      Object.freeze({
        code: 'CLASSIFICATION_OR_TEMPORALITY_ERROR',
        summary: `Se detectaron ${markerOrTemporalityErrorsCount} imprecisión(es) de plumón o temporalidad ilegal en la versión pública.`,
        affectedFields: Object.freeze([]),
      }),
    );
  }

  if (!comiteResult.valid) {
    defects.push(
      Object.freeze({
        code: 'INVALID_COMITE_RESOLUTION',
        summary: 'El acuerdo del Comité de Transparencia presenta vicios normativos o de integración incompatibles.',
        affectedFields: Object.freeze([]),
      }),
    );
  }

  const toReadableFields = (fieldIds: readonly string[]): string =>
    fieldIds.map((id) => getReadableFieldLabelAcrossCaseBank(id)).join(', ');

  const parts: string[] = [];
  if (persistedErrorsForMesa3.overRedactions > 0) {
    parts.push(
      `Se impugna el ocultamiento indebido (sobretestado) de obligaciones de transparencia (${toReadableFields(persistedErrorsForMesa3.overRedactedFieldIds) || persistedErrorsForMesa3.overRedactions}).`,
    );
  }
  if (persistedErrorsForMesa3.underRedactions > 0) {
    parts.push(
      `La Autoridad Garante advierte en suplencia de la queja fuga de datos personales (subtestado) en (${toReadableFields(persistedErrorsForMesa3.leakedFieldIds) || persistedErrorsForMesa3.underRedactions}).`,
    );
  }
  if (markerOrTemporalityErrorsCount > 0) {
    parts.push(`Se cuestiona fundamentación de plumón/temporalidad (${markerOrTemporalityErrorsCount} inconsistencia(s)).`);
  }
  if (!comiteResult.valid) {
    parts.push('El acuerdo del Comité de Transparencia impugnado carece de validez normativa.');
  }
  if (parts.length === 0) {
    parts.push(
      'La persona recurrente manifiesta inconformidad con la reserva/confidencialidad del pronunciamiento sobre denuncia en trámite y la versión pública entregada; sin embargo, la revisión técnica confirma apego normativo integral.',
    );
  }

  const totalErrorCategories = defects.length;
  const suggestedBackgroundSense: 'CONFIRMAR' | 'MODIFICAR' | 'REVOCAR' =
    totalErrorCategories === 0
      ? 'CONFIRMAR'
      : !comiteResult.valid || totalErrorCategories >= 3
        ? 'REVOCAR'
        : 'MODIFICAR';

  const justifiedReportSummary = `Informe justificado del Sujeto Obligado (${expedienteFolio}): defiende el acuerdo ${comiteResult.sealText ?? 'emitido por el Comité UG'} y la versión pública registrada con ${handoff.redactionResult.accuracyPercent}% de precisión técnica (${persistedErrorsForMesa3.underRedactions} subtestados, ${persistedErrorsForMesa3.overRedactions} sobretestados).`;

  return Object.freeze({
    resourceFolio: resolveOfficialRraipFolio(expedienteFolio),
    origin,
    appellantGrievance: parts.join(' '),
    justifiedReportSummary,
    defects: Object.freeze(defects),
    suggestedBackgroundSense,
    overRedactionsCount: persistedErrorsForMesa3.overRedactions,
    underRedactionsCount: persistedErrorsForMesa3.underRedactions,
    markerOrTemporalityErrorsCount,
    hasSubstantiveDefects: defects.length > 0,
  });
}
