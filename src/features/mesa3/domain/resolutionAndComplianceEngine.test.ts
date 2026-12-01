import { describe, expect, it } from 'vitest';
import { evaluateAdmissibility } from './admissibilityEngine';
import {
  analyzeLongitudinalGrievance,
  createFallbackUG20260142Mesa2Snapshot,
} from './longitudinalGrievanceAnalyzer';
import { validatePublicInterestTest } from './publicInterestTestValidator';
import {
  APPELLANT_VIEW_DAYS,
  COMPLIANCE_EXECUTION_DAYS,
  COMPLIANCE_REPORT_DAYS,
  evaluateComplianceStage,
  MESA3_RESOLUTION_SENSES,
  SUPERIOR_REQUIREMENT_DAYS,
  validateMesa3Resolution,
} from './resolutionAndComplianceEngine';

const admitted = evaluateAdmissibility({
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
});

describe('ResolutionAndComplianceEngine (Autoridad Garante Universitaria)', () => {
  it('supports all 5 binding resolution senses and official UG compliance deadlines (10/3/5/7 days)', () => {
    expect(MESA3_RESOLUTION_SENSES).toEqual(['DESECHAR', 'SOBRESEER', 'CONFIRMAR', 'MODIFICAR', 'REVOCAR']);
    expect(COMPLIANCE_EXECUTION_DAYS).toBe(10);
    expect(COMPLIANCE_REPORT_DAYS).toBe(3);
    expect(APPELLANT_VIEW_DAYS).toBe(5);
    expect(SUPERIOR_REQUIREMENT_DAYS).toBe(7);
  });

  it('blocks CONFIRMAR when Mesa 2 left real under-redactions or over-redactions, and seals MODIFICAR with compliance', () => {
    const analysis = analyzeLongitudinalGrievance(createFallbackUG20260142Mesa2Snapshot(), 'DIRECT_FALLBACK_SNAPSHOT');
    const pit = validatePublicInterestTest({
      collidingRights: 'Acceso a remuneraciones públicas vs protección de datos personales',
      suitability: 'La entrega de versión pública corregida transparenta el salario sin revelar datos identificativos.',
      necessity: 'Es la medida menos lesiva posible frente a la opacidad total del nombre o cargo.',
      proportionality: 'El beneficio público en control del gasto supera el impacto mínimo al mantener testada la CURP.',
    });

    const invalidConfirm = validateMesa3Resolution({
      resourceFolio: analysis.resourceFolio,
      sense: 'CONFIRMAR',
      motivation: 'Se confirma por considerarse ajustada a derecho la resolución impugnada.',
      admissibility: admitted,
      grievanceAnalysis: analysis,
      publicInterestTest: pit,
    });
    expect(invalidConfirm.valid).toBe(false);
    expect(invalidConfirm.issues.map((i) => i.code)).toContain('CANNOT_CONFIRM_WITH_MESA2_DEFECTS');

    const validModify = validateMesa3Resolution({
      resourceFolio: analysis.resourceFolio,
      sense: 'MODIFICAR',
      motivation: 'Se modifica para entregar versión pública que deje visible el nombre y teste íntegramente la CURP.',
      admissibility: admitted,
      grievanceAnalysis: analysis,
      publicInterestTest: pit,
    });
    expect(validModify.valid).toBe(true);
    expect(validModify.bindingSeal).toBe('AUTORIDAD GARANTE UNIVERSITARIA · MODIFICAR');
    expect(validModify.requiresCompliancePhase).toBe(true);
  });

  it('enforces DESECHAR/SOBRESEER consistency with AdmissibilityEngine', () => {
    const analysis = analyzeLongitudinalGrievance(createFallbackUG20260142Mesa2Snapshot(), 'DIRECT_FALLBACK_SNAPSHOT');
    const late = evaluateAdmissibility({
      businessDaysElapsed: 17,
      missingCorrectableRequirements: false,
      preventionIssued: false,
      preventionCuredWithinFiveDays: false,
      challengesTruthfulness: false,
      isSimpleInquiry: false,
      expandsOriginalRequest: false,
      isConsentedAct: false,
      appellantWithdrew: false,
      renderedMootDuringProceeding: false,
    });

    const wrongFondo = validateMesa3Resolution({
      resourceFolio: analysis.resourceFolio,
      sense: 'MODIFICAR',
      motivation: 'Pretende modificar pese a ser extemporáneo fuera de los 15 días hábiles.',
      admissibility: late,
      grievanceAnalysis: analysis,
      publicInterestTest: null,
    });
    expect(wrongFondo.valid).toBe(false);
    expect(wrongFondo.issues.map((i) => i.code)).toContain('CANNOT_ADMIT_WHEN_INADMISSIBLE');

    const validDismiss = validateMesa3Resolution({
      resourceFolio: analysis.resourceFolio,
      sense: 'DESECHAR',
      motivation: 'Se desecha de plano por extemporáneo al haber excedido el plazo de 15 días hábiles.',
      admissibility: late,
      grievanceAnalysis: analysis,
      publicInterestTest: null,
    });
    expect(validDismiss.valid).toBe(true);
    expect(validDismiss.requiresCompliancePhase).toBe(false);
  });

  it('models UG compliance workflow: 10d execution + 3d report + 5d appellant view -> archive, vs superior 7d + coercive measures / OIC', () => {
    const viewPending = evaluateComplianceStage({
      resolutionSense: 'MODIFICAR',
      daysSinceNotification: 9,
      reportSubmittedDays: 2,
      deliveredCompliantVersion: true,
      appellantViewNoticeIssued: false,
      superiorRequirementIssued: false,
      nonCompliancePersistsAfterSuperiorSevenDays: false,
    });
    expect(viewPending.outcome).toBe('AWAITING_APPELLANT_VIEW_5_DAYS');

    const archived = evaluateComplianceStage({
      resolutionSense: 'MODIFICAR',
      daysSinceNotification: 9,
      reportSubmittedDays: 2,
      deliveredCompliantVersion: true,
      appellantViewNoticeIssued: true,
      superiorRequirementIssued: false,
      nonCompliancePersistsAfterSuperiorSevenDays: false,
    });
    expect(archived.outcome).toBe('COMPLIED_ARCHIVED');

    const superiorReq = evaluateComplianceStage({
      resolutionSense: 'REVOCAR',
      daysSinceNotification: 12,
      reportSubmittedDays: null,
      deliveredCompliantVersion: false,
      appellantViewNoticeIssued: false,
      superiorRequirementIssued: false,
      nonCompliancePersistsAfterSuperiorSevenDays: false,
    });
    expect(superiorReq.outcome).toBe('SUPERIOR_REQUIREMENT_7_DAYS');

    const coercive = evaluateComplianceStage({
      resolutionSense: 'REVOCAR',
      daysSinceNotification: 20,
      reportSubmittedDays: null,
      deliveredCompliantVersion: false,
      appellantViewNoticeIssued: false,
      superiorRequirementIssued: true,
      nonCompliancePersistsAfterSuperiorSevenDays: true,
    });
    expect(coercive.outcome).toBe('COERCIVE_MEASURES_AND_OIC_NOTICE');
    expect(coercive.triggersCoerciveMeasures).toBe(true);
    expect(coercive.notifiesControlBody).toBe(true);
  });
});
