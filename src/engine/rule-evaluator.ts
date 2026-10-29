import type { Decision } from '../domain/decisions';
import type { PlayerMode } from '../domain/modes';
import type { Rule, RuleData, RuleSeverity } from '../knowledge/rules';

export type RuleEvaluationOutcome = 'NEUTRAL' | 'NOT_EVALUATED' | 'CORRECT' | 'INCORRECT';
export type LogicalScoreImpact = -1 | 0 | 1;

export interface RuleEvaluationTrace {
  readonly ruleId: Rule['ruleId'];
  readonly decisionId: Decision['decisionId'];
  readonly ruleStatus: Rule['status'];
  readonly mode: PlayerMode;
  readonly reason: string;
}

export interface RuleEvaluation {
  readonly applicable: boolean;
  readonly outcome: RuleEvaluationOutcome;
  readonly expectedOutcome: RuleData | null;
  readonly affectedCompetencies: Rule['competencyIds'];
  readonly severity: RuleSeverity | null;
  readonly scoreImpact: LogicalScoreImpact;
  readonly trace: RuleEvaluationTrace;
}

function isRuleDataArray(value: RuleData): value is readonly RuleData[] {
  return Array.isArray(value);
}

function isRuleDataObject(value: RuleData): value is { readonly [key: string]: RuleData } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function valuesEqual(left: RuleData, right: RuleData): boolean {
  if (Object.is(left, right)) return true;
  if (isRuleDataArray(left) || isRuleDataArray(right)) {
    return (
      isRuleDataArray(left) &&
      isRuleDataArray(right) &&
      left.length === right.length &&
      left.every((item, index) => valuesEqual(item, right[index]))
    );
  }
  if (isRuleDataObject(left) && isRuleDataObject(right)) {
    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    return (
      leftKeys.length === rightKeys.length &&
      leftKeys.every((key, index) => key === rightKeys[index] && valuesEqual(left[key], right[key]))
    );
  }
  return false;
}

function conditionsMatch(
  conditions: Rule['conditions'],
  context: Readonly<Record<string, RuleData>>,
): boolean {
  return Object.entries(conditions).every(
    ([key, expected]) => Object.hasOwn(context, key) && valuesEqual(context[key], expected),
  );
}

function result(
  rule: Rule,
  decision: Decision,
  mode: PlayerMode,
  values: Omit<RuleEvaluation, 'trace'>,
  reason: string,
): RuleEvaluation {
  return Object.freeze({
    ...values,
    trace: Object.freeze({
      ruleId: rule.ruleId,
      decisionId: decision.decisionId,
      ruleStatus: rule.status,
      mode,
      reason,
    }),
  });
}

export function evaluateRule(
  rule: Rule,
  context: Readonly<Record<string, RuleData>>,
  decision: Decision,
  mode: PlayerMode,
): RuleEvaluation {
  if (rule.status === 'CONFLICT' && mode === 'EVALUATION') {
    throw new Error(`Formal evaluation rejected because rule ${rule.ruleId} is in conflict`);
  }

  const applicable = conditionsMatch(rule.conditions, context);
  if (!applicable) {
    return result(
      rule,
      decision,
      mode,
      {
        applicable: false,
        outcome: 'NEUTRAL',
        expectedOutcome: null,
        affectedCompetencies: [],
        severity: null,
        scoreImpact: 0,
      },
      'Rule conditions do not match the context',
    );
  }

  const eligible =
    rule.status === 'APPROVED_FOR_EVALUATION' ||
    (rule.status === 'PRACTICE_ONLY' && mode === 'PRACTICE');
  if (!eligible) {
    return result(
      rule,
      decision,
      mode,
      {
        applicable: true,
        outcome: 'NOT_EVALUATED',
        expectedOutcome: rule.outcome,
        affectedCompetencies: [],
        severity: null,
        scoreImpact: 0,
      },
      `Rule status ${rule.status} is not eligible in ${mode}`,
    );
  }

  let correct: boolean;
  if (decision.decisionPointId === 'mesa1-request-triage' && isRuleDataObject(rule.outcome) &&
    Object.keys(rule.outcome).length === 1 && isRuleDataArray(rule.outcome.requestedInformationIds) &&
    isRuleDataObject(decision.selectedValue) && isRuleDataArray(decision.selectedValue.requestedInformationIds)) {
    const selected = decision.selectedValue.requestedInformationIds;
    const expected = rule.outcome.requestedInformationIds;
    correct = selected.every((id) => typeof id === 'string') && expected.every((id) => typeof id === 'string') &&
      new Set(selected).size === selected.length && new Set(expected).size === expected.length &&
      selected.length === expected.length && selected.every((id) => expected.includes(id));
  } else {
    correct = valuesEqual(decision.selectedValue, rule.outcome);
  }
  return result(
    rule,
    decision,
    mode,
    {
      applicable: true,
      outcome: correct ? 'CORRECT' : 'INCORRECT',
      expectedOutcome: rule.outcome,
      affectedCompetencies: rule.competencyIds,
      severity: rule.severity,
      scoreImpact: correct ? 1 : -1,
    },
    correct ? 'Decision matches the expected outcome' : 'Decision differs from the expected outcome',
  );
}
