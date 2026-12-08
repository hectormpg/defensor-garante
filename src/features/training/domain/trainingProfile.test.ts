import { describe, expect, it } from 'vitest';
import { UG_CASE_BANK } from '../../casebank/domain/ugCaseBank';
import type { UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import type { UGCaseProgressRecord } from '../../casebank/persistence/caseBankProgressStore';
import {
  evaluateCertificateEligibility,
  generateCertificateFolio,
  getMeritLabel,
  isValidNue,
  isValidSixDigitNue,
  isValidUgtoEmail,
  UG_AUTHORITY_NAME,
  UG_AUTHORITY_URL,
  UG_CASE_IMPACT_EPILOGUES,
  UG_COMMON_AREAS,
  validateEnlaceProfile,
} from './trainingProfile';
import {
  buildCertificateVerificationUrl,
  encodeQrMatrix,
  qrMatrixToSvgPath,
} from './qrCodeSvg';
import { createTrainingStore, type TrainingStorage } from '../persistence/trainingStore';

function createMemoryStorage(): TrainingStorage {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function buildProgressMap(completedFolios: readonly UGCaseFolio[]): Readonly<Record<UGCaseFolio, UGCaseProgressRecord>> {
  const completedSet = new Set(completedFolios);
  return Object.fromEntries(
    UG_CASE_BANK.map((entry) => [
      entry.folio,
      {
        folio: entry.folio,
        status: completedSet.has(entry.folio) ? 'COMPLETED' : 'NOT_STARTED',
        mesa2Completed: completedSet.has(entry.folio),
        mesa3Completed: completedSet.has(entry.folio) && Boolean(entry.mesa3),
        lastSummary: completedSet.has(entry.folio) ? 'Acreditado' : null,
        updatedAt: completedSet.has(entry.folio) ? '2026-12-03T12:00:00.000Z' : null,
      },
    ]),
  ) as Record<UGCaseFolio, UGCaseProgressRecord>;
}

describe('UG Enlace Training & Certificate Domain', () => {
  it('validates @ugto.mx institutional emails strictly', () => {
    expect(isValidUgtoEmail('ana.herrera@ugto.mx')).toBe(true);
    expect(isValidUgtoEmail('  HM.PEREZ@UGTO.MX  ')).toBe(true);
    expect(isValidUgtoEmail('ana.herrera@gmail.com')).toBe(false);
    expect(isValidUgtoEmail('ana.herrera@ugto.com')).toBe(false);
    expect(isValidUgtoEmail('@ugto.mx')).toBe(false);
    expect(isValidUgtoEmail('')).toBe(false);
  });

  it('validates 4-to-6-digit numeric NUE and preserves leading zeros cleanly', () => {
    expect(isValidNue('02279')).toBe(true);
    expect(isValidNue('2279')).toBe(true);
    expect(isValidNue('0421')).toBe(true);
    expect(isValidNue('104512')).toBe(true);
    expect(isValidNue('000999')).toBe(true);
    expect(isValidSixDigitNue('02279')).toBe(true);
    expect(isValidNue('EMP-04512')).toBe(false);
    expect(isValidNue('123')).toBe(false);
    expect(isValidNue('1045123')).toBe(false);
    expect(isValidNue('10451A')).toBe(false);
  });

  it('validates complete Enlace profile and preserves 4-5 digit NUE with leading zeros as string', () => {
    const invalid = validateEnlaceProfile({
      fullName: 'Ana',
      email: 'ana@hotmail.com',
      nue: 'EMP-12',
      areaOrDivision: 'UG',
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.profile).toBeNull();
    expect(invalid.errors.fullName).toBeDefined();
    expect(invalid.errors.email).toContain('@ugto.mx');
    expect(invalid.errors.nue).toContain('entre 4 y 6 dígitos');
    expect(invalid.errors.areaOrDivision).toBeDefined();

    const validFiveWithLeadingZero = validateEnlaceProfile(
      {
        fullName: '  Héctor   Pérez  ',
        email: ' HM.PEREZ@UGTO.MX ',
        nue: ' 02279 ',
        areaOrDivision: ' Unidad de Transparencia ',
      },
      '2026-12-08T12:00:00.000Z',
    );
    expect(validFiveWithLeadingZero.valid).toBe(true);
    expect(validFiveWithLeadingZero.profile?.nue).toBe('02279');
    expect(typeof validFiveWithLeadingZero.profile?.nue).toBe('string');

    const validFour = validateEnlaceProfile(
      {
        fullName: 'Lucía Ramírez',
        email: 'l.ramirez@ugto.mx',
        nue: '4821',
        areaOrDivision: 'Campus León',
      },
      '2026-12-08T12:00:00.000Z',
    );
    expect(validFour.valid).toBe(true);
    expect(validFour.profile?.nue).toBe('4821');

    const valid = validateEnlaceProfile(
      {
        fullName: '  Ana Sofía   Herrera Gómez  ',
        email: ' AS.HERRERA@UGTO.MX ',
        nue: ' 208415 ',
        areaOrDivision: ' División de Ciencias Sociales y Humanidades ',
      },
      '2026-12-03T12:00:00.000Z',
    );
    expect(valid.valid).toBe(true);
    expect(valid.errors).toEqual({});
    expect(valid.profile).toEqual({
      fullName: 'Ana Sofía Herrera Gómez',
      email: 'as.herrera@ugto.mx',
      nue: '208415',
      areaOrDivision: 'División de Ciencias Sociales y Humanidades',
      registeredAt: '2026-12-03T12:00:00.000Z',
    });
  });

  it('calculates certificate eligibility, deterministic folio UG-CAP-2026-XXXX and average merit', () => {
    const profile = validateEnlaceProfile(
      {
        fullName: 'Ana Sofía Herrera Gómez',
        email: 'as.herrera@ugto.mx',
        nue: '208415',
        areaOrDivision: 'Unidad de Transparencia',
      },
      '2026-12-03T12:00:00.000Z',
    ).profile!;

    const folio = generateCertificateFolio(profile);
    expect(folio).toMatch(/^UG-CAP-2026-[A-Z0-9]{4}$/);
    expect(generateCertificateFolio(profile)).toBe(folio);

    const partial = evaluateCertificateEligibility({
      profile,
      progressByFolio: buildProgressMap(['UG-2026-0215', 'UG-2026-0419']),
      meritsByFolio: {},
    });
    expect(partial.eligible).toBe(false);
    expect(partial.accreditedCount).toBe(2);
    expect(partial.totalRequired).toBe(4);

    const allDoneNoProfile = evaluateCertificateEligibility({
      profile: null,
      progressByFolio: buildProgressMap(['UG-2026-0142', 'UG-2026-0215', 'UG-2026-0308', 'UG-2026-0419']),
      meritsByFolio: {},
    });
    expect(allDoneNoProfile.eligible).toBe(false);
    expect(allDoneNoProfile.allCasesAccredited).toBe(true);
    expect(allDoneNoProfile.hasValidProfile).toBe(false);

    const eligible = evaluateCertificateEligibility({
      profile,
      progressByFolio: buildProgressMap(['UG-2026-0142', 'UG-2026-0215', 'UG-2026-0308', 'UG-2026-0419']),
      meritsByFolio: {
        'UG-2026-0142': {
          folio: 'UG-2026-0142',
          scorePercent: 92,
          meritLabel: getMeritLabel(92),
          resolutionSummary: 'MODIFICAR',
          impactHeadline: UG_CASE_IMPACT_EPILOGUES['UG-2026-0142'].headline,
          impactText: UG_CASE_IMPACT_EPILOGUES['UG-2026-0142'].impactText,
          completedAt: '2026-12-03T12:00:00.000Z',
        },
        'UG-2026-0215': {
          folio: 'UG-2026-0215',
          scorePercent: 100,
          meritLabel: getMeritLabel(100),
          resolutionSummary: 'REVOCADA',
          impactHeadline: UG_CASE_IMPACT_EPILOGUES['UG-2026-0215'].headline,
          impactText: UG_CASE_IMPACT_EPILOGUES['UG-2026-0215'].impactText,
          completedAt: '2026-12-03T12:05:00.000Z',
        },
      },
    });
    expect(eligible.eligible).toBe(true);
    expect(eligible.accreditedCount).toBe(4);
    expect(eligible.averageScore).toBe(98);
    expect(eligible.certificateFolio).toBe(folio);
  });

  it('persists profile and case merits safely in TrainingStore and provides epilogues for all 4 cases', () => {
    for (const entry of UG_CASE_BANK) {
      const epilogue = UG_CASE_IMPACT_EPILOGUES[entry.folio];
      expect(epilogue.folio).toBe(entry.folio);
      expect(epilogue.headline.length).toBeGreaterThan(10);
      expect(epilogue.impactText.length).toBeGreaterThan(30);
    }

    const storage = createMemoryStorage();
    const store = createTrainingStore(storage);
    const profile = validateEnlaceProfile({
      fullName: 'Carlos Mendoza Ruiz',
      email: 'c.mendoza@ugto.mx',
      nue: '312045',
      areaOrDivision: 'Secretaría General',
    }).profile!;

    store.saveProfile(profile);
    expect(store.loadProfile()).toEqual(profile);

    const shortLeadingZeroProfile = validateEnlaceProfile({
      fullName: 'María López',
      email: 'm.lopez@ugto.mx',
      nue: '02279',
      areaOrDivision: 'Unidad de Transparencia',
    }).profile!;
    store.saveProfile(shortLeadingZeroProfile);
    expect(store.loadProfile()?.nue).toBe('02279');

    const fourDigitProfile = validateEnlaceProfile({
      fullName: 'José García',
      email: 'j.garcia@ugto.mx',
      nue: '4821',
      areaOrDivision: 'Campus Celaya-Salvatierra',
    }).profile!;
    store.saveProfile(fourDigitProfile);
    expect(store.loadProfile()?.nue).toBe('4821');

    store.recordCaseMerit({
      folio: 'UG-2026-0215',
      scorePercent: 100,
      meritLabel: 'Sobresaliente',
      resolutionSummary: 'REVOCADA',
      impactHeadline: UG_CASE_IMPACT_EPILOGUES['UG-2026-0215'].headline,
      impactText: UG_CASE_IMPACT_EPILOGUES['UG-2026-0215'].impactText,
      completedAt: '2026-12-03T12:00:00.000Z',
    });
    expect(store.loadMerits()['UG-2026-0215']?.meritLabel).toBe('Sobresaliente');

    store.clearCaseMerit('UG-2026-0215');
    expect(store.loadMerits()['UG-2026-0215']).toBeUndefined();

    store.clearProfile();
    expect(store.loadProfile()).toBeNull();
  });

  it('includes the official 50 UG organizational units and generates valid deterministic SVG QR codes for ugto.mx/ag', () => {
    expect(UG_AUTHORITY_NAME).toContain('Autoridad Garante');
    expect(UG_AUTHORITY_URL).toBe('https://ugto.mx/ag');
    expect(UG_COMMON_AREAS).toHaveLength(50);
    expect(new Set(UG_COMMON_AREAS).size).toBe(50);
    expect(UG_COMMON_AREAS).toContain('Junta Directiva');
    expect(UG_COMMON_AREAS).toContain('Oficina de la Abogada General');
    expect(UG_COMMON_AREAS).toContain('Autoridad Garante en Materia de Transparencia y Protección de Datos Personales');
    expect(UG_COMMON_AREAS).toContain('Colegio del Nivel Medio Superior');
    expect(UG_COMMON_AREAS).toContain('Patronato de la Universidad de Guanajuato');
    expect(UG_COMMON_AREAS.filter((a) => a.startsWith('División de '))).toHaveLength(9);

    const url = buildCertificateVerificationUrl('UG-CAP-2026-AB12');
    expect(url).toBe('https://ugto.mx/ag?folio=UG-CAP-2026-AB12');

    const matrix = encodeQrMatrix(url);
    expect([33, 37, 41]).toContain(matrix.length);
    // Verify top-left 7x7 finder pattern outer black frame
    for (let i = 0; i < 7; i += 1) {
      expect(matrix[0][i]).toBe(true);
      expect(matrix[6][i]).toBe(true);
      expect(matrix[i][0]).toBe(true);
      expect(matrix[i][6]).toBe(true);
    }

    const svg = qrMatrixToSvgPath(matrix);
    expect(svg.viewBoxSize).toBe(matrix.length + 8);
    expect(svg.pathD.startsWith('M')).toBe(true);
    expect(qrMatrixToSvgPath(encodeQrMatrix(url))).toEqual(svg);
  });
});
