import type { KnowledgeBundleId } from '../domain/identifiers';
import type { SemanticVersion } from '../domain/version';
import type { InterpretiveCriterion } from './criteria';
import type { LegalReference } from './legal-references';
import type { Rule } from './rules';
import type { LegalSource } from './sources';
import type { CrossStageEvaluationRule } from './cross-stage-rules';

export type KnowledgeBundleStatus = 'DRAFT' | 'FROZEN' | 'PUBLISHED';

export interface SearchRecoveryCapability {
  readonly decisionPointId: 'mesa1-search-recovery';
  readonly actionIds: readonly string[];
  readonly conditionalEvidence: readonly { readonly documentId: string; readonly revealOnActionId: string }[];
}

export interface KnowledgeBundleInput {
  readonly crossStageRules?: readonly CrossStageEvaluationRule[];
  readonly searchRecovery?: SearchRecoveryCapability;
  readonly bundleId: KnowledgeBundleId;
  readonly version: SemanticVersion;
  readonly sources: readonly LegalSource[];
  readonly legalReferences: readonly LegalReference[];
  readonly criteria: readonly InterpretiveCriterion[];
  readonly rules: readonly Rule[];
  readonly status: KnowledgeBundleStatus;
}

export interface KnowledgeBundle extends KnowledgeBundleInput {
  readonly fingerprint: string;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, canonicalize(item)]),
    );
  }
  return value;
}

function canonicalContent(bundle: KnowledgeBundleInput | KnowledgeBundle): string {
  const content = {
    sources: [...bundle.sources].sort((left, right) => left.sourceId.localeCompare(right.sourceId)),
    legalReferences: [...bundle.legalReferences].sort((left, right) => left.referenceId.localeCompare(right.referenceId)),
    criteria: [...bundle.criteria].sort((left, right) => left.criterionId.localeCompare(right.criterionId)),
    rules: [...bundle.rules].sort((left, right) => left.ruleId.localeCompare(right.ruleId)),
    ...(bundle.crossStageRules === undefined ? {} : { crossStageRules: [...bundle.crossStageRules].sort((a, b) => a.relationId.localeCompare(b.relationId)) }),
    ...(bundle.searchRecovery === undefined ? {} : { searchRecovery: bundle.searchRecovery }),
  };
  return JSON.stringify(canonicalize(content));
}

export function calculateBundleFingerprint(bundle: KnowledgeBundleInput | KnowledgeBundle): string {
  const text = canonicalContent(bundle);
  const mask = 0xffff_ffff_ffff_ffffn;
  let hash = 0xcbf29ce484222325n;

  for (let index = 0; index < text.length; index += 1) {
    hash ^= BigInt(text.charCodeAt(index));
    hash = (hash * 0x100000001b3n) & mask;
  }

  return `fnv1a64:${hash.toString(16).padStart(16, '0')}`;
}

export function createKnowledgeBundle(input: KnowledgeBundleInput): KnowledgeBundle {
  const normalized: KnowledgeBundleInput = Object.freeze({
    ...input,
    sources: Object.freeze([...input.sources]),
    legalReferences: Object.freeze([...input.legalReferences]),
    criteria: Object.freeze([...input.criteria]),
    rules: Object.freeze([...input.rules]),
    ...(input.crossStageRules === undefined ? {} : { crossStageRules: Object.freeze(input.crossStageRules.map((relation) => Object.freeze({ ...relation, sourceCondition: Object.freeze({ ...relation.sourceCondition }), targetCondition: Object.freeze({ outcomes: Object.freeze([...relation.targetCondition.outcomes]) }), ...(relation.safeTargetCondition === undefined ? {} : { safeTargetCondition: Object.freeze({ outcomes: Object.freeze([...relation.safeTargetCondition.outcomes]) }) }) }))) }),
    ...(input.searchRecovery === undefined ? {} : { searchRecovery: Object.freeze({
      decisionPointId: input.searchRecovery.decisionPointId,
      actionIds: Object.freeze([...input.searchRecovery.actionIds]),
      conditionalEvidence: Object.freeze(input.searchRecovery.conditionalEvidence.map((evidence) => Object.freeze({ ...evidence }))),
    }) }),
  });
  return Object.freeze({ ...normalized, fingerprint: calculateBundleFingerprint(normalized) });
}
