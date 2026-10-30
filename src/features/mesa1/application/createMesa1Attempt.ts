import {
  advanceMesa1Session,
  createMesa1Session,
  createMesa1SessionId,
  restoreMesa1Session,
  validateMesa1CaseDefinition,
  validateMesa1KnowledgeBundle,
  type Mesa1CaseId,
  type Mesa1KnowledgeBundle,
  type Mesa1Mode,
  type Mesa1Session,
  type Mesa1SemanticVersion,
  type Mesa1ValidatedKnowledgeBundle,
} from '../foundationAdapter';
import { buildEvaluationRoster, buildPracticeRoster, validateEvaluationEligibility } from '../domain/caseRoster';
import type { Mesa1EvaluationProfile, Mesa1CaseVariantRef } from '../domain/caseRoster';
import type { Mesa1LevelId } from '../domain/mesa1Types';
import { createMesa1CaseVariants } from '../content/caseVariants';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { evaluateMesa1CaseEvaluationEligibility } from '../domain/evaluationCaseEligibility';

export interface Mesa1CaseVersion {
  readonly variantId: string;
  readonly caseId: Mesa1CaseId;
  readonly version: Mesa1SemanticVersion;
}

export interface Mesa1Attempt {
  readonly attemptId: string;
  readonly levelId: Mesa1LevelId;
  readonly mode: Mesa1Mode;
  readonly seed: number;
  readonly startedAt: string;
  readonly bundle: Mesa1ValidatedKnowledgeBundle;
  readonly bundleFingerprint: string;
  readonly profile: Mesa1EvaluationProfile;
  readonly caseCatalog: readonly Mesa1CaseVariant[];
  readonly roster: readonly Mesa1CaseVariant[];
  readonly caseVersions: readonly Mesa1CaseVersion[];
  readonly session: Mesa1Session;
}

export interface CreateMesa1AttemptInput {
  readonly mode: Mesa1Mode;
  readonly levelId: Mesa1LevelId;
  readonly seed: number;
  readonly bundle: Mesa1KnowledgeBundle;
  readonly profile: Mesa1EvaluationProfile;
  readonly caseVariants?: readonly Mesa1CaseVariant[];
  readonly startedAt?: string;
}

function deepFreeze<T>(value: T): T {
  if (Array.isArray(value)) return Object.freeze(value.map(deepFreeze)) as T;
  if (typeof value === 'object' && value !== null) {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, deepFreeze(item)]))) as T;
  }
  return value;
}

function matchesVariant(left: Mesa1CaseVariantRef, right: Mesa1CaseVariantRef): boolean {
  return left.familyId === right.familyId && left.variantId === right.variantId;
}

function assertSearchRecoveryContentMatchesBundle(variant: Mesa1CaseVariant, bundle: Mesa1ValidatedKnowledgeBundle): void {
  const authoredActions = variant.options.searchRecoveryActions;
  const recovery = bundle.searchRecovery;
  const evaluationCandidate = variant.evaluationEligible && variant.expectedDecisions !== undefined;
  if (authoredActions?.length && !recovery) throw new TypeError(`Mesa 1 variant ${variant.variantId} declares Recovery actions without bundle capability`);
  if (evaluationCandidate && recovery && !authoredActions?.length) throw new TypeError(`Mesa 1 variant ${variant.variantId} is missing its bundle Recovery action catalog`);
  if (!authoredActions?.length || !recovery) return;

  const actionIds = authoredActions.map(({ id }) => id);
  if (new Set(actionIds).size !== actionIds.length || actionIds.length !== recovery.actionIds.length ||
      recovery.actionIds.some((id) => !actionIds.includes(id))) {
    throw new TypeError(`Mesa 1 variant ${variant.variantId} Recovery action catalog does not match its frozen bundle`);
  }
  if (variant.expectedDecisions?.searchRecoveryAction && !actionIds.includes(variant.expectedDecisions.searchRecoveryAction)) {
    throw new TypeError(`Mesa 1 variant ${variant.variantId} expected Recovery action is not in its catalog`);
  }
  for (const { documentId } of recovery.conditionalEvidence) {
    if (!variant.caseDefinition.documents.some((document) => document.documentId === documentId)) {
      throw new TypeError(`Mesa 1 variant ${variant.variantId} conditional evidence document ${documentId} is not in its case`);
    }
  }
}

