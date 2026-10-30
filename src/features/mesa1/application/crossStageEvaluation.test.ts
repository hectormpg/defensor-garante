import { describe, expect, it } from 'vitest';
import { createFoundationalScholarshipKnowledgeBundle } from '../content/foundationalScholarshipKnowledgeBundle';
import { createMesa1FoundationalScholarshipVariant } from '../content/foundationalScholarshipCase';
import { evaluateFoundationalScholarshipEligibility } from '../domain/foundationalScholarshipEligibility';
import { createCaseSnapshot } from '../../../cases/case-snapshot';
import { createDecision, type DecisionValue } from '../../../domain/decisions';
import { createSession, transitionSession } from '../../../domain/session';
import { createSessionId } from '../../../domain/identifiers';
import { evaluateSession } from '../../../engine/evaluate-session';
import { createEvaluationRecord, validateEvaluationRecord } from '../../../persistence/evaluation-record';
import { recordDecisionSubmitted, type AuditEvent } from '../../../audit/audit-event';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import { validateKnowledgeBundle } from '../../../knowledge/validate-bundle';

function prepare(searchWrong: boolean, responseWrong: boolean, independent = false) {
  const bundle = createFoundationalScholarshipKnowledgeBundle();
  const variant = createMesa1FoundationalScholarshipVariant(bundle);
  const values: Record<string, DecisionValue> = {
    'mesa1-request-triage': { requestedInformationIds: variant.expectedDecisions!.requestedInformationIds!, clarificationAssessment: 'REQUEST_SUFFICIENT', competence: 'FULL', alreadyPublic: 'PARTIAL' },
    'mesa1-area-routing': { selectedAreaIds: variant.expectedDecisions!.routing! },
    'mesa1-search-assessment': searchWrong ? independent ? { assessment: 'UNCLEAR', searchGapIds: ['UNLISTED_REPOSITORY'], requestedAction: 'CLARIFY_SEARCH_RECORD' } : { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' } : { assessment: 'INSUFFICIENT', searchGapIds: ['MISSING_METHOD', 'UNVERIFIED_PERIOD'], requestedAction: 'REQUEST_ADDITIONAL_SEARCH' },
    'mesa1-response-outcome': responseWrong ? { outcome: 'RESPOND_DIRECTLY', targetLevel: 'MESA1' } : { outcome: 'REQUEST_ADDITIONAL_SEARCH', targetLevel: 'MESA1' },
  };
  const decisions = Object.entries(values).map(([point, selectedValue]) => createDecision({ decisionId: point, caseId: variant.caseDefinition.caseId, decisionPointId: point, decisionType: 'CLASSIFICATION', selectedValue, timestamp: '2026-10-30T12:00:00.000Z', submissionState: 'SUBMITTED' }));
  let session = createSession(createSessionId('cross-stage-test'), 'EVALUATION');
  for (const event of ['START', 'SUBMIT', 'LOCK', 'VIEW_RESULTS', 'COMPLETE'] as const) session = transitionSession(session, event);
  const snapshot = createCaseSnapshot({ caseDefinition: variant.caseDefinition, knowledgeBundle: bundle, seed: 381, startedAt: '2026-10-30T11:00:00.000Z', syntheticValues: {}, decisionsSubmitted: [] });
  const input = { snapshot, session, decisions, bundle, completedAt: '2026-10-30T12:00:00.000Z' };
  return { input, evaluation: evaluateSession(input)! };
}
const run = (search: boolean, response: boolean, independent = false) => prepare(search, response, independent).evaluation;

describe('authored Search → Response causal evaluation', () => {
  it.each([
    ['A', false, false, 0, 0],
    ['B', true, true, 2, 1],
    ['C', true, false, 1, 1],
    ['D', false, true, 1, 1],
  ] as const)('%s preserves raw observations and counts only effective causal penalties', (_, search, response, raw, effective) => {
    const result = run(search, response);
    expect(result.rawFindings).toHaveLength(raw);
    expect(result.effectiveFindings).toHaveLength(effective);
    expect(result.effectiveFindings!.map(({ ruleId }) => ruleId)).toEqual(search ? ['scholarship-search'] : response ? ['scholarship-response'] : []);
    if (!search && !response) expect(result.globalScore).toBe(100);
    expect(result.scoreEffects.filter(({ penalty }) => penalty > 0)).toHaveLength(effective);
    expect(result.causalResolutions).toHaveLength(search && response ? 1 : 0);
  });
  it('retains the propagated evidence, group and rule, while independent errors both affect scoring', () => {
    const causal = run(true, true);
    const independent = run(true, true, true);
    expect(causal.causalResolutions![0]).toMatchObject({ relationId: 'UNRESOLVED_SEARCH_GAP_TO_PREMATURE_RESPONSE', penaltyGroupId: 'FOUNDATIONAL_SEARCH_COMPLETENESS', primaryRuleId: 'scholarship-search', propagatedRuleId: 'scholarship-response' });
    expect(causal.rawFindings!.map(({ ruleId }) => ruleId)).toContain('scholarship-response');
    expect(causal.effectiveFindings!.map(({ ruleId }) => ruleId)).not.toContain('scholarship-response');
    expect(causal.globalScore).toBeGreaterThan(independent.globalScore);
    expect(independent.effectiveFindings).toHaveLength(2);
    expect(independent.causalResolutions).toEqual([]);
    expect(causal.rawCompetencyProfile!.find(({ competencyId }) => competencyId === 'C3')?.assessedDecisions).toBe(3);
    expect(causal.globalScore).toBe(67);
    expect(independent.globalScore).toBe(50);
  });
  it('validates a successor bundle and removes only the supported capability blocker', () => {
    const bundle = createFoundationalScholarshipKnowledgeBundle();
    expect(bundle.version).toEqual({ major: 1, minor: 1, patch: 0 });
    const readiness = evaluateFoundationalScholarshipEligibility(createMesa1FoundationalScholarshipVariant(bundle), bundle, 381);
    expect(readiness.contentEligible).toBe(true);
    expect(readiness.evaluationReady).toBe(true);
    expect(readiness.evaluationBlockers).toEqual([]);
    expect(createMesa1FoundationalScholarshipVariant(bundle).evaluationEligible).toBe(false);
    const historical = createFoundationalScholarshipKnowledgeBundle('1.0.0');
    expect(historical.crossStageRules).toBeUndefined();
    expect(historical.fingerprint).not.toBe(bundle.fingerprint);
    expect(evaluateFoundationalScholarshipEligibility(createMesa1FoundationalScholarshipVariant(historical), historical, 381).evaluationReady).toBe(false);
  });
  it('persists causal resolution, both diagnostic signals and effective scoring in the awarded result', () => {
    const { input, evaluation } = prepare(true, true);
    let locked = createSession(input.session.sessionId, 'EVALUATION');
    for (const event of ['START', 'SUBMIT', 'LOCK'] as const) locked = transitionSession(locked, event);
    const auditTrail = input.decisions.reduce<readonly AuditEvent[]>((trail, decision) => recordDecisionSubmitted(trail, locked.sessionId, decision, input.completedAt), []);
    const record = createEvaluationRecord({ session: locked, snapshot: input.snapshot, bundle: input.bundle, decisions: input.decisions, auditTrail, submittedAt: input.completedAt, evaluatorVersion: 'mesa1-evaluator-v2', awardedResult: evaluation });
    const restored = validateEvaluationRecord(JSON.parse(JSON.stringify(record)));
    expect(restored.awardedResult).toEqual(evaluation);
    expect(restored.awardedResult.rawFindings).toHaveLength(2);
    expect(restored.awardedResult.effectiveFindings).toHaveLength(1);
    expect(restored.awardedResult.causalResolutions![0].propagatedRole).toBe('PROPAGATED');
    const { rawFindings: _raw, ...missingAudit } = evaluation;
    expect(() => createEvaluationRecord({ ...record, awardedResult: missingAudit })).toThrow();
  });
  it('validates relation references and includes the relation in the bundle fingerprint', () => {
    const bundle = createFoundationalScholarshipKnowledgeBundle();
    const relation = bundle.crossStageRules![0];
    for (const id of [relation.primaryRuleId, relation.propagatedRuleId]) {
      const rule = bundle.rules.find(({ ruleId }) => ruleId === id)!;
      expect(rule.legalReferenceIds.map((ref) => bundle.legalReferences.find(({ referenceId }) => referenceId === ref)?.locator)).toContain('Artículo 126');
    }
    const invalid = createKnowledgeBundle({ ...bundle, crossStageRules: [{ ...relation, primaryRuleId: 'missing-rule' as typeof relation.primaryRuleId }] });
    expect(validateKnowledgeBundle(invalid).valid).toBe(false);
    expect(invalid.fingerprint).not.toBe(bundle.fingerprint);
  });
});
