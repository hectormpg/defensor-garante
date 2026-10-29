import type { Mesa1CompetencyId, Mesa1RuleId } from '../foundationAdapter';

export interface AccreditationInput {
  readonly globalScore: number;
  readonly competencyProfile: readonly {
    readonly competencyId: string;
    readonly score: number | null;
  }[];
  readonly findings: readonly {
    readonly ruleId: Mesa1RuleId;
    readonly severity: string;
  }[];
}

export interface AccreditationPolicy {
  readonly globalMinimum: number;
  readonly criticalCompetencyMinimum: number;
  readonly criticalCompetencyIds: readonly Mesa1CompetencyId[];
  readonly blockingCriticalRuleIds: readonly Mesa1RuleId[];
}

export interface AccreditationDecision {
  readonly accredited: boolean;
  readonly globalScore: number;
  readonly globalMinimum: number;
  readonly failedCompetencyIds: readonly Mesa1CompetencyId[];
  readonly blockingRuleIds: readonly Mesa1RuleId[];
}

export const MESA1_ACCREDITATION_POLICY: AccreditationPolicy = Object.freeze({
  globalMinimum: 85,
  criticalCompetencyMinimum: 75,
  criticalCompetencyIds: Object.freeze([]),
  blockingCriticalRuleIds: Object.freeze([]),
});

export const MESA1_ACCREDITATION_POLICY_VERSION = 'mesa1-accreditation-v1' as const;

function assertScore(score: number, label: string): void {
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new RangeError(`${label} must be a finite score from 0 to 100`);
  }
}

export function evaluateAccreditation(
  result: AccreditationInput,
  policy: AccreditationPolicy = MESA1_ACCREDITATION_POLICY,
): AccreditationDecision {
  assertScore(result.globalScore, 'Global score');
  assertScore(policy.globalMinimum, 'Global minimum');
  assertScore(policy.criticalCompetencyMinimum, 'Critical competency minimum');

  const scoresByCompetency = new Map(result.competencyProfile.map(({ competencyId, score }) => [competencyId, score]));
  const failedCompetencyIds = policy.criticalCompetencyIds.filter((competencyId) => {
    const score = scoresByCompetency.get(competencyId);
    return score === undefined || score === null || score < policy.criticalCompetencyMinimum;
  });
  const blockingRuleIds = [...new Set(result.findings
    .filter((finding) => finding.severity === 'CRITICAL' && policy.blockingCriticalRuleIds.includes(finding.ruleId))
    .map(({ ruleId }) => ruleId))];
  const frozenFailedCompetencies = Object.freeze([...failedCompetencyIds]);
  const frozenBlockingRules = Object.freeze(blockingRuleIds);

  return Object.freeze({
    accredited: result.globalScore >= policy.globalMinimum &&
      frozenFailedCompetencies.length === 0 && frozenBlockingRules.length === 0,
    globalScore: result.globalScore,
    globalMinimum: policy.globalMinimum,
    failedCompetencyIds: frozenFailedCompetencies,
    blockingRuleIds: frozenBlockingRules,
  });
}
