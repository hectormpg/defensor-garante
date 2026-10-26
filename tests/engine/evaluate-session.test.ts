import { describe, expect, it } from 'vitest';
import {
  createCaseId,
  createCompetencyId,
  createKnowledgeBundleId,
  createRuleId,
  createSessionId,
} from '../../src/domain/identifiers';
import { createDecision } from '../../src/domain/decisions';
import { createSession, transitionSession } from '../../src/domain/session';
import { createSemanticVersion } from '../../src/domain/version';
import { createCaseSnapshot } from '../../src/cases/case-snapshot';
import { createKnowledgeBundle } from '../../src/knowledge/bundle';
import { createRule, type Rule } from '../../src/knowledge/rules';
import { evaluateSession } from '../../src/engine/evaluate-session';

function makeRule(id: string, status: Rule['status'] = 'APPROVED_FOR_EVALUATION'): Rule {
  return createRule({
    ruleId: createRuleId(id),
    version: createSemanticVersion(1, 0, 0),
    status,
    legalReferenceIds: [],
    criterionIds: [],
    competencyIds: [createCompetencyId('C1')],
    severity: 'SIGNIFICANT',
    conditions: { phase: 'TEST' },
    outcome: 'ALLOW',
  });
}

function makeFixture(statuses: Rule['status'][] = ['APPROVED_FOR_EVALUATION']) {
  const version = createSemanticVersion(1, 0, 0);
  const bundleId = createKnowledgeBundleId('bundle-session');
  const rules = statuses.map((status, index) => makeRule(`rule-${index + 1}`, status));
  const bundle = createKnowledgeBundle({
    bundleId,
    version,
    sources: [],
    legalReferences: [],
    criteria: [],
    rules,
    status: 'PUBLISHED',
  });
  const caseDefinition = {
    caseId: createCaseId('case-session'),
    version,
    family: 'synthetic-family',
    difficulty: 'INTRODUCTORY' as const,
    title: 'Synthetic session case',
    narrative: 'Synthetic session for deterministic evaluation tests.',
    syntheticActors: [],
    documents: [],
    facts: { phase: 'TEST' },
    requiredBundleId: bundleId,
    requiredBundleVersion: version,
    decisions: [],
    applicableRuleIds: rules.map((rule) => rule.ruleId),
    competencyIds: [createCompetencyId('C1')],
    practiceEligibility: true,
    evaluationEligibility: true,
  };
  const snapshot = createCaseSnapshot({
    caseDefinition,
    knowledgeBundle: bundle,
    seed: 123,
    startedAt: '2026-10-26T12:00:00.000Z',
    syntheticValues: {},
    decisionsSubmitted: [],
  });
  const decisions = [
    createDecision({
      decisionId: 'decision-session',
      caseId: caseDefinition.caseId,
      decisionPointId: 'review-1',
      decisionType: 'REVIEW',
      selectedValue: 'ALLOW',
      timestamp: '2026-10-26T12:01:00.000Z',
      submissionState: 'SUBMITTED',
    }),
  ];

  return { bundle, caseDefinition, decisions, snapshot };
}

function completedSession(mode: 'PRACTICE' | 'EVALUATION' = 'EVALUATION') {
  let session = createSession(createSessionId(`session-${mode.toLowerCase()}`), mode);
  for (const event of ['START', 'SUBMIT', 'LOCK', 'VIEW_RESULTS', 'COMPLETE'] as const) {
    session = transitionSession(session, event);
  }
  return session;
}

describe('session evaluation', () => {
  it('does not produce a final result for empty or incomplete sessions', () => {
    const fixture = makeFixture();
    const activeSession = transitionSession(
      createSession(createSessionId('session-incomplete'), 'EVALUATION'),
      'START',
    );

    expect(
      evaluateSession({
        ...fixture,
        session: activeSession,
        decisions: [],
        completedAt: '2026-10-26T12:30:00.000Z',
      }),
    ).toBeNull();
    expect(
      evaluateSession({
        ...fixture,
        session: completedSession(),
        decisions: fixture.decisions,
        completedAt: '2026-10-26T12:30:00.000Z',
      }),
    ).not.toBeNull();
    expect(
      evaluateSession({
        ...fixture,
        session: activeSession,
        decisions: fixture.decisions,
        completedAt: '2026-10-26T12:30:00.000Z',
      }),
    ).toBeNull();
  });

  it('produces the complete evaluation result for a completed session', () => {
    const fixture = makeFixture();
    const result = evaluateSession({
      ...fixture,
      session: completedSession(),
      decisions: fixture.decisions,
      completedAt: '2026-10-26T12:30:00.000Z',
    });

    expect(result).not.toBeNull();
    expect(result?.globalScore).toBe(100);
    expect(result?.competencyProfile).toHaveLength(12);
    expect(result?.findings).toEqual([]);
    expect(result?.trace).toHaveLength(1);
    expect(result?.bundleFingerprint).toBe(fixture.bundle.fingerprint);
    expect(result?.caseId).toBe(fixture.caseDefinition.caseId);
    expect(result?.caseVersion).toEqual(fixture.caseDefinition.version);
    expect(result?.seed).toBe(123);
    expect(result?.completedAt).toBe('2026-10-26T12:30:00.000Z');
  });

  it('returns the same result for the same snapshot and decisions', () => {
    const fixture = makeFixture();
    const input = {
      ...fixture,
      session: completedSession(),
      decisions: fixture.decisions,
      completedAt: '2026-10-26T12:30:00.000Z',
    };

    expect(evaluateSession(input)).toEqual(evaluateSession(input));
  });

  it('does not score unapproved rules during Evaluation', () => {
    const fixture = makeFixture([
      'APPROVED_FOR_EVALUATION',
      'PRACTICE_ONLY',
      'PENDING_CANONICAL_VERIFICATION',
    ]);
    const result = evaluateSession({
      ...fixture,
      session: completedSession(),
      decisions: fixture.decisions,
      completedAt: '2026-10-26T12:30:00.000Z',
    });

    expect(result?.ruleEvaluations.map(({ outcome }) => outcome)).toEqual([
      'CORRECT',
      'NOT_EVALUATED',
      'NOT_EVALUATED',
    ]);
    expect(result?.scoreEffects).toHaveLength(1);
    expect(result?.globalScore).toBe(100);
  });
});
