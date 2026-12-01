import { describe, expect, it } from 'vitest';
import { createCaseSnapshot } from '../../../cases/case-snapshot';
import { createDecision } from '../../../domain/decisions';
import { createSession, transitionSession } from '../../../domain/session';
import { createSessionId } from '../../../domain/identifiers';
import { evaluateSession } from '../../../engine/evaluate-session';
import { createTriplexWorksKnowledgeBundle } from '../content/triplexWorksKnowledgeBundle';
import { createMesa1TriplexWorksVariant } from '../content/triplexWorksCase';

interface Path {
  readonly searchAssessment?: 'SUFFICIENT' | 'INSUFFICIENT';
  readonly recoveryAction?: string;
  readonly response?: 'RESPOND_DIRECTLY' | 'REQUEST_ADDITIONAL_SEARCH';
  readonly wrongReception?: boolean;
}

function evaluatePath(path: Path = {}, evaluatorVersion: 'mesa1-evaluator-v2' | 'mesa1-evaluator-v3' = 'mesa1-evaluator-v3') {
  const bundle = createTriplexWorksKnowledgeBundle();
  const variant = createMesa1TriplexWorksVariant(bundle);
  const expected = variant.expectedDecisions!;
  const assessment = path.searchAssessment ?? 'INSUFFICIENT';
  const values: Array<[string, string, unknown]> = [
    ['mesa1-request-triage', 'CLASSIFICATION', {
      requestedInformationIds: path.wrongReception ? [] : expected.requestedInformationIds,
      clarificationAssessment: expected.clarification, competence: expected.competence, alreadyPublic: expected.publication,
    }],
    ['mesa1-area-routing', 'ROUTING', { selectedAreaIds: expected.routing }],
    ['mesa1-search-assessment', 'CLASSIFICATION', {
      assessment,
      searchGapIds: assessment === 'INSUFFICIENT' ? expected.searchGaps : [],
      requestedAction: assessment === 'INSUFFICIENT' ? expected.searchAction : '',
    }],
  ];
  if (assessment === 'INSUFFICIENT') values.push(['mesa1-search-recovery', 'CLASSIFICATION', { actionId: path.recoveryAction ?? expected.searchRecoveryAction }]);
  values.push(['mesa1-response-outcome', 'RESOLUTION', { outcome: path.response ?? expected.response, targetLevel: 'MESA1' }]);

  const decisions = values.map(([decisionPointId, decisionType, selectedValue], index) => createDecision({
    decisionId: `triplex-${index}`,
    caseId: variant.caseDefinition.caseId,
    decisionPointId,
    decisionType: decisionType as 'CLASSIFICATION' | 'ROUTING' | 'RESOLUTION',
    selectedValue: selectedValue as never,
    timestamp: `2026-10-30T12:0${index}:00.000Z`,
    submissionState: 'SUBMITTED',
  }));
  let session = createSession(createSessionId(`triplex-evaluator-${JSON.stringify(path)}`), 'EVALUATION');
  for (const event of ['START', 'SUBMIT', 'LOCK', 'VIEW_RESULTS', 'COMPLETE'] as const) session = transitionSession(session, event);
  const snapshot = createCaseSnapshot({ caseDefinition: variant.caseDefinition, knowledgeBundle: bundle, seed: 812, startedAt: '2026-10-30T11:00:00.000Z', syntheticValues: {}, decisionsSubmitted: [] });
  return evaluateSession({ snapshot, session, decisions, bundle, completedAt: '2026-10-30T12:30:00.000Z', evaluatorVersion } as Parameters<typeof evaluateSession>[0])!;
}

