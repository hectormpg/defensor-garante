export const SEMANTIC_CLASSIFICATIONS = [
  'PUBLIC_OBLIGATION',
  'CONFIDENTIAL_PERSONAL_DATA',
  'RESERVED_CANDIDATE',
] as const;

export type SemanticClassification = (typeof SEMANTIC_CLASSIFICATIONS)[number];

export type RedactionMarkerType = 'BLACK_CONFIDENTIAL' | 'AMBER_RESERVED';

export type DocumentFieldSection = 'PERSON' | 'PAY' | 'TOTAL' | 'SIGNATURE';

export interface CleanDocumentField {
  readonly fieldId: string;
  readonly label: string;
  readonly value: string;
  readonly kind: 'text' | 'image';
  readonly section: DocumentFieldSection;
}

/**
 * Clean document render model passed to Mesa 2 UI components.
 * Deliberately excludes all juridical metadata (classification, legalBasis, overRedactionIfHidden).
 */
export interface CleanDocumentRenderModel {
  readonly documentId: string;
  readonly folio: string;
  readonly institution: string;
  readonly department: string;
  readonly title: string;
  readonly subtitle: string;
  readonly period: string;
  readonly regime: string;
  readonly fields: readonly CleanDocumentField[];
}

/**
 * Invisible semantic region evaluated strictly inside Mesa 2 deterministic domain/scoring.
 * Never passed to React viewer props or DOM attributes.
 */
export interface SemanticRegion {
  readonly regionId: string;
  readonly documentId: string;
  readonly fieldId: string;
  readonly label: string;
  readonly classification: SemanticClassification;
  readonly legalBasis: string;
  readonly expectedMarker: RedactionMarkerType | null;
  readonly overRedactionIfHidden: boolean;
  readonly expectedRedactionTag: string | null;
}

export function createSemanticRegion(region: Omit<SemanticRegion, 'expectedMarker' | 'overRedactionIfHidden'>): SemanticRegion {
  if (!region.regionId.trim() || !region.documentId.trim() || !region.fieldId.trim()) {
    throw new TypeError('SemanticRegion identifiers must not be empty');
  }
  if (!region.legalBasis.trim()) {
    throw new TypeError(`SemanticRegion ${region.regionId} must include a normative legalBasis`);
  }

  const expectedMarker: RedactionMarkerType | null =
    region.classification === 'CONFIDENTIAL_PERSONAL_DATA'
      ? 'BLACK_CONFIDENTIAL'
      : region.classification === 'RESERVED_CANDIDATE'
        ? 'AMBER_RESERVED'
        : null;

  const overRedactionIfHidden = region.classification === 'PUBLIC_OBLIGATION';

  if (expectedMarker !== null && (!region.expectedRedactionTag || !region.expectedRedactionTag.trim())) {
    throw new TypeError(`Protected SemanticRegion ${region.regionId} must specify expectedRedactionTag`);
  }

  return Object.freeze({
    ...region,
    expectedMarker,
    overRedactionIfHidden,
    expectedRedactionTag: expectedMarker === null ? null : region.expectedRedactionTag,
  });
}

export function buildCleanDocumentRenderModel(input: {
  readonly documentId: string;
  readonly folio: string;
  readonly institution: string;
  readonly department: string;
  readonly title: string;
  readonly subtitle: string;
  readonly period: string;
  readonly regime: string;
  readonly fields: readonly CleanDocumentField[];
}): CleanDocumentRenderModel {
  const cleanFields = Object.freeze(
    input.fields.map((field) =>
      Object.freeze({
        fieldId: field.fieldId,
        label: field.label,
        value: field.value,
        kind: field.kind,
        section: field.section,
      }),
    ),
  );

  return Object.freeze({
    documentId: input.documentId,
    folio: input.folio,
    institution: input.institution,
    department: input.department,
    title: input.title,
    subtitle: input.subtitle,
    period: input.period,
    regime: input.regime,
    fields: cleanFields,
  });
}