function variantForRef(ref: Mesa1CaseVariantRef, catalog: readonly Mesa1CaseVariant[]): Mesa1CaseVariant {
  const variant = catalog.find((candidate) => matchesVariant(candidate, ref));
  if (!variant) throw new Error(`Selected variant ${ref.variantId} disappeared from the case catalog`);
  return variant;
}

function createAttemptId(input: CreateMesa1AttemptInput, bundle: Mesa1ValidatedKnowledgeBundle, startedAt: string): string {
  return [
    'mesa1',
    input.levelId,
    input.mode,
    input.seed,
    input.profile.profileId.replace(/\s+/gu, '-'),
    bundle.fingerprint.slice(-12),
    startedAt.replace(/[^0-9A-Za-z]/gu, ''),
  ].join(':');
}

export function createMesa1Attempt(input: CreateMesa1AttemptInput): Mesa1Attempt {
  const bundle = validateMesa1KnowledgeBundle(input.bundle);
  const startedAt = input.startedAt ?? new Date().toISOString();
  if (Number.isNaN(Date.parse(startedAt))) throw new TypeError('Mesa 1 attempt startedAt must be valid');

  const catalog = Object.freeze([...(input.caseVariants ?? createMesa1CaseVariants(bundle))]);
  for (const variant of catalog) {
    const caseValidation = validateMesa1CaseDefinition(variant.caseDefinition, bundle);
    if (!caseValidation.valid) {
      throw new TypeError(`Mesa 1 variant ${variant.variantId} is invalid: ${caseValidation.errors.join('; ')}`);
    }
    if (variant.caseDefinition.evaluationEligibility !== variant.evaluationEligible) {
      throw new TypeError(`Mesa 1 variant ${variant.variantId} eligibility does not match its CaseDefinition`);
    }
    if ((variant.contentStatus === 'APPROVED_FOR_EVALUATION') !== variant.evaluationEligible) {
      throw new TypeError(`Mesa 1 variant ${variant.variantId} content status does not match its eligibility`);
    }
    if (variant.caseDefinition.applicableRuleIds.length !== variant.ruleIds.length ||
      variant.caseDefinition.applicableRuleIds.some((ruleId, index) => ruleId !== variant.ruleIds[index])) {
      throw new TypeError(`Mesa 1 variant ${variant.variantId} rule IDs do not match its CaseDefinition`);
    }
    assertSearchRecoveryContentMatchesBundle(variant, bundle);
  }

  const needsStructuredGate = bundle.sources.some((source) => source.kind === 'INSTITUTIONAL_PROCESS' || source.kind === 'LAW');
  const canonicalEvaluationCatalog = needsStructuredGate ? createMesa1CaseVariants(bundle) : [];
  const rosterRefs = input.mode === 'EVALUATION'
    ? buildEvaluationRoster(
      input.profile,
      input.seed,
      catalog.filter((variant) => validateEvaluationEligibility(variant, bundle).valid &&
        (!(needsStructuredGate || 'expectedDecisions' in variant) || evaluateMesa1CaseEvaluationEligibility(variant, bundle, input.seed).eligible) &&
        (!needsStructuredGate || canonicalEvaluationCatalog.some((canonical) => matchesVariant(canonical, variant) && JSON.stringify(canonical) === JSON.stringify(variant)))),
    )
    : buildPracticeRoster(
      input.profile,
      input.seed,
      catalog.filter((variant) => variant.caseDefinition.practiceEligibility),
    );
  const roster = Object.freeze(rosterRefs.map((ref) => deepFreeze(variantForRef(ref, catalog))));
  const attemptId = createAttemptId(input, bundle, startedAt);
  const session = advanceMesa1Session(createMesa1Session(createMesa1SessionId(attemptId), input.mode), 'START');
  const caseVersions = Object.freeze(roster.map(({ variantId, caseDefinition }) => Object.freeze({
    variantId,
    caseId: caseDefinition.caseId,
    version: caseDefinition.version,
  })));

  return Object.freeze({
    attemptId,
    levelId: input.levelId,
    mode: input.mode,
    seed: input.seed,
    startedAt,
    bundle,
    bundleFingerprint: bundle.fingerprint,
    profile: deepFreeze(input.profile),
    caseCatalog: Object.freeze(catalog.map((variant) => deepFreeze(variant))),
    roster,
    caseVersions,
    session,
  });
}