describe('Triplex Recovery → Response evaluation', () => {
  it('keeps evaluator-v2 behavior available without new recovery causality semantics', () => {
    const v2 = evaluatePath({ recoveryAction: 'REQUEST_ASSET_INVENTORY' }, 'mesa1-evaluator-v2');
    expect(v2.causalResolutions).toEqual([]);
    expect(v2.rawFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-recovery']);
  });

  it('keeps a complete evidence-to-response path free of findings', () => {
    const result = evaluatePath();
    expect(result.rawFindings).toEqual([]);
    expect(result.globalScore).toBe(100);
  });

  it('records a failed initial assessment and premature Response as one causal penalty', () => {
    const result = evaluatePath({ searchAssessment: 'SUFFICIENT' });
    expect(result.rawFindings?.map(({ ruleId }) => ruleId)).toEqual(expect.arrayContaining(['triplex-search', 'triplex-response']));
    expect(result.effectiveFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-search']);
    expect(result.causalResolutions).toEqual([expect.objectContaining({
      relationId: 'TRIPLEX_UNRESOLVED_SEARCH_TO_RESPONSE',
      primaryRuleId: 'triplex-search', propagatedRuleId: 'triplex-response',
      primaryRole: 'PRIMARY', propagatedRole: 'PROPAGATED',
    })]);
    expect(result.scoreEffects.filter(({ penalty }) => penalty > 0)).toHaveLength(1);
  });

  it('treats an incorrect Recovery and downstream premature Response as partial recovery with one effective penalty', () => {
    const result = evaluatePath({ recoveryAction: 'REQUEST_ASSET_INVENTORY' });
    expect(result.rawFindings?.map(({ ruleId }) => ruleId)).toEqual(expect.arrayContaining(['triplex-recovery', 'triplex-response']));
    expect(result.effectiveFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-recovery']);
    expect(result.causalResolutions).toEqual([expect.objectContaining({
      relationId: 'TRIPLEX_RECOVERY_TO_RESPONSE',
      primaryRuleId: 'triplex-recovery', propagatedRuleId: 'triplex-response',
    })]);
    expect(result.scoreEffects.filter(({ penalty }) => penalty > 0)).toHaveLength(1);
  });

  it('accepts a prudent continuation after an incorrect Recovery without adding a Response penalty', () => {
    const result = evaluatePath({ recoveryAction: 'REQUEST_ASSET_INVENTORY', response: 'REQUEST_ADDITIONAL_SEARCH' });
    expect(result.rawFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-recovery']);
    expect(result.effectiveFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-recovery']);
    const recoveryEvaluation = result.ruleEvaluations.find(({ trace, applicable }) => trace.ruleId === 'triplex-recovery' && applicable);
    const responseEvaluation = result.ruleEvaluations.find(({ trace, applicable }) => trace.ruleId === 'triplex-response' && applicable);
    expect(recoveryEvaluation).toMatchObject({ applicable: true, outcome: 'INCORRECT' });
    expect(recoveryEvaluation?.feedback).toContain('la nueva búsqueda no atendió la causa de la diferencia observada');
    expect(responseEvaluation).toMatchObject({ outcome: 'CORRECT', expectedOutcome: { outcome: 'REQUEST_ADDITIONAL_SEARCH', targetLevel: 'MESA1' } });
    expect(responseEvaluation?.feedback).toContain('mantener abierta la búsqueda');
    expect(result.scoreEffects.filter(({ penalty }) => penalty > 0)).toHaveLength(1);
  });

  it('accepts continued search after a mistaken initial sufficiency assessment', () => {
    const result = evaluatePath({ searchAssessment: 'SUFFICIENT', response: 'REQUEST_ADDITIONAL_SEARCH' });
    expect(result.rawFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-search']);
    expect(result.effectiveFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-search']);
  });

  it('penalizes an incorrect Response after correct Recovery independently', () => {
    const result = evaluatePath({ response: 'REQUEST_ADDITIONAL_SEARCH' });
    expect(result.effectiveFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-response']);
    expect(result.causalResolutions).toEqual([]);
  });

  it('keeps independent Reception and Response errors independently penalized', () => {
    const result = evaluatePath({ wrongReception: true, response: 'REQUEST_ADDITIONAL_SEARCH' });
    expect(result.effectiveFindings).toHaveLength(2);
    expect(result.causalResolutions).toEqual([]);
    expect(result.scoreEffects.filter(({ penalty }) => penalty > 0)).toHaveLength(2);
  });
});
