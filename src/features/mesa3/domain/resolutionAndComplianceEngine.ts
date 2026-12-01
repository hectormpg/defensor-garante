import type { AdmissibilityEvaluationResult } from './admissibilityEngine';
import type { LongitudinalGrievanceAnalysis } from './longitudinalGrievanceAnalyzer';
import type { PublicInterestTestResult } from './publicInterestTestValidator';

export const COMPLIANCE_EXECUTION_DAYS = 10;
export const COMPLIANCE_REPORT_DAYS = 3;
export const APPELLANT_VIEW_DAYS = 5;
export const SUPERIOR_REQUIREMENT_DAYS = 7;

export const MESA3_RESOLUTION_SENSES = [
  'DESECHAR',
  'SOBRESEER',
  'CONFIRMAR',
  'MODIFICAR',
  'REVOCAR',
] as const;

export type Mesa3ResolutionSense = (typeof MESA3_RESOLUTION_SENSES)[number];

export interface Mesa3ResolutionInput {
  readonly resourceFolio: string;
  readonly sense: Mesa3ResolutionSense;
  readonly motivation: string;
  readonly admissibility: AdmissibilityEvaluationResult;
  readonly grievanceAnalysis: LongitudinalGrievanceAnalysis;
  readonly publicInterestTest: PublicInterestTestResult | null;
}

export type Mesa3ResolutionIssueCode =
  | 'MISSING_MOTIVATION'
  | 'CANNOT_ADMIT_WHEN_INADMISSIBLE'
  | 'CANNOT_DISMISS_WHEN_ADMISSIBLE'
  | 'CANNOT_CONFIRM_WITH_MESA2_DEFECTS'
  | 'INVALID_PUBLIC_INTEREST_TEST';

export interface Mesa3ResolutionEvaluation {
  readonly valid: boolean;
  readonly sense: Mesa3ResolutionSense;
  readonly bindingSeal: string | null;
  readonly requiresCompliancePhase: boolean;
  readonly complianceDeadlines: {
    readonly executionDays: number;
    readonly reportDays: number;
    readonly appellantViewDays: number;
    readonly superiorRequirementDays: number;
  };
  readonly issues: readonly {
    readonly code: Mesa3ResolutionIssueCode;
    readonly message: string;
  }[];
}

export interface ComplianceEvaluationInput {
  readonly resolutionSense: Mesa3ResolutionSense;
  readonly daysSinceNotification: number;
  readonly reportSubmittedDays: number | null;
  readonly deliveredCompliantVersion: boolean;
  readonly appellantViewNoticeIssued: boolean;
  readonly superiorRequirementIssued: boolean;
  readonly nonCompliancePersistsAfterSuperiorSevenDays: boolean;
}

export type ComplianceStatusOutcome =
  | 'NO_COMPLIANCE_REQUIRED'
  | 'AWAITING_EXECUTION_10_DAYS'
  | 'AWAITING_APPELLANT_VIEW_5_DAYS'
  | 'COMPLIED_ARCHIVED'
  | 'SUPERIOR_REQUIREMENT_7_DAYS'
  | 'COERCIVE_MEASURES_AND_OIC_NOTICE';

export interface ComplianceEvaluationResult {
  readonly valid: boolean;
  readonly outcome: ComplianceStatusOutcome;
  readonly sealText: string;
  readonly detail: string;
  readonly triggersCoerciveMeasures: boolean;
  readonly notifiesControlBody: boolean;
}

