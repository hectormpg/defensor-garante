import type { CaseDefinition, CaseValue } from './case-definition';
import type { KnowledgeBundle } from '../knowledge/bundle';
import type { KnowledgeBundleId } from '../domain/identifiers';
import type { SemanticVersion } from '../domain/version';

export interface SubmittedDecision {
  readonly decisionId: string;
  readonly value: CaseValue;
}

export interface CaseSnapshotInput {
  readonly caseDefinition: CaseDefinition;
  readonly knowledgeBundle: KnowledgeBundle;
  readonly seed: number;
  readonly startedAt: string;
  readonly syntheticValues: { readonly [key: string]: CaseValue };
  readonly optionOrder?: { readonly [decisionId: string]: readonly string[] };
  readonly decisionsSubmitted: readonly SubmittedDecision[];
}

export interface CaseSnapshot {
  readonly caseId: CaseDefinition['caseId'];
  readonly caseVersion: SemanticVersion;
  readonly caseDefinition: CaseDefinition;
  readonly bundleId: KnowledgeBundleId;
  readonly bundleVersion: SemanticVersion;
  readonly bundleFingerprint: string;
  readonly seed: number;
  readonly syntheticValues: { readonly [key: string]: CaseValue };
  readonly optionOrder?: { readonly [decisionId: string]: readonly string[] };
  readonly startedAt: string;
  readonly decisionsSubmitted: readonly SubmittedDecision[];
}

function cloneAndFreeze<T>(value: T): T {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => cloneAndFreeze(item))) as T;
  }
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).map(([key, item]) => [key, cloneAndFreeze(item)]);
    return Object.freeze(Object.fromEntries(entries)) as T;
  }
  return value;
}

function versionsMatch(left: SemanticVersion, right: SemanticVersion): boolean {
  return left.major === right.major && left.minor === right.minor && left.patch === right.patch;
}

export function createCaseSnapshot(input: CaseSnapshotInput): CaseSnapshot {
  if (!Number.isSafeInteger(input.seed) || input.seed < 0) {
    throw new TypeError('Snapshot seed must be a non-negative safe integer');
  }
  if (Number.isNaN(Date.parse(input.startedAt))) {
    throw new TypeError('startedAt must be a valid date-time');
  }
  if (
    input.caseDefinition.requiredBundleId !== input.knowledgeBundle.bundleId ||
    !versionsMatch(input.caseDefinition.requiredBundleVersion, input.knowledgeBundle.version)
  ) {
    throw new Error('Knowledge Bundle does not match the case requirement');
  }

  const caseDefinition = cloneAndFreeze(input.caseDefinition);
  return Object.freeze({
    caseId: caseDefinition.caseId,
    caseVersion: cloneAndFreeze(caseDefinition.version),
    caseDefinition,
    bundleId: input.knowledgeBundle.bundleId,
    bundleVersion: cloneAndFreeze(input.knowledgeBundle.version),
    bundleFingerprint: input.knowledgeBundle.fingerprint,
    seed: input.seed,
    syntheticValues: cloneAndFreeze(input.syntheticValues),
    ...(input.optionOrder === undefined ? {} : { optionOrder: cloneAndFreeze(input.optionOrder) }),
    startedAt: input.startedAt,
    decisionsSubmitted: cloneAndFreeze(input.decisionsSubmitted),
  });
}