export function serializeMesa1Attempt(attempt: Mesa1Attempt): string {
  return JSON.stringify(attempt);
}

export function restoreMesa1Attempt(serialized: string): Mesa1Attempt {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (cause) {
    throw new TypeError('Serialized Mesa 1 attempt is not valid JSON', { cause });
  }
  if (typeof parsed !== 'object' || parsed === null) throw new TypeError('Serialized Mesa 1 attempt must be an object');
  const candidate = parsed as Partial<Mesa1Attempt>;
  if (!['PRACTICE', 'EVALUATION'].includes(candidate.mode ?? '') ||
    !['UT_FOUNDATIONS', 'UT_APPLICATION'].includes(candidate.levelId ?? '') ||
    !Number.isSafeInteger(candidate.seed) ||
    typeof candidate.startedAt !== 'string' ||
    typeof candidate.bundleFingerprint !== 'string' ||
    !Array.isArray(candidate.caseCatalog) ||
    !Array.isArray(candidate.roster) ||
    !Array.isArray(candidate.caseVersions) ||
    typeof candidate.profile !== 'object' || candidate.profile === null ||
    typeof candidate.bundle !== 'object' || candidate.bundle === null) {
    throw new TypeError('Serialized Mesa 1 attempt has an invalid shape');
  }

  const restoredBundle = validateMesa1KnowledgeBundle(candidate.bundle as Mesa1KnowledgeBundle);
  let restoredCatalog = candidate.caseCatalog as Mesa1CaseVariant[];
  if (restoredBundle.sources.some((source) => source.kind === 'INSTITUTIONAL_PROCESS')) {
    const canonical = createMesa1CaseVariants(restoredBundle);
    restoredCatalog = restoredCatalog.map((entry) => {
      const found = canonical.find((item) => matchesVariant(item, entry));
      if (!found || JSON.stringify(found) !== JSON.stringify(entry)) throw new Error(`Serialized case ${entry.variantId} does not match the frozen canonical case`);
      return found;
    });
  }
  const restored = createMesa1Attempt({
    mode: candidate.mode as Mesa1Mode,
    levelId: candidate.levelId as Mesa1LevelId,
    seed: candidate.seed as number,
    bundle: restoredBundle,
    profile: candidate.profile as Mesa1EvaluationProfile,
    caseVariants: restoredCatalog,
    startedAt: candidate.startedAt,
  });
  if (restored.attemptId !== candidate.attemptId ||
    restored.bundleFingerprint !== candidate.bundleFingerprint ||
    JSON.stringify(restored.roster) !== JSON.stringify(candidate.roster) ||
    JSON.stringify(restored.caseVersions) !== JSON.stringify(candidate.caseVersions)) {
    throw new Error('Serialized Mesa 1 attempt does not match its frozen seed, bundle or roster');
  }

  const session = candidate.session === undefined
    ? restored.session
    : restoreMesa1Session(JSON.stringify(candidate.session));
  if (session.sessionId !== restored.session.sessionId || session.mode !== restored.mode) {
    throw new Error("Serialized Mesa 1 session does not match its attempt");
  }
  return Object.freeze({ ...restored, session });
}

