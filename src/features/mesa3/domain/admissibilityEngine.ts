export const MAX_FILING_BUSINESS_DAYS = 15;
export const PREVENTION_BUSINESS_DAYS = 5;

export type AdmissibilityImprocedenciaCause =
  | 'EXTEMPORANEOUS'
  | 'CHALLENGES_TRUTHFULNESS'
  | 'SIMPLE_INQUIRY'
  | 'EXPANDS_ORIGINAL_REQUEST_IACIP_5_22'
  | 'CONSENTED_ACT_IACIP_4_22'
  | 'UNANSWERED_PREVENTION';

export type AdmissibilitySobreseimientoCause =
  | 'APPELLANT_WITHDRAWAL'
  | 'RENDERED_MOOT_DURING_PROCEEDING';

export type AdmissibilityVerdict =
  | 'ADMIT'
  | 'PREVENT'
  | 'DISMISS_IMPROCEDENCIA'
  | 'DISMISS_SOBRESEIMIENTO';

export interface AdmissibilityInput {
  readonly businessDaysElapsed: number;
  readonly missingCorrectableRequirements: boolean;
  readonly preventionIssued: boolean;
  readonly preventionCuredWithinFiveDays: boolean;
  readonly challengesTruthfulness: boolean;
  readonly isSimpleInquiry: boolean;
  readonly expandsOriginalRequest: boolean;
  readonly isConsentedAct: boolean;
  readonly appellantWithdrew: boolean;
  readonly renderedMootDuringProceeding: boolean;
}

export interface AdmissibilityFinding {
  readonly code: AdmissibilityImprocedenciaCause | AdmissibilitySobreseimientoCause | 'PREVENTION_FIVE_DAYS';
  readonly message: string;
  readonly criterion: string;
}

export interface AdmissibilityEvaluationResult {
  readonly verdict: AdmissibilityVerdict;
  readonly suggestedResolutionSense: 'DESECHAR' | 'SOBRESEER' | null;
  readonly maxFilingDays: number;
  readonly preventionDays: number;
  readonly remainingFilingDays: number;
  readonly findings: readonly AdmissibilityFinding[];
}

