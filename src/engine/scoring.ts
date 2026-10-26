import { BASELINE_COMPETENCIES } from '../domain/competencies';
import { createSemanticVersion, type SemanticVersion } from '../domain/version';
import type { RuleSeverity } from '../knowledge/rules';
import type { RuleEvaluation } from './rule-evaluator';

export const SCORING_VERSION: SemanticVersion = createSemanticVersion(1, 0, 0);

const severityWeight: Record<RuleSeverity, number> = {
  MINOR: 1,
  SIGNIFICANT: 3,
  CRITICAL: 5,
};

interface WeightedDecision {
  weight: number;
  penalty: number;
}

export interface DecisionScoreEffect {
  readonly decisionId: string;
  readonly weight: number;
  readonly penalty: number;
}

export interface CompetencyScore {
  readonly competencyId: string;
  readonly score: number | null;
  readonly assessedDecisions: number;
  readonly weight: number;
  readonly penalty: number;
}

export interface ScoreResult {
  readonly version: SemanticVersion;
  readonly globalScore: number;
  readonly competencyProfile: readonly CompetencyScore[];
  readonly decisionEffects: readonly DecisionScoreEffect[];
}

function score(weight: number, penalty: number): number {
  if (weight === 0) return 0;
  return Math.round(100 * (1 - penalty / weight));
}

function addToGroup(groups: Map<string, WeightedDecision>, key: string, evaluation: RuleEvaluation): void {
  if (evaluation.severity === null) return;
  const weight = severityWeight[evaluation.severity];
  const current = groups.get(key) ?? { weight: 0, penalty: 0 };
  current.weight = Math.max(current.weight, weight);
  if (evaluation.outcome === 'INCORRECT') {
    current.penalty = Math.max(current.penalty, weight);
  }
  groups.set(key, current);
}

function aggregateDecisionEffects(evaluations: readonly RuleEvaluation[]): Map<string, WeightedDecision> {
  const effects = new Map<string, WeightedDecision>();
  for (const evaluation of evaluations) {
    if (!evaluation.applicable || !['CORRECT', 'INCORRECT'].includes(evaluation.outcome)) continue;
    addToGroup(effects, evaluation.trace.decisionId, evaluation);
  }
  return effects;
}

function aggregateCompetency(
  evaluations: readonly RuleEvaluation[],
  competencyId: string,
): Map<string, WeightedDecision> {
  const effects = new Map<string, WeightedDecision>();
  for (const evaluation of evaluations) {
    if (
      !evaluation.applicable ||
      !['CORRECT', 'INCORRECT'].includes(evaluation.outcome) ||
      !evaluation.affectedCompetencies.includes(competencyId as RuleEvaluation['affectedCompetencies'][number])
    ) {
      continue;
    }
    addToGroup(effects, evaluation.trace.decisionId, evaluation);
  }
  return effects;
}

function total(effects: Map<string, WeightedDecision>): WeightedDecision {
  return [...effects.values()].reduce(
    (sum, effect) => ({ weight: sum.weight + effect.weight, penalty: sum.penalty + effect.penalty }),
    { weight: 0, penalty: 0 },
  );
}

export function calculateScore(evaluations: readonly RuleEvaluation[]): ScoreResult {
  const decisionGroups = aggregateDecisionEffects(evaluations);
  const global = total(decisionGroups);
  const competencyProfile = BASELINE_COMPETENCIES.map((competency) => {
    const effects = aggregateCompetency(evaluations, competency.id);
    const aggregate = total(effects);
    return Object.freeze({
      competencyId: competency.id,
      score: aggregate.weight === 0 ? null : score(aggregate.weight, aggregate.penalty),
      assessedDecisions: effects.size,
      weight: aggregate.weight,
      penalty: aggregate.penalty,
    });
  });
  const decisionEffects = [...decisionGroups]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([decisionId, effect]) => Object.freeze({ decisionId, ...effect }));

  return Object.freeze({
    version: SCORING_VERSION,
    globalScore: global.weight === 0 ? 0 : score(global.weight, global.penalty),
    competencyProfile: Object.freeze(competencyProfile),
    decisionEffects: Object.freeze(decisionEffects),
  });
}
