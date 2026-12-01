import type { RedactionMarkerType, SemanticClassification, SemanticRegion } from './semanticRegion';

export const MAX_RESERVATION_INITIAL_YEARS = 5;
export const MAX_RESERVATION_EXTENSION_YEARS = 5;

export interface PlayerRedactionMark {
  readonly fieldId: string;
  readonly markerType: RedactionMarkerType;
  readonly tag?: string;
  readonly reservationYears?: number;
  readonly extensionYears?: number;
}

export type RedactionFindingKind =
  | 'HIT_PROTECTED'
  | 'HIT_PUBLIC_KEPT'
  | 'UNDER_REDACTION'
  | 'OVER_REDACTION'
  | 'WRONG_MARKER_TYPE'
  | 'INVALID_TEMPORALITY';

export interface RegionEvaluationFinding {
  readonly regionId: string;
  readonly fieldId: string;
  readonly label: string;
  readonly classification: SemanticClassification;
  readonly expectedMarker: RedactionMarkerType | null;
  readonly appliedMarker: RedactionMarkerType | null;
  readonly kind: RedactionFindingKind;
  readonly legalBasis: string;
  readonly detail: string;
}

export interface RedactionEvaluationResult {
  readonly documentId: string;
  readonly totalRegions: number;
  readonly hits: number;
  readonly underRedactions: number;
  readonly overRedactions: number;
  readonly markerMismatches: number;
  readonly invalidTemporalityCount: number;
  readonly accuracyPercent: number;
  readonly score: number;
  readonly hasPersonalDataLeak: boolean;
  readonly hasPublicObligationHidden: boolean;
  readonly findings: readonly RegionEvaluationFinding[];
  readonly evaluationFingerprint: string;
}

function isValidTemporalityForReservation(mark: PlayerRedactionMark): boolean {
  const initial = mark.reservationYears;
  const extension = mark.extensionYears ?? 0;
  if (typeof initial !== 'number' || !Number.isInteger(initial)) return false;
  if (initial < 1 || initial > MAX_RESERVATION_INITIAL_YEARS) return false;
  if (typeof extension !== 'number' || !Number.isInteger(extension)) return false;
  if (extension < 0 || extension > MAX_RESERVATION_EXTENSION_YEARS) return false;
  return true;
}

function hasForbiddenTemporalityForConfidentiality(mark: PlayerRedactionMark): boolean {
  return (mark.reservationYears !== undefined && mark.reservationYears > 0) ||
    (mark.extensionYears !== undefined && mark.extensionYears > 0);
}

function buildFinding(
  region: SemanticRegion,
  mark: PlayerRedactionMark | undefined,
): RegionEvaluationFinding {
  const appliedMarker = mark?.markerType ?? null;

  if (region.classification === 'PUBLIC_OBLIGATION') {
    if (!mark) {
      return Object.freeze({
        regionId: region.regionId,
        fieldId: region.fieldId,
        label: region.label,
        classification: region.classification,
        expectedMarker: null,
        appliedMarker: null,
        kind: 'HIT_PUBLIC_KEPT',
        legalBasis: region.legalBasis,
        detail: 'Obligación de transparencia conservada visible correctamente.',
      });
    }
    return Object.freeze({
      regionId: region.regionId,
      fieldId: region.fieldId,
      label: region.label,
      classification: region.classification,
      expectedMarker: null,
      appliedMarker,
      kind: 'OVER_REDACTION',
      legalBasis: region.legalBasis,
      detail: 'Sobretestado: se ocultó información que constituye obligación de transparencia.',
    });
  }

  if (!mark) {
    return Object.freeze({
      regionId: region.regionId,
      fieldId: region.fieldId,
      label: region.label,
      classification: region.classification,
      expectedMarker: region.expectedMarker,
      appliedMarker: null,
      kind: 'UNDER_REDACTION',
      legalBasis: region.legalBasis,
      detail: region.classification === 'CONFIDENTIAL_PERSONAL_DATA'
        ? 'Subtestado: fuga de datos personales confidenciales sin testar.'
        : 'Subtestado: información reservable dejada sin protección.',
    });
  }

  if (region.classification === 'CONFIDENTIAL_PERSONAL_DATA') {
    if (mark.markerType !== 'BLACK_CONFIDENTIAL') {
      return Object.freeze({
        regionId: region.regionId,
        fieldId: region.fieldId,
        label: region.label,
        classification: region.classification,
        expectedMarker: 'BLACK_CONFIDENTIAL',
        appliedMarker,
        kind: 'WRONG_MARKER_TYPE',
        legalBasis: region.legalBasis,
        detail: 'Plumón incorrecto: los datos personales confidenciales requieren Plumón Negro y no están sujetos a reserva temporal.',
      });
    }
    if (hasForbiddenTemporalityForConfidentiality(mark)) {
      return Object.freeze({
        regionId: region.regionId,
        fieldId: region.fieldId,
        label: region.label,
        classification: region.classification,
        expectedMarker: 'BLACK_CONFIDENTIAL',
        appliedMarker,
        kind: 'INVALID_TEMPORALITY',
        legalBasis: region.legalBasis,
        detail: 'Temporalidad inválida: la confidencialidad de datos personales no tiene plazo de reserva.',
      });
    }
    return Object.freeze({
      regionId: region.regionId,
      fieldId: region.fieldId,
      label: region.label,
      classification: region.classification,
      expectedMarker: 'BLACK_CONFIDENTIAL',
      appliedMarker,
      kind: 'HIT_PROTECTED',
      legalBasis: region.legalBasis,
      detail: 'Dato personal protegido correctamente con Plumón Negro (confidencial sin temporalidad).',
    });
  }

  // RESERVED_CANDIDATE
  if (mark.markerType !== 'AMBER_RESERVED') {
    return Object.freeze({
      regionId: region.regionId,
      fieldId: region.fieldId,
      label: region.label,
      classification: region.classification,
      expectedMarker: 'AMBER_RESERVED',
      appliedMarker,
      kind: 'WRONG_MARKER_TYPE',
      legalBasis: region.legalBasis,
      detail: 'Plumón incorrecto: la información reservada requiere Plumón Ámbar con temporalidad definida.',
    });
  }
  if (!isValidTemporalityForReservation(mark)) {
    return Object.freeze({
      regionId: region.regionId,
      fieldId: region.fieldId,
      label: region.label,
      classification: region.classification,
      expectedMarker: 'AMBER_RESERVED',
      appliedMarker,
      kind: 'INVALID_TEMPORALITY',
      legalBasis: region.legalBasis,
      detail: 'Temporalidad inválida: la reserva admite máximo 5 años ordinarios + prórroga excepcional de hasta 5 años.',
    });
  }
  return Object.freeze({
    regionId: region.regionId,
    fieldId: region.fieldId,
    label: region.label,
    classification: region.classification,
    expectedMarker: 'AMBER_RESERVED',
    appliedMarker,
    kind: 'HIT_PROTECTED',
    legalBasis: region.legalBasis,
    detail: `Información reservada correctamente (${mark.reservationYears} años${mark.extensionYears ? ` + ${mark.extensionYears} prórroga` : ''}).`,
  });
}