export function evaluateAdmissibility(input: AdmissibilityInput): AdmissibilityEvaluationResult {
  const improcedenciaFindings: AdmissibilityFinding[] = [];
  const sobreseimientoFindings: AdmissibilityFinding[] = [];

  if (!Number.isFinite(input.businessDaysElapsed) || input.businessDaysElapsed < 0 || input.businessDaysElapsed > MAX_FILING_BUSINESS_DAYS) {
    improcedenciaFindings.push(
      Object.freeze({
        code: 'EXTEMPORANEOUS',
        message: `El recurso se presentó fuera del plazo legal de ${MAX_FILING_BUSINESS_DAYS} días hábiles (${input.businessDaysElapsed} días transcurridos).`,
        criterion: `Plazo legal de interposición (${MAX_FILING_BUSINESS_DAYS} días hábiles)`,
      }),
    );
  }

  if (input.challengesTruthfulness) {
    improcedenciaFindings.push(
      Object.freeze({
        code: 'CHALLENGES_TRUTHFULNESS',
        message: 'Improcedencia: el recurso impugna la veracidad de la información proporcionada y no un supuesto de procedencia en acceso.',
        criterion: 'Causal de improcedencia por impugnación de veracidad',
      }),
    );
  }

  if (input.isSimpleInquiry) {
    improcedenciaFindings.push(
      Object.freeze({
        code: 'SIMPLE_INQUIRY',
        message: 'Improcedencia: el planteamiento constituye una simple consulta u opinión jurídica ajena al derecho de acceso documental.',
        criterion: 'Causal de improcedencia por simple consulta',
      }),
    );
  }

  if (input.expandsOriginalRequest) {
    improcedenciaFindings.push(
      Object.freeze({
        code: 'EXPANDS_ORIGINAL_REQUEST_IACIP_5_22',
        message: 'Improcedencia: la persona recurrente pretende ampliar o modificar el alcance de su solicitud original en vía de recurso.',
        criterion: 'Criterio 5/22 IACIP (ampliación de solicitud original)',
      }),
    );
  }

  if (input.isConsentedAct) {
    improcedenciaFindings.push(
      Object.freeze({
        code: 'CONSENTED_ACT_IACIP_4_22',
        message: 'Improcedencia: los puntos impugnados corresponden a actos consentidos tácita o expresamente.',
        criterion: 'Criterio 4/22 IACIP (acto consentido)',
      }),
    );
  }

  if (input.missingCorrectableRequirements && input.preventionIssued && !input.preventionCuredWithinFiveDays) {
    improcedenciaFindings.push(
      Object.freeze({
        code: 'UNANSWERED_PREVENTION',
        message: `Desechamiento: no se desahogó la prevención por requisitos subsanables dentro del plazo de ${PREVENTION_BUSINESS_DAYS} días hábiles.`,
        criterion: `Prevención no desahogada (${PREVENTION_BUSINESS_DAYS} días hábiles)`,
      }),
    );
  }

  if (input.appellantWithdrew) {
    sobreseimientoFindings.push(
      Object.freeze({
        code: 'APPELLANT_WITHDRAWAL',
        message: 'Sobreseimiento por desistimiento expreso de la persona recurrente.',
        criterion: 'Causal de sobreseimiento por desistimiento',
      }),
    );
  }

  if (input.renderedMootDuringProceeding) {
    sobreseimientoFindings.push(
      Object.freeze({
        code: 'RENDERED_MOOT_DURING_PROCEEDING',
        message: 'Sobreseimiento: el sujeto obligado modificó o entregó la información durante la sustanciación dejando sin materia el recurso.',
        criterion: 'Causal de sobreseimiento por quedar sin materia',
      }),
    );
  }

  const remainingFilingDays = Math.max(0, MAX_FILING_BUSINESS_DAYS - Math.max(0, Math.floor(input.businessDaysElapsed)));

  if (improcedenciaFindings.length > 0) {
    return Object.freeze({
      verdict: 'DISMISS_IMPROCEDENCIA',
      suggestedResolutionSense: 'DESECHAR',
      maxFilingDays: MAX_FILING_BUSINESS_DAYS,
      preventionDays: PREVENTION_BUSINESS_DAYS,
      remainingFilingDays,
      findings: Object.freeze(improcedenciaFindings),
    });
  }

  if (sobreseimientoFindings.length > 0) {
    return Object.freeze({
      verdict: 'DISMISS_SOBRESEIMIENTO',
      suggestedResolutionSense: 'SOBRESEER',
      maxFilingDays: MAX_FILING_BUSINESS_DAYS,
      preventionDays: PREVENTION_BUSINESS_DAYS,
      remainingFilingDays,
      findings: Object.freeze(sobreseimientoFindings),
    });
  }

  if (input.missingCorrectableRequirements && !input.preventionCuredWithinFiveDays) {
    return Object.freeze({
      verdict: 'PREVENT',
      suggestedResolutionSense: null,
      maxFilingDays: MAX_FILING_BUSINESS_DAYS,
      preventionDays: PREVENTION_BUSINESS_DAYS,
      remainingFilingDays,
      findings: Object.freeze([
        Object.freeze({
          code: 'PREVENTION_FIVE_DAYS',
          message: `Prevenir por ${PREVENTION_BUSINESS_DAYS} días hábiles para subsanar requisitos formales omitidos antes de admitir.`,
          criterion: `Plazo de prevención (${PREVENTION_BUSINESS_DAYS} días hábiles)`,
        }),
      ]),
    });
  }

  return Object.freeze({
    verdict: 'ADMIT',
    suggestedResolutionSense: null,
    maxFilingDays: MAX_FILING_BUSINESS_DAYS,
    preventionDays: PREVENTION_BUSINESS_DAYS,
    remainingFilingDays,
    findings: Object.freeze([]),
  });
}
