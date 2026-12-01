import { describe, expect, it } from 'vitest';
import { validatePruebaDeDano, type PruebaDeDanoInput } from './pruebaDeDanoValidator';

const validBaseInput: PruebaDeDanoInput = {
  legalCause: 'Obstrucción de procedimiento administrativo sancionador en curso',
  realDemonstrableRisk: 'Divulgar actuaciones preparatorias permitiría destruir evidencia antes de audiencia.',
  harmExceedsPublicInterest: 'Proteger la integridad de la investigación mientras no haya resolución firme supera el interés inmediato.',
  leastRestrictiveMeans: 'Se reserva únicamente el cuaderno de diligencias durante 2 años, entregando versión pública estadística.',
  initialYears: 5,
  extensionYears: 5,
  involvesGrossHumanRightsViolations: false,
  involvesAccreditedCorruptionActs: false,
};

describe('PruebaDeDanoValidator', () => {
  it('accepts a reservation when all 3 copulative elements and 5+5 term limits are met without absolute exceptions', () => {
    const result = validatePruebaDeDano(validBaseInput);

    expect(result.valid).toBe(true);
    expect(result.rejectedByAbsoluteException).toBe(false);
    expect(result.completedElements).toBe(3);
    expect(result.issues).toEqual([]);
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('rejects automatically when involvesGrossHumanRightsViolations or involvesAccreditedCorruptionActs is true', () => {
    const ddhh = validatePruebaDeDano({
      ...validBaseInput,
      involvesGrossHumanRightsViolations: true,
    });
    const corruption = validatePruebaDeDano({
      ...validBaseInput,
      involvesAccreditedCorruptionActs: true,
    });

    expect(ddhh.valid).toBe(false);
    expect(ddhh.rejectedByAbsoluteException).toBe(true);
    expect(ddhh.issues.map((i) => i.code)).toContain('ABSOLUTE_EXCEPTION_HUMAN_RIGHTS');

    expect(corruption.valid).toBe(false);
    expect(corruption.rejectedByAbsoluteException).toBe(true);
    expect(corruption.issues.map((i) => i.code)).toContain('ABSOLUTE_EXCEPTION_CORRUPTION');
  });

  it('requires all 3 copulative elements and legal cause to pass validation', () => {
    const missingRisk = validatePruebaDeDano({
      ...validBaseInput,
      realDemonstrableRisk: 'breve',
    });
    const missingProportionality = validatePruebaDeDano({
      ...validBaseInput,
      harmExceedsPublicInterest: '',
    });
    const missingMeans = validatePruebaDeDano({
      ...validBaseInput,
      leastRestrictiveMeans: 'no',
    });
    const missingCause = validatePruebaDeDano({
      ...validBaseInput,
      legalCause: '   ',
    });

    expect(missingRisk.valid).toBe(false);
    expect(missingRisk.completedElements).toBe(2);
    expect(missingRisk.issues.map((i) => i.code)).toContain('MISSING_REAL_DEMONSTRABLE_RISK');

    expect(missingProportionality.valid).toBe(false);
    expect(missingProportionality.issues.map((i) => i.code)).toContain('MISSING_HARM_PROPORTIONALITY');

    expect(missingMeans.valid).toBe(false);
    expect(missingMeans.issues.map((i) => i.code)).toContain('MISSING_LEAST_RESTRICTIVE_MEANS');

    expect(missingCause.valid).toBe(false);
    expect(missingCause.issues.map((i) => i.code)).toContain('MISSING_LEGAL_CAUSE');
  });

  it('rejects initialYears outside 1..5 and extensionYears outside 0..5', () => {
    expect(validatePruebaDeDano({ ...validBaseInput, initialYears: 0 }).valid).toBe(false);
    expect(validatePruebaDeDano({ ...validBaseInput, initialYears: 6 }).issues.map((i) => i.code)).toContain('INVALID_INITIAL_TERM');
    expect(validatePruebaDeDano({ ...validBaseInput, extensionYears: 6 }).issues.map((i) => i.code)).toContain('INVALID_EXTENSION_TERM');
  });
});