export function validateMesa3Resolution(input: Mesa3ResolutionInput): Mesa3ResolutionEvaluation {
  const issues: { readonly code: Mesa3ResolutionIssueCode; readonly message: string }[] = [];

  if (input.motivation.trim().length < 20) {
    issues.push(
      Object.freeze({
        code: 'MISSING_MOTIVATION',
        message: 'La resolución vinculante de la Autoridad Garante Universitaria debe estar debidamente motivada.',
      }),
    );
  }

  const { admissibility, grievanceAnalysis, publicInterestTest, sense } = input;

  if (admissibility.verdict === 'DISMISS_IMPROCEDENCIA' && sense !== 'DESECHAR') {
    issues.push(
      Object.freeze({
        code: 'CANNOT_ADMIT_WHEN_INADMISSIBLE',
        message: 'Con causal de improcedencia o extemporaneidad acreditada, el único sentido válido es DESECHAR.',
      }),
    );
  }

  if (admissibility.verdict === 'DISMISS_SOBRESEIMIENTO' && sense !== 'SOBRESEER') {
    issues.push(
      Object.freeze({
        code: 'CANNOT_ADMIT_WHEN_INADMISSIBLE',
        message: 'Al quedar sin materia o mediar desistimiento, el sentido procedente es SOBRESEER.',
      }),
    );
  }

  if (admissibility.verdict === 'PREVENT' && (sense === 'CONFIRMAR' || sense === 'MODIFICAR' || sense === 'REVOCAR')) {
    issues.push(
      Object.freeze({
        code: 'CANNOT_ADMIT_WHEN_INADMISSIBLE',
        message: 'No puede resolverse el fondo mientras exista una prevención de 5 días hábiles sin desahogar.',
      }),
    );
  }

  if (admissibility.verdict === 'ADMIT' && (sense === 'DESECHAR' || sense === 'SOBRESEER')) {
    issues.push(
      Object.freeze({
        code: 'CANNOT_DISMISS_WHEN_ADMISSIBLE',
        message: 'Un recurso admitido en tiempo y sin causal de sobreseimiento debe resolverse en el fondo (CONFIRMAR, MODIFICAR o REVOCAR).',
      }),
    );
  }

  if (admissibility.verdict === 'ADMIT' && sense === 'CONFIRMAR' && grievanceAnalysis.hasSubstantiveDefects) {
    issues.push(
      Object.freeze({
        code: 'CANNOT_CONFIRM_WITH_MESA2_DEFECTS',
        message: `No procede CONFIRMAR: el expediente arrastra fallas reales de Mesa 2 (${grievanceAnalysis.underRedactionsCount} subtestados, ${grievanceAnalysis.overRedactionsCount} sobretestados). Procede MODIFICAR o REVOCAR.`,
      }),
    );
  }

  if (publicInterestTest && !publicInterestTest.valid && (sense === 'CONFIRMAR' || sense === 'MODIFICAR' || sense === 'REVOCAR')) {
    issues.push(
      Object.freeze({
        code: 'INVALID_PUBLIC_INTEREST_TEST',
        message: 'La Prueba de Interés Público invocada requiere acreditar idoneidad, necesidad y proporcionalidad.',
      }),
    );
  }

  const valid = issues.length === 0;
  const requiresCompliancePhase = valid && (sense === 'MODIFICAR' || sense === 'REVOCAR');

  return Object.freeze({
    valid,
    sense,
    bindingSeal: valid ? `AUTORIDAD GARANTE UNIVERSITARIA · ${sense}` : null,
    requiresCompliancePhase,
    complianceDeadlines: Object.freeze({
      executionDays: COMPLIANCE_EXECUTION_DAYS,
      reportDays: COMPLIANCE_REPORT_DAYS,
      appellantViewDays: APPELLANT_VIEW_DAYS,
      superiorRequirementDays: SUPERIOR_REQUIREMENT_DAYS,
    }),
    issues: Object.freeze(issues),
  });
}

