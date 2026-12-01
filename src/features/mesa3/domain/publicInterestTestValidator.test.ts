import { describe, expect, it } from 'vitest';
import { validatePublicInterestTest, type PublicInterestTestInput } from './publicInterestTestValidator';

const completePublicInterestInput: PublicInterestTestInput = {
  collidingRights: 'Derecho de acceso a información sobre erogaciones públicas vs privacidad del servidor público',
  suitability: 'La divulgación de percepciones ordinarias y netas permite verificar directamente el ejercicio presupuestal universitario.',
  necessity: 'No existe mecanismo alternativo menos intrusivo para auditar el salario tabulado sin entregar los montos del recibo.',
  proportionality: 'El beneficio democrático de rendición de cuentas supera la afectación mínima, manteniendo testados los datos personales identificativos.',
};

describe('PublicInterestTestValidator', () => {
  it('passes when colliding rights and all three copulative principles (suitability, necessity, proportionality) are satisfied', () => {
    const result = validatePublicInterestTest(completePublicInterestInput);

    expect(result.valid).toBe(true);
    expect(result.completedPrinciples).toBe(3);
    expect(result.issues).toEqual([]);
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('rejects whenever suitability, necessity, proportionality or collidingRights are missing', () => {
    expect(validatePublicInterestTest({ ...completePublicInterestInput, suitability: 'corto' }).issues.map((i) => i.code)).toContain('MISSING_SUITABILITY');
    expect(validatePublicInterestTest({ ...completePublicInterestInput, necessity: '' }).issues.map((i) => i.code)).toContain('MISSING_NECESSITY');
    expect(validatePublicInterestTest({ ...completePublicInterestInput, proportionality: 'no' }).issues.map((i) => i.code)).toContain('MISSING_PROPORTIONALITY');
    expect(validatePublicInterestTest({ ...completePublicInterestInput, collidingRights: 'pocos' }).issues.map((i) => i.code)).toContain('MISSING_COLLIDING_RIGHTS');
  });
});