function computeFingerprint(documentId: string, findings: readonly RegionEvaluationFinding[]): string {
  const payload = findings.map((item) => `${item.fieldId}:${item.kind}:${item.appliedMarker ?? 'NONE'}`).join('|');
  let hash = 2166136261;
  const full = `${documentId}::${payload}`;
  for (let index = 0; index < full.length; index += 1) {
    hash ^= full.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `m2r-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function evaluateRedactions(
  documentId: string,
  regions: readonly SemanticRegion[],
  marks: readonly PlayerRedactionMark[],
): RedactionEvaluationResult {
  if (!regions.length) {
    throw new TypeError(`Cannot evaluate redactions for ${documentId} without semantic regions`);
  }

  const markByField = new Map<string, PlayerRedactionMark>();
  for (const mark of marks) {
    markByField.set(mark.fieldId, Object.freeze({ ...mark }));
  }

  const findings = Object.freeze(
    regions.map((region) => buildFinding(region, markByField.get(region.fieldId))),
  );

  const hits = findings.filter((item) => item.kind === 'HIT_PROTECTED' || item.kind === 'HIT_PUBLIC_KEPT').length;
  const underRedactions = findings.filter((item) => item.kind === 'UNDER_REDACTION').length;
  const overRedactions = findings.filter((item) => item.kind === 'OVER_REDACTION').length;
  const markerMismatches = findings.filter((item) => item.kind === 'WRONG_MARKER_TYPE').length;
  const invalidTemporalityCount = findings.filter((item) => item.kind === 'INVALID_TEMPORALITY').length;
  const hasPersonalDataLeak = findings.some(
    (item) => item.classification === 'CONFIDENTIAL_PERSONAL_DATA' && item.kind === 'UNDER_REDACTION',
  );
  const hasPublicObligationHidden = overRedactions > 0;

  const accuracyPercent = Math.round((hits / regions.length) * 100);
  // Deterministic scoring: hits contribute base proportion; personal-data leaks carry stricter penalty than marker/over-redaction errors.
  const baseUnit = 100 / regions.length;
  const penalty =
    underRedactions * (baseUnit * 1.15) +
    overRedactions * baseUnit +
    markerMismatches * (baseUnit * 0.6) +
    invalidTemporalityCount * (baseUnit * 0.6);
  const score = Math.max(0, Math.min(100, Math.round(100 - penalty)));

  return Object.freeze({
    documentId,
    totalRegions: regions.length,
    hits,
    underRedactions,
    overRedactions,
    markerMismatches,
    invalidTemporalityCount,
    accuracyPercent,
    score,
    hasPersonalDataLeak,
    hasPublicObligationHidden,
    findings,
    evaluationFingerprint: computeFingerprint(documentId, findings),
  });
}
