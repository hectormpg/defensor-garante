export const MIN_PUBLIC_INTEREST_TEXT_LENGTH = 15;

export interface PublicInterestTestInput {
  readonly collidingRights: string;
  readonly suitability: string;
  readonly necessity: string;
  readonly proportionality: string;
}

export type PublicInterestIssueCode =
  | 'MISSING_COLLIDING_RIGHTS'
  | 'MISSING_SUITABILITY'
  | 'MISSING_NECESSITY'
  | 'MISSING_PROPORTIONALITY';

export interface PublicInterestIssue {
  readonly code: PublicInterestIssueCode;
  readonly message: string;
  readonly principle: string;
}

export interface PublicInterestTestResult {
  readonly valid: boolean;
  readonly completedPrinciples: 0 | 1 | 2 | 3;
  readonly issues: readonly PublicInterestIssue[];
}

function hasSubstance(text: string): boolean {
  return text.trim().length >= MIN_PUBLIC_INTEREST_TEXT_LENGTH;
}

export function validatePublicInterestTest(input: PublicInterestTestInput): PublicInterestTestResult {
  const issues: PublicInterestIssue[] = [];

  if (input.collidingRights.trim().length < 10) {
    issues.push(
      Object.freeze({
        code: 'MISSING_COLLIDING_RIGHTS',
        message: 'Debe identificarse con precisión los derechos o bienes jurídicos en colisión.',
        principle: 'Delimitación de colisión de derechos',
      }),
    );
  }

  let completed = 0;
  if (hasSubstance(input.suitability)) {
    completed += 1;
  } else {
    issues.push(
      Object.freeze({
        code: 'MISSING_SUITABILITY',
        message: 'Principio 1 (Idoneidad) insuficiente: justifica por qué la divulgación o restricción es idónea para satisfacer el fin constitucional.',
        principle: 'Idoneidad',
      }),
    );
  }

  if (hasSubstance(input.necessity)) {
    completed += 1;
  } else {
    issues.push(
      Object.freeze({
        code: 'MISSING_NECESSITY',
        message: 'Principio 2 (Necesidad) insuficiente: acredita que no existe otra alternativa menos gravosa igualmente eficaz.',
        principle: 'Necesidad',
      }),
    );
  }

  if (hasSubstance(input.proportionality)) {
    completed += 1;
  } else {
    issues.push(
      Object.freeze({
        code: 'MISSING_PROPORTIONALITY',
        message: 'Principio 3 (Proporcionalidad) insuficiente: pondera que el beneficio al interés público supera la afectación al bien protegido.',
        principle: 'Proporcionalidad en sentido estricto',
      }),
    );
  }

  return Object.freeze({
    valid: issues.length === 0,
    completedPrinciples: completed as 0 | 1 | 2 | 3,
    issues: Object.freeze(issues),
  });
}
