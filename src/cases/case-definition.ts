import type {
  CaseId,
  CompetencyId,
  KnowledgeBundleId,
  RuleId,
} from '../domain/identifiers';
import type { SemanticVersion } from '../domain/version';

export type CaseDifficulty = 'INTRODUCTORY' | 'INTERMEDIATE' | 'ADVANCED';

export type CaseValue =
  | null
  | boolean
  | number
  | string
  | readonly CaseValue[]
  | { readonly [key: string]: CaseValue };

export interface SyntheticActor {
  readonly actorId: string;
  readonly displayName: string;
  readonly role: string;
}

export interface CaseDocument {
  readonly documentId: string;
  readonly title: string;
  readonly content: string;
}

export interface CaseDecisionPoint {
  readonly decisionId: string;
  readonly prompt: string;
  readonly allowedValues: readonly string[];
}

export interface CaseDefinition {
  readonly caseId: CaseId;
  readonly version: SemanticVersion;
  readonly family: string;
  readonly difficulty: CaseDifficulty;
  readonly title: string;
  readonly narrative: string;
  readonly syntheticActors: readonly SyntheticActor[];
  readonly documents: readonly CaseDocument[];
  readonly facts: { readonly [key: string]: CaseValue };
  readonly requiredBundleId: KnowledgeBundleId;
  readonly requiredBundleVersion: SemanticVersion;
  readonly decisions: readonly CaseDecisionPoint[];
  readonly applicableRuleIds: readonly RuleId[];
  readonly competencyIds: readonly CompetencyId[];
  readonly practiceEligibility: boolean;
  readonly evaluationEligibility: boolean;
}
