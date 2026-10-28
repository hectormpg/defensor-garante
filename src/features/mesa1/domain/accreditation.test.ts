import { describe, expect, it } from 'vitest';
import { createMesa1CompetencyId, createMesa1RuleId } from '../foundationAdapter';
import { evaluateAccreditation, MESA1_ACCREDITATION_POLICY, type AccreditationInput } from './accreditation';

const criticalCompetencyId = createMesa1CompetencyId('C1');
const ruleId = createMesa1RuleId('R-CRITICAL');
const policy = { ...MESA1_ACCREDITATION_POLICY, criticalCompetencyIds: [criticalCompetencyId] };

function result(globalScore: number, competencyScore: number, severity?: 'CRITICAL'): AccreditationInput {
  return {
    globalScore,
    competencyProfile: [{ competencyId: criticalCompetencyId, score: competencyScore }],
    findings: severity ? [{ ruleId, severity }] : [],
  };
}

describe('Mesa 1 accreditation', () => {
  it('uses the approved 85 global and 75 critical competency boundaries', () => {
    expect(MESA1_ACCREDITATION_POLICY.globalMinimum).toBe(85);
    expect(MESA1_ACCREDITATION_POLICY.criticalCompetencyMinimum).toBe(75);
    expect(evaluateAccreditation(result(84.99, 100), policy).accredited).toBe(false);
    expect(evaluateAccreditation(result(85, 75), policy).accredited).toBe(true);
    expect(evaluateAccreditation(result(100, 74.99), policy).accredited).toBe(false);
  });

  it('fails when the global score passes but any configured critical competency fails', () => {
    const decision = evaluateAccreditation(result(90, 74), policy);
    expect(decision.accredited).toBe(false);
    expect(decision.failedCompetencyIds).toEqual([criticalCompetencyId]);
  });

  it('blocks accreditation for configured CRITICAL findings even when both score thresholds pass', () => {
    const blockingPolicy = { ...policy, blockingCriticalRuleIds: [ruleId] };
    const decision = evaluateAccreditation(result(95, 90, 'CRITICAL'), blockingPolicy);
    expect(decision.accredited).toBe(false);
    expect(decision.blockingRuleIds).toEqual([ruleId]);
  });

  it('does not block an unconfigured CRITICAL finding', () => {
    const decision = evaluateAccreditation(result(95, 90, 'CRITICAL'), policy);
    expect(decision.accredited).toBe(true);
  });
});
