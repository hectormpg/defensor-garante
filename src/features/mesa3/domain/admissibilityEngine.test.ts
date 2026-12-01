import { describe, expect, it } from 'vitest';
import {
  evaluateAdmissibility,
  MAX_FILING_BUSINESS_DAYS,
  PREVENTION_BUSINESS_DAYS,
  type AdmissibilityInput,
} from './admissibilityEngine';

const timelyValidInput: AdmissibilityInput = {
  businessDaysElapsed: 10,
  missingCorrectableRequirements: false,
  preventionIssued: false,
  preventionCuredWithinFiveDays: false,
  challengesTruthfulness: false,
  isSimpleInquiry: false,
  expandsOriginalRequest: false,
  isConsentedAct: false,
  appellantWithdrew: false,
  renderedMootDuringProceeding: false,
};

describe('AdmissibilityEngine (Autoridad Garante Universitaria)', () => {
  it('enforces 15-day filing limit and 5-day prevention term', () => {
    expect(MAX_FILING_BUSINESS_DAYS).toBe(15);
    expect(PREVENTION_BUSINESS_DAYS).toBe(5);

    const onLastDay = evaluateAdmissibility({ ...timelyValidInput, businessDaysElapsed: 15 });
    const oneDayLate = evaluateAdmissibility({ ...timelyValidInput, businessDaysElapsed: 16 });

    expect(onLastDay.verdict).toBe('ADMIT');
    expect(onLastDay.remainingFilingDays).toBe(0);
    expect(Object.isFrozen(onLastDay)).toBe(true);

    expect(oneDayLate.verdict).toBe('DISMISS_IMPROCEDENCIA');
    expect(oneDayLate.suggestedResolutionSense).toBe('DESECHAR');
    expect(oneDayLate.findings.map((f) => f.code)).toContain('EXTEMPORANEOUS');
  });

  it('issues 5-day prevention for correctable requirements and dismisses if prevention goes uncured', () => {
    const prevent = evaluateAdmissibility({
      ...timelyValidInput,
      missingCorrectableRequirements: true,
      preventionIssued: false,
      preventionCuredWithinFiveDays: false,
    });
    const cured = evaluateAdmissibility({
      ...timelyValidInput,
      missingCorrectableRequirements: true,
      preventionIssued: true,
      preventionCuredWithinFiveDays: true,
    });
    const uncured = evaluateAdmissibility({
      ...timelyValidInput,
      missingCorrectableRequirements: true,
      preventionIssued: true,
      preventionCuredWithinFiveDays: false,
    });

    expect(prevent.verdict).toBe('PREVENT');
    expect(prevent.findings[0]?.code).toBe('PREVENTION_FIVE_DAYS');
    expect(cured.verdict).toBe('ADMIT');
    expect(uncured.verdict).toBe('DISMISS_IMPROCEDENCIA');
    expect(uncured.findings.map((f) => f.code)).toContain('UNANSWERED_PREVENTION');
  });

  it('rejects appeals triggering Criterio 5/22 IACIP, Criterio 4/22 IACIP, truthfulness challenges or simple inquiries', () => {
    expect(
      evaluateAdmissibility({ ...timelyValidInput, expandsOriginalRequest: true }).findings.map((f) => f.code),
    ).toContain('EXPANDS_ORIGINAL_REQUEST_IACIP_5_22');

    expect(
      evaluateAdmissibility({ ...timelyValidInput, isConsentedAct: true }).findings.map((f) => f.code),
    ).toContain('CONSENTED_ACT_IACIP_4_22');

    expect(
      evaluateAdmissibility({ ...timelyValidInput, challengesTruthfulness: true }).findings.map((f) => f.code),
    ).toContain('CHALLENGES_TRUTHFULNESS');

    expect(
      evaluateAdmissibility({ ...timelyValidInput, isSimpleInquiry: true }).findings.map((f) => f.code),
    ).toContain('SIMPLE_INQUIRY');
  });

  it('triggers SOBRESEER on withdrawal or when delivery/modification renders the appeal moot during proceeding', () => {
    const withdrawn = evaluateAdmissibility({ ...timelyValidInput, appellantWithdrew: true });
    const moot = evaluateAdmissibility({ ...timelyValidInput, renderedMootDuringProceeding: true });

    expect(withdrawn.verdict).toBe('DISMISS_SOBRESEIMIENTO');
    expect(withdrawn.suggestedResolutionSense).toBe('SOBRESEER');
    expect(moot.verdict).toBe('DISMISS_SOBRESEIMIENTO');
    expect(moot.suggestedResolutionSense).toBe('SOBRESEER');
    expect(moot.findings.map((f) => f.code)).toContain('RENDERED_MOOT_DURING_PROCEEDING');
  });
});
