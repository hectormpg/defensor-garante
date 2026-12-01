import { MAX_RESERVATION_EXTENSION_YEARS, MAX_RESERVATION_INITIAL_YEARS } from './redactionEngine';

export const MIN_PRUEBA_DE_DANO_TEXT_LENGTH = 15;

export interface PruebaDeDanoInput {
  readonly legalCause: string;
  readonly realDemonstrableRisk: string;
  readonly harmExceedsPublicInterest: string;
  readonly leastRestrictiveMeans: string;
  readonly initialYears: number;
  readonly extensionYears?: number;
  readonly involvesGrossHumanRightsViolations: boolean;
  readonly involvesAccreditedCorruptionActs: boolean;
}

export type PruebaDeDanoIssueCode =
  | 'ABSOLUTE_EXCEPTION_HUMAN_RIGHTS'
  | 'ABSOLUTE_EXCEPTION_CORRUPTION'
  | 'MISSING_LEGAL_CAUSE'
  | 'MISSING_REAL_DEMONSTRABLE_RISK'
  | 'MISSING_HARM_PROPORTIONALITY'
  | 'MISSING_LEAST_RESTRICTIVE_MEANS'
  | 'INVALID_INITIAL_TERM'
  | 'INVALID_EXTENSION_TERM';

export interface PruebaDeDanoIssue {
  readonly code: PruebaDeDanoIssueCode;
  readonly message: string;
  readonly legalBasis: string;
}

export interface PruebaDeDanoValidationResult {
  readonly valid: boolean;
  readonly rejectedByAbsoluteException: boolean;
  readonly completedElements: 0 | 1 | 2 | 3;
  readonly initialYears: number;
  readonly extensionYears: number;
  readonly issues: readonly PruebaDeDanoIssue[];
}

function isSubstantiveText(value: string): boolean {
  return value.trim().length >= MIN_PRUEBA_DE_DANO_TEXT_LENGTH;
}

export function validatePruebaDeDano(input: PruebaDeDanoInput): PruebaDeDanoValidationResult {
  const issues: PruebaDeDanoIssue[] = [];
  const extensionYears = input.extensionYears ?? 0;

  if (input.involvesGrossHumanRightsViolations) {
    issues.push(
      Object.freeze({
        code: 'ABSOLUTE_EXCEPTION_HUMAN_RIGHTS',
        message: 'Excepción absoluta: no puede invocarse reserva frente a violaciones graves a derechos humanos o delitos de lesa humanidad.',
        legalBasis: 'Prohibición constitucional y legal absoluta de reserva por violaciones graves a derechos humanos',
      }),
    );
  }

  if (input.involvesAccreditedCorruptionActs) {
    issues.push(
      Object.freeze({
        code: 'ABSOLUTE_EXCEPTION_CORRUPTION',
        message: 'Excepción absoluta: no puede invocarse reserva sobre información relacionada con actos de corrupción acreditados.',
        legalBasis: 'Prohibición legal absoluta de reserva por actos de corrupción',
      }),
    );
  }

  if (!input.legalCause.trim()) {
    issues.push(
      Object.freeze({
        code: 'MISSING_LEGAL_CAUSE',
        message: 'Debe precisarse la hipótesis o causal legal expresa de reserva.',
        legalBasis: 'Principio de legalidad y fundamentación en clasificación de reserva',
      }),
    );
  }

  let completed = 0;
  if (isSubstantiveText(input.realDemonstrableRisk)) {
    completed += 1;
  } else {
    issues.push(
      Object.freeze({
        code: 'MISSING_REAL_DEMONSTRABLE_RISK',
        message: 'Elemento 1 incompleto: debe acreditarse un riesgo real, demostrable e identificable.',
        legalBasis: 'Prueba de daño — Elemento 1 (riesgo real, demostrable e identificable)',
      }),
    );
  }

  if (isSubstantiveText(input.harmExceedsPublicInterest)) {
    completed += 1;
  } else {
    issues.push(
      Object.freeze({
        code: 'MISSING_HARM_PROPORTIONALITY',
        message: 'Elemento 2 incompleto: debe motivarse que el riesgo de perjuicio supera al interés público general.',
        legalBasis: 'Prueba de daño — Elemento 2 (perjuicio superior al interés público)',
      }),
    );
  }

  if (isSubstantiveText(input.leastRestrictiveMeans)) {
    completed += 1;
  } else {
    issues.push(
      Object.freeze({
        code: 'MISSING_LEAST_RESTRICTIVE_MEANS',
        message: 'Elemento 3 incompleto: debe justificarse la adecuación proporcional y el medio menos restrictivo.',
        legalBasis: 'Prueba de daño — Elemento 3 (proporcionalidad y medio menos restrictivo)',
      }),
    );
  }

  if (
    !Number.isInteger(input.initialYears) ||
    input.initialYears < 1 ||
    input.initialYears > MAX_RESERVATION_INITIAL_YEARS
  ) {
    issues.push(
      Object.freeze({
        code: 'INVALID_INITIAL_TERM',
        message: `El plazo ordinario de reserva debe ser entero entre 1 y ${MAX_RESERVATION_INITIAL_YEARS} años.`,
        legalBasis: 'Temporalidad máxima de reserva ordinaria (5 años)',
      }),
    );
  }

  if (
    !Number.isInteger(extensionYears) ||
    extensionYears < 0 ||
    extensionYears > MAX_RESERVATION_EXTENSION_YEARS
  ) {
    issues.push(
      Object.freeze({
        code: 'INVALID_EXTENSION_TERM',
        message: `La prórroga excepcional no puede exceder de ${MAX_RESERVATION_EXTENSION_YEARS} años.`,
        legalBasis: 'Temporalidad máxima de prórroga excepcional (5 años)',
      }),
    );
  }

  const rejectedByAbsoluteException =
    input.involvesGrossHumanRightsViolations || input.involvesAccreditedCorruptionActs;

  return Object.freeze({
    valid: issues.length === 0,
    rejectedByAbsoluteException,
    completedElements: completed as 0 | 1 | 2 | 3,
    initialYears: input.initialYears,
    extensionYears,
    issues: Object.freeze(issues),
  });
}