export function evaluateComplianceStage(input: ComplianceEvaluationInput): ComplianceEvaluationResult {
  if (input.resolutionSense !== 'MODIFICAR' && input.resolutionSense !== 'REVOCAR') {
    return Object.freeze({
      valid: true,
      outcome: 'NO_COMPLIANCE_REQUIRED',
      sealText: 'EXPEDIENTE CONCLUIDO SIN ACTUACIONES DE CUMPLIMIENTO',
      detail: `El sentido ${input.resolutionSense} no impone medidas de cumplimiento al sujeto obligado.`,
      triggersCoerciveMeasures: false,
      notifiesControlBody: false,
    });
  }

  // Incumplimiento / desacato: si ya corrieron los 10 días de ejecución (+ informe) sin entrega conforme
  const deadlineExceeded =
    input.daysSinceNotification > COMPLIANCE_EXECUTION_DAYS &&
    (!input.deliveredCompliantVersion || input.reportSubmittedDays === null);

  if (deadlineExceeded || !input.deliveredCompliantVersion) {
    if (input.superiorRequirementIssued && input.nonCompliancePersistsAfterSuperiorSevenDays) {
      return Object.freeze({
        valid: true,
        outcome: 'COERCIVE_MEASURES_AND_OIC_NOTICE',
        sealText: 'MEDIDAS DE APREMIO Y VISTA AL ÓRGANO INTERNO DE CONTROL',
        detail: `Persistió el incumplimiento tras el requerimiento al superior jerárquico (${SUPERIOR_REQUIREMENT_DAYS} días hábiles); se imponen medidas de apremio y vista al Órgano Interno de Control UG.`,
        triggersCoerciveMeasures: true,
        notifiesControlBody: true,
      });
    }

    if (input.daysSinceNotification > COMPLIANCE_EXECUTION_DAYS) {
      return Object.freeze({
        valid: true,
        outcome: 'SUPERIOR_REQUIREMENT_7_DAYS',
        sealText: `REQUERIMIENTO AL SUPERIOR JERÁRQUICO · ${SUPERIOR_REQUIREMENT_DAYS} DÍAS HÁBILES`,
        detail: `Vencido el plazo de ${COMPLIANCE_EXECUTION_DAYS} días hábiles (y ${COMPLIANCE_REPORT_DAYS} días para informar) sin cumplimiento íntegro; se requiere al superior jerárquico por ${SUPERIOR_REQUIREMENT_DAYS} días hábiles bajo apercibimiento de medidas de apremio.`,
        triggersCoerciveMeasures: false,
        notifiesControlBody: false,
      });
    }

    return Object.freeze({
      valid: true,
      outcome: 'AWAITING_EXECUTION_10_DAYS',
      sealText: `EN PLAZO DE CUMPLIMIENTO · ${COMPLIANCE_EXECUTION_DAYS} DÍAS HÁBILES`,
      detail: `Transcurren ${input.daysSinceNotification} de ${COMPLIANCE_EXECUTION_DAYS} días hábiles para cumplir e informar en ${COMPLIANCE_REPORT_DAYS} días hábiles.`,
      triggersCoerciveMeasures: false,
      notifiesControlBody: false,
    });
  }

  // Entregó versión conforme y rindió informe
  if (input.reportSubmittedDays === null || input.reportSubmittedDays > COMPLIANCE_REPORT_DAYS) {
    if (!input.appellantViewNoticeIssued) {
      return Object.freeze({
        valid: true,
        outcome: 'AWAITING_APPELLANT_VIEW_5_DAYS',
        sealText: `VISTA AL RECURRENTE PENDIENTE · ${APPELLANT_VIEW_DAYS} DÍAS HÁBILES`,
        detail: `Se recibió cumplimiento fuera del término de ${COMPLIANCE_REPORT_DAYS} días para informe; falta correr vista al recurrente por ${APPELLANT_VIEW_DAYS} días hábiles antes de archivar.`,
        triggersCoerciveMeasures: false,
        notifiesControlBody: false,
      });
    }
  }

  if (!input.appellantViewNoticeIssued) {
    return Object.freeze({
      valid: true,
      outcome: 'AWAITING_APPELLANT_VIEW_5_DAYS',
      sealText: `CORRER VISTA AL RECURRENTE · ${APPELLANT_VIEW_DAYS} DÍAS HÁBILES`,
      detail: `Cumplimiento acreditado en plazo (${COMPLIANCE_EXECUTION_DAYS} días ejecución / ${COMPLIANCE_REPORT_DAYS} días informe). Resta vista de ${APPELLANT_VIEW_DAYS} días hábiles a la persona recurrente.`,
      triggersCoerciveMeasures: false,
      notifiesControlBody: false,
    });
  }

  return Object.freeze({
    valid: true,
    outcome: 'COMPLIED_ARCHIVED',
    sealText: 'CUMPLIMIENTO VERIFICADO · EXPEDIENTE ARCHIVADO',
    detail: `Resolución cumplida dentro de los plazos UG (${COMPLIANCE_EXECUTION_DAYS}d ejecución, ${COMPLIANCE_REPORT_DAYS}d informe, ${APPELLANT_VIEW_DAYS}d vista al recurrente).`,
    triggersCoerciveMeasures: false,
    notifiesControlBody: false,
  });
}
