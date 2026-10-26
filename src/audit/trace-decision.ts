import type { Decision } from '../domain/decisions';
import type { KnowledgeBundle } from '../knowledge/bundle';
import type { InterpretiveCriterion } from '../knowledge/criteria';
import type { LegalReference } from '../knowledge/legal-references';
import type { Rule } from '../knowledge/rules';
import type { LegalSource } from '../knowledge/sources';
import type { RuleEvaluation } from '../engine/rule-evaluator';

export interface CriterionTrace {
  readonly criterionId: InterpretiveCriterion['criterionId'];
  readonly title: string;
  readonly status: InterpretiveCriterion['status'];
  readonly historicalBasis: string;
  readonly currentComplementaryBasis?: string;
}

export interface SourceTrace {
  readonly sourceId: LegalSource['sourceId'];
  readonly title: string;
  readonly jurisdiction: string;
  readonly status: LegalSource['status'];
  readonly officialLocator: string;
}

export interface ReferenceTrace {
  readonly referenceId: LegalReference['referenceId'];
  readonly locator: string;
  readonly proposition: string;
  readonly status: LegalReference['status'];
  readonly source: SourceTrace;
}

export interface DecisionTrace {
  readonly decisionId: Decision['decisionId'];
  readonly caseId: Decision['caseId'];
  readonly ruleId: Rule['ruleId'];
  readonly outcome: RuleEvaluation['outcome'];
  readonly criteria: readonly CriterionTrace[];
  readonly references: readonly ReferenceTrace[];
}

export function traceDecision(
  decision: Decision,
  rule: Rule,
  bundle: KnowledgeBundle,
  evaluation: RuleEvaluation,
): DecisionTrace {
  const criteria = rule.criterionIds.map((criterionId): CriterionTrace => {
    const criterion = bundle.criteria.find((candidate) => candidate.criterionId === criterionId);
    if (!criterion) {
      throw new Error(`Rule ${rule.ruleId} references missing criterion ${criterionId}`);
    }
    return Object.freeze({
      criterionId: criterion.criterionId,
      title: criterion.title,
      status: criterion.status,
      historicalBasis: criterion.historicalBasis,
      ...(criterion.currentComplementaryBasis === undefined
        ? {}
        : { currentComplementaryBasis: criterion.currentComplementaryBasis }),
    });
  });

  const references = rule.legalReferenceIds.map((referenceId): ReferenceTrace => {
    const reference = bundle.legalReferences.find((candidate) => candidate.referenceId === referenceId);
    if (!reference) {
      throw new Error(`Rule ${rule.ruleId} references missing legal reference ${referenceId}`);
    }
    const source = bundle.sources.find((candidate) => candidate.sourceId === reference.sourceId);
    if (!source) {
      throw new Error(`Legal reference ${reference.referenceId} points to missing source ${reference.sourceId}`);
    }
    return Object.freeze({
      referenceId: reference.referenceId,
      locator: reference.locator,
      proposition: reference.proposition,
      status: reference.status,
      source: Object.freeze({
        sourceId: source.sourceId,
        title: source.title,
        jurisdiction: source.jurisdiction,
        status: source.status,
        officialLocator: source.officialLocator,
      }),
    });
  });

  return Object.freeze({
    decisionId: decision.decisionId,
    caseId: decision.caseId,
    ruleId: rule.ruleId,
    outcome: evaluation.outcome,
    criteria: Object.freeze(criteria),
    references: Object.freeze(references),
  });
}
