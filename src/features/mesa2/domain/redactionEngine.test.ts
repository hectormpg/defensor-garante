import { describe, expect, it } from 'vitest';
import { createSemanticRegion } from './semanticRegion';
import {
  evaluateRedactions,
  MAX_RESERVATION_EXTENSION_YEARS,
  MAX_RESERVATION_INITIAL_YEARS,
  type PlayerRedactionMark,
} from './redactionEngine';

const sampleRegions = Object.freeze([
  createSemanticRegion({
    regionId: 'r-nombre',
    documentId: 'DOC-1',
    fieldId: 'nom_nombre',
    label: 'Nombre',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia sobre servidor público',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'r-sueldo',
    documentId: 'DOC-1',
    fieldId: 'nom_sueldo',
    label: 'Sueldo base',
    classification: 'PUBLIC_OBLIGATION',
    legalBasis: 'Obligación de transparencia sobre remuneración bruta',
    expectedRedactionTag: null,
  }),
  createSemanticRegion({
    regionId: 'r-curp',
    documentId: 'DOC-1',
    fieldId: 'nom_curp',
    label: 'CURP',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Dato personal confidencial sin temporalidad',
    expectedRedactionTag: '[CURP]',
  }),
  createSemanticRegion({
    regionId: 'r-cuenta',
    documentId: 'DOC-1',
    fieldId: 'nom_cuenta',
    label: 'Cuenta CLABE',
    classification: 'CONFIDENTIAL_PERSONAL_DATA',
    legalBasis: 'Dato bancario patrimonial confidencial sin temporalidad',
    expectedRedactionTag: '[NÚMERO DE CUENTA]',
  }),
  createSemanticRegion({
    regionId: 'r-reserva',
    documentId: 'DOC-1',
    fieldId: 'res_diligencia',
    label: 'Línea de investigación en curso',
    classification: 'RESERVED_CANDIDATE',
    legalBasis: 'Reserva temporal sujeta a prueba de daño (máx. 5 años + prórroga 5)',
    expectedRedactionTag: '[RESERVADA]',
  }),
]);

describe('RedactionEngine (100% determinista)', () => {
  it('enforces UG reservation limits of 5 + 5 years', () => {
    expect(MAX_RESERVATION_INITIAL_YEARS).toBe(5);
    expect(MAX_RESERVATION_EXTENSION_YEARS).toBe(5);
  });

  it('scores 100% accuracy when confidential data uses Black without temporality, reserved uses Amber 1..5 + 0..5, and public obligations remain visible', () => {
    const marks: readonly PlayerRedactionMark[] = [
      { fieldId: 'nom_curp', markerType: 'BLACK_CONFIDENTIAL', tag: '[CURP]' },
      { fieldId: 'nom_cuenta', markerType: 'BLACK_CONFIDENTIAL', tag: '[NÚMERO DE CUENTA]' },
      { fieldId: 'res_diligencia', markerType: 'AMBER_RESERVED', reservationYears: 5, extensionYears: 5 },
    ];

    const resultA = evaluateRedactions('DOC-1', sampleRegions, marks);
    const resultB = evaluateRedactions('DOC-1', sampleRegions, marks);

    expect(resultA).toEqual(resultB);
    expect(resultA.hits).toBe(5);
    expect(resultA.underRedactions).toBe(0);
    expect(resultA.overRedactions).toBe(0);
    expect(resultA.markerMismatches).toBe(0);
    expect(resultA.invalidTemporalityCount).toBe(0);
    expect(resultA.accuracyPercent).toBe(100);
    expect(resultA.score).toBe(100);
    expect(resultA.hasPersonalDataLeak).toBe(false);
    expect(resultA.hasPublicObligationHidden).toBe(false);
    expect(Object.isFrozen(resultA)).toBe(true);
    expect(Object.isFrozen(resultA.findings)).toBe(true);
  });

  it('detects subtestado (personal data leak) and sobretestado (hiding public obligations)', () => {
    const marks: readonly PlayerRedactionMark[] = [
      { fieldId: 'nom_nombre', markerType: 'BLACK_CONFIDENTIAL' }, // Sobretestado
      { fieldId: 'nom_sueldo', markerType: 'BLACK_CONFIDENTIAL' }, // Sobretestado
      // nom_curp y nom_cuenta omitidos -> 2 subtestados con fuga de datos personales
      { fieldId: 'res_diligencia', markerType: 'AMBER_RESERVED', reservationYears: 3 },
    ];

    const result = evaluateRedactions('DOC-1', sampleRegions, marks);

    expect(result.hits).toBe(1);
    expect(result.underRedactions).toBe(2);
    expect(result.overRedactions).toBe(2);
    expect(result.hasPersonalDataLeak).toBe(true);
    expect(result.hasPublicObligationHidden).toBe(true);
    expect(result.accuracyPercent).toBe(20);
    expect(result.score).toBeLessThan(30);
  });

  it('rejects Amber marker or temporality on confidential personal data, and rejects out-of-range reservation years', () => {
    const marks: readonly PlayerRedactionMark[] = [
      { fieldId: 'nom_curp', markerType: 'AMBER_RESERVED', reservationYears: 2 },
      { fieldId: 'nom_cuenta', markerType: 'BLACK_CONFIDENTIAL', reservationYears: 5 },
      { fieldId: 'res_diligencia', markerType: 'AMBER_RESERVED', reservationYears: 6, extensionYears: 6 },
    ];

    const result = evaluateRedactions('DOC-1', sampleRegions, marks);

    expect(result.markerMismatches).toBe(1);
    expect(result.invalidTemporalityCount).toBe(2);
    expect(result.findings.find((f) => f.fieldId === 'nom_curp')?.kind).toBe('WRONG_MARKER_TYPE');
    expect(result.findings.find((f) => f.fieldId === 'nom_cuenta')?.kind).toBe('INVALID_TEMPORALITY');
    expect(result.findings.find((f) => f.fieldId === 'res_diligencia')?.kind).toBe('INVALID_TEMPORALITY');
  });
});
