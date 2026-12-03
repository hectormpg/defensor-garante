import { UG_CASE_BANK } from '../../casebank/domain/ugCaseBank';
import type { UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import type { UGCaseProgressRecord } from '../../casebank/persistence/caseBankProgressStore';

export interface EnlaceTrainingProfile {
  readonly fullName: string;
  readonly email: string;
  readonly nue: string;
  readonly areaOrDivision: string;
  readonly registeredAt: string;
}

export interface EnlaceTrainingProfileDraft {
  readonly fullName: string;
  readonly email: string;
  readonly nue: string;
  readonly areaOrDivision: string;
}

export type EnlaceProfileField = 'fullName' | 'email' | 'nue' | 'areaOrDivision';

export type EnlaceProfileValidationErrors = Partial<Record<EnlaceProfileField, string>>;

export interface EnlaceProfileValidationResult {
  readonly valid: boolean;
  readonly errors: Readonly<EnlaceProfileValidationErrors>;
  readonly profile: EnlaceTrainingProfile | null;
}

export type TrainingMeritLabel = 'Sobresaliente' | 'Acreditado con mérito' | 'Acreditado';

export interface UGCaseImpactEpilogue {
  readonly folio: UGCaseFolio;
  readonly headline: string;
  readonly impactText: string;
}

export interface TrainingCaseMeritRecord {
  readonly folio: UGCaseFolio;
  readonly scorePercent: number;
  readonly meritLabel: TrainingMeritLabel;
  readonly resolutionSummary: string;
  readonly impactHeadline: string;
  readonly impactText: string;
  readonly completedAt: string;
}

export interface CertificateCaseRow {
  readonly folio: UGCaseFolio;
  readonly shortTitle: string;
  readonly accredited: boolean;
  readonly scorePercent: number | null;
  readonly meritLabel: string;
  readonly resolutionSummary: string | null;
}

export interface CertificateEligibilityEvaluation {
  readonly accreditedCount: number;
  readonly totalRequired: number;
  readonly remainingCount: number;
  readonly hasValidProfile: boolean;
  readonly allCasesAccredited: boolean;
  readonly eligible: boolean;
  readonly averageScore: number | null;
  readonly certificateFolio: string;
  readonly missingReasons: readonly string[];
  readonly caseRows: readonly CertificateCaseRow[];
}

export const UG_AUTHORITY_NAME =
  'Autoridad Garante en Materia de Transparencia y Protección de Datos Personales de la Universidad de Guanajuato';

export const UG_AUTHORITY_SHORT_NAME =
  'AUTORIDAD GARANTE EN MATERIA DE TRANSPARENCIA Y PROTECCIÓN DE DATOS PERSONALES';

export const UG_AUTHORITY_URL = 'https://ugto.mx/ag';

export const UG_COMMON_AREAS: readonly string[] = Object.freeze([
  // Órganos de gobierno, autoridad y administración central
  'Autoridad Garante en Materia de Transparencia y Protección de Datos Personales',
  'Rectoría General',
  'Secretaría General',
  'Secretaría Académica',
  'Secretaría de Gestión y Desarrollo',
  'Oficina del Abogado General',
  'Unidad de Transparencia',
  'Órgano Interno de Control',
  'Defensoría de los Derechos Humanos en el Entorno Universitario',

  // Direcciones de Administración Central
  'Dirección de Recursos Humanos',
  'Dirección de Recursos Financieros',
  'Dirección de Infraestructura y Servicios Universitarios',
  'Dirección de Administración Escolar',
  'Dirección de Asuntos Académicos',
  'Dirección de Desarrollo Estudiantil',
  'Dirección de Comunicación y Enlace',
  'Dirección de Extensión Cultural',
  'Dirección de Servicios y Tecnologías de la Información',
  'Dirección de Vinculación',
  'Dirección de Apoyo a la Investigación y al Posgrado',
  'Dirección de Igualdad y Corresponsabilidad Social',
  'Dirección de Internacionalización',

  // Campus Guanajuato y sus 6 Divisiones
  'Campus Guanajuato',
  'División de Arquitectura, Arte y Diseño (Campus Guanajuato)',
  'División de Ciencias Económico Administrativas (Campus Guanajuato)',
  'División de Ciencias Naturales y Exactas (Campus Guanajuato)',
  'División de Ciencias Sociales y Humanidades (Campus Guanajuato)',
  'División de Derecho, Política y Gobierno (Campus Guanajuato)',
  'División de Ingenierías (Campus Guanajuato)',

  // Campus León y sus 3 Divisiones
  'Campus León',
  'División de Ciencias de la Salud (Campus León)',
  'División de Ciencias e Ingenierías (Campus León)',
  'División de Ciencias Sociales y Humanidades (Campus León)',

  // Campus Irapuato-Salamanca y sus 2 Divisiones
  'Campus Irapuato-Salamanca',
  'División de Ciencias de la Vida (Campus Irapuato-Salamanca)',
  'División de Ingenierías (Campus Irapuato-Salamanca)',

  // Campus Celaya-Salvatierra y sus 2 Divisiones
  'Campus Celaya-Salvatierra',
  'División de Ciencias de la Salud e Ingenierías (Campus Celaya-Salvatierra)',
  'División de Ciencias Sociales y Administrativas (Campus Celaya-Salvatierra)',

  // Nivel Medio Superior (CNMS y ENMS)
  'Colegio del Nivel Medio Superior (CNMS)',
  'ENMS Celaya',
  'ENMS Centro Histórico León',
  'ENMS Guanajuato',
  'ENMS Irapuato',
  'ENMS León',
  'ENMS Moroleón',
  'ENMS Pénjamo',
  'ENMS Salamanca',
  'ENMS Salvatierra',
  'ENMS San Luis de la Paz',
  'ENMS Silao',
]);

export const UG_CASE_IMPACT_EPILOGUES: Readonly<Record<UGCaseFolio, UGCaseImpactEpilogue>> = Object.freeze({
  'UG-2026-0142': Object.freeze({
    folio: 'UG-2026-0142',
    headline: 'Transparencia salarial y debido proceso universitario',
    impactText:
      'La UG transparenta las remuneraciones públicas protegiendo NUE, CURP, RFC y cuenta bancaria de la persona servidora pública. Además, se resguarda la sigilosidad sobre denuncias en trámite sin sanción firme.',
  }),
  'UG-2026-0215': Object.freeze({
    folio: 'UG-2026-0215',
    headline: 'Entrega ágil del cero estadístico sin dilaciones',
    impactText:
      'La División entrega directamente el dato numérico real ("0") a la persona solicitante dentro del plazo legal. Se evitan sesiones improcedentes de declaratoria de inexistencia ante el Comité UG.',
  }),
  'UG-2026-0308': Object.freeze({
    folio: 'UG-2026-0308',
    headline: 'Cero tolerancia a reservas en actos de corrupción',
    impactText:
      'La resolución impide ocultar expedientes de corrupción acreditados bajo apariencia de Prueba de Daño y rinde cuentas sobre el erario. Al mismo tiempo, protege el domicilio, CURP y firma de personas testigos particulares.',
  }),
  'UG-2026-0419': Object.freeze({
    folio: 'UG-2026-0419',
    headline: 'Litis depurada y entrega oportuna de anexo de obra',
    impactText:
      'La Autoridad Garante concentra el recurso en el agravio real omitido, excluyendo ampliaciones y rubros ya consentidos. La UG cumple ordenadamente entregando el anexo técnico y desglose presupuestal 2025.',
  }),
});

const UGTO_EMAIL_PATTERN = /^[a-z0-9._%+-]+@ugto\.mx$/i;
const SIX_DIGIT_NUE_PATTERN = /^\d{6}$/;

export function isValidUgtoEmail(email: string): boolean {
  return UGTO_EMAIL_PATTERN.test(email.trim());
}

export function isValidSixDigitNue(nue: string): boolean {
  return SIX_DIGIT_NUE_PATTERN.test(nue.trim());
}

export function getMeritLabel(scorePercent: number): TrainingMeritLabel {
  if (scorePercent >= 95) return 'Sobresaliente';
  if (scorePercent >= 85) return 'Acreditado con mérito';
  return 'Acreditado';
}

export function validateEnlaceProfile(
  draft: EnlaceTrainingProfileDraft,
  now = new Date().toISOString(),
): EnlaceProfileValidationResult {
  const fullName = draft.fullName.trim().replace(/\s+/g, ' ');
  const email = draft.email.trim().toLowerCase();
  const nue = draft.nue.trim();
  const areaOrDivision = draft.areaOrDivision.trim().replace(/\s+/g, ' ');

  const errors: EnlaceProfileValidationErrors = {};

  if (fullName.length < 5 || fullName.split(' ').length < 2) {
    errors.fullName = 'Ingresa tu nombre completo (nombre y apellido).';
  }
  if (!isValidUgtoEmail(email)) {
    errors.email = 'Ingresa un correo institucional válido terminado en @ugto.mx.';
  }
  if (!isValidSixDigitNue(nue)) {
    errors.nue = 'El NUE debe contener exactamente 6 dígitos numéricos (ej. 104512).';
  }
  if (areaOrDivision.length < 3) {
    errors.areaOrDivision = 'Indica tu Área o División universitaria.';
  }

  const valid = Object.keys(errors).length === 0;
  return Object.freeze({
    valid,
    errors: Object.freeze(errors),
    profile: valid
      ? Object.freeze({
          fullName,
          email,
          nue,
          areaOrDivision,
          registeredAt: now,
        })
      : null,
  });
}

export function generateCertificateFolio(profile: EnlaceTrainingProfile): string {
  const seed = `${profile.nue}|${profile.email.toLowerCase()}|2026`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(-4);
  return `UG-CAP-2026-${code}`;
}

export function evaluateCertificateEligibility(input: {
  readonly profile: EnlaceTrainingProfile | null;
  readonly progressByFolio: Readonly<Record<UGCaseFolio, UGCaseProgressRecord>>;
  readonly meritsByFolio: Readonly<Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>>>;
}): CertificateEligibilityEvaluation {
  const totalRequired = UG_CASE_BANK.length;
  const hasValidProfile = Boolean(
    input.profile &&
      isValidUgtoEmail(input.profile.email) &&
      isValidSixDigitNue(input.profile.nue) &&
      input.profile.fullName.trim().length >= 5 &&
      input.profile.areaOrDivision.trim().length >= 3,
  );

  const caseRows: CertificateCaseRow[] = UG_CASE_BANK.map((entry) => {
    const progress = input.progressByFolio[entry.folio];
    const merit = input.meritsByFolio[entry.folio];
    const accredited = progress?.status === 'COMPLETED';
    const fallbackScore = accredited ? (merit?.scorePercent ?? 100) : null;
    const meritLabel = accredited
      ? (merit?.meritLabel ?? getMeritLabel(fallbackScore ?? 100))
      : 'Pendiente';

    return Object.freeze({
      folio: entry.folio,
      shortTitle: entry.shortTitle,
      accredited,
      scorePercent: fallbackScore,
      meritLabel,
      resolutionSummary: merit?.resolutionSummary ?? progress?.lastSummary ?? null,
    });
  });

  const accreditedRows = caseRows.filter((row) => row.accredited);
  const accreditedCount = accreditedRows.length;
  const remainingCount = Math.max(0, totalRequired - accreditedCount);
  const allCasesAccredited = accreditedCount === totalRequired;
  const eligible = hasValidProfile && allCasesAccredited;

  const scoredValues = accreditedRows
    .map((row) => row.scorePercent)
    .filter((value): value is number => typeof value === 'number');
  const averageScore =
    scoredValues.length > 0
      ? Math.round(scoredValues.reduce((sum, val) => sum + val, 0) / scoredValues.length)
      : null;

  const missingReasons: string[] = [];
  if (!hasValidProfile) {
    missingReasons.push('Registra tu perfil de Enlace UG (nombre, correo @ugto.mx, NUE de 6 dígitos y área).');
  }
  if (!allCasesAccredited) {
    missingReasons.push(`Faltan ${remainingCount} de ${totalRequired} expedientes acreditados para habilitar la impresión oficial.`);
  }

  return Object.freeze({
    accreditedCount,
    totalRequired,
    remainingCount,
    hasValidProfile,
    allCasesAccredited,
    eligible,
    averageScore,
    certificateFolio: input.profile && hasValidProfile
      ? generateCertificateFolio(input.profile)
      : 'UG-CAP-2026-0000',
    missingReasons: Object.freeze(missingReasons),
    caseRows: Object.freeze(caseRows),
  });
}
