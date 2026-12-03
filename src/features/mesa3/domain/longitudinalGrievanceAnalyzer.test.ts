import { describe, expect, it } from 'vitest';
import {
  PILOT_CASE_UG_2026_0142_FOLIO,
  PILOT_PAYROLL_DOCUMENT_ID,
  PILOT_UG_2026_0142_SEMANTIC_REGIONS,
} from '../../mesa2/content/pilotCaseUG20260142';
import { validateComiteResolution } from '../../mesa2/domain/comiteResolutionContract';
import { buildMesa2ToMesa3Handoff, createDirectPilotHandoff } from '../../mesa2/domain/longitudinalCase';
import { evaluateRedactions, type PlayerRedactionMark } from '../../mesa2/domain/redactionEngine';
import {
  analyzeLongitudinalGrievance,
  createFallbackUG20260142Mesa2Snapshot,
  resolveOfficialRraipFolio,
} from './longitudinalGrievanceAnalyzer';

describe('LongitudinalGrievanceAnalyzer (Mesa 2 -> Mesa 3)', () => {
  it('detects over-redaction and under-redaction from the UG-2026-0142 fallback snapshot and recommends MODIFICAR', () => {
    const snapshot = createFallbackUG20260142Mesa2Snapshot();
    const analysis = analyzeLongitudinalGrievance(snapshot, 'DIRECT_FALLBACK_SNAPSHOT');

    expect(analysis.resourceFolio).toBe('AG-UG-RRAIP-014-2026');
    expect(resolveOfficialRraipFolio('UG-2026-0308')).toBe('AG-UG-RRAIP-019-2026');
    expect(resolveOfficialRraipFolio('UG-2026-0419')).toBe('AG-UG-RRAIP-022-2026');
    expect(resolveOfficialRraipFolio('BASE-MESA3')).toBe('AG-UG-RRAIP-022-2026');
    expect(analysis.origin).toBe('DIRECT_FALLBACK_SNAPSHOT');
    expect(analysis.overRedactionsCount).toBe(1);
    expect(analysis.underRedactionsCount).toBe(1);
    expect(analysis.hasSubstantiveDefects).toBe(true);
    expect(analysis.suggestedBackgroundSense).toBe('MODIFICAR');
    expect(analysis.defects.map((d) => d.code)).toContain('OVER_REDACTION_PUBLIC_OBLIGATION');
    expect(analysis.defects.map((d) => d.code)).toContain('UNDER_REDACTION_PERSONAL_DATA_LEAK');
    expect(Object.isFrozen(analysis)).toBe(true);
  });

  it('recommends CONFIRMAR when Mesa 2 public version and Comite agreement have zero defects', () => {
    const perfectMarks: readonly PlayerRedactionMark[] = [
      { fieldId: 'nom_rfc', markerType: 'BLACK_CONFIDENTIAL' },
      { fieldId: 'nom_curp', markerType: 'BLACK_CONFIDENTIAL' },
      { fieldId: 'nom_empleado', markerType: 'BLACK_CONFIDENTIAL' },
      { fieldId: 'nom_cuenta', markerType: 'BLACK_CONFIDENTIAL' },
      { fieldId: 'nom_prestamo', markerType: 'BLACK_CONFIDENTIAL' },
      { fieldId: 'nom_firma', markerType: 'BLACK_CONFIDENTIAL' },
    ];
    const redactionResult = evaluateRedactions(
      PILOT_PAYROLL_DOCUMENT_ID,
      PILOT_UG_2026_0142_SEMANTIC_REGIONS,
      perfectMarks,
    );
    const comiteProposal = {
      sessionFolio: `CT-${PILOT_CASE_UG_2026_0142_FOLIO}`,
      sense: 'CONFIRM' as const,
      motivation: 'Acuerdo colegiado plenamente motivado conforme al Criterio SO/005/2024.',
      selectedCriteria: ['Criterio SO/005/2024'],
      votes: [
        { memberId: 'PRESIDENCIA' as const, vote: 'APPROVE' as const },
        { memberId: 'VOCAL_ABOGADO_GENERAL' as const, vote: 'APPROVE' as const },
        { memberId: 'VOCAL_DEFENSORIA_DDHH' as const, vote: 'APPROVE' as const },
        { memberId: 'SECRETARIA_TECNICA' as const, vote: 'VOICE_ONLY' as const },
      ],
      context: {
        declaresInexistence: false,
        declaresClassification: true,
        isZeroStatisticalResult: false,
        involvesPendingComplaintWithoutFinalSanction: true,
        confirmsOrDeniesPendingComplaintExistence: false,
        protectsPronouncementAsConfidential: true,
        pruebaDeDanoResult: null,
      },
    };
    const handoff = buildMesa2ToMesa3Handoff({
      expedienteFolio: PILOT_CASE_UG_2026_0142_FOLIO,
      mesa1Handoff: createDirectPilotHandoff(),
      documentId: PILOT_PAYROLL_DOCUMENT_ID,
      lockedMarks: perfectMarks,
      redactionResult,
      pruebaDeDanoInput: null,
      pruebaDeDanoResult: null,
      comiteProposal,
      comiteResult: validateComiteResolution(comiteProposal),
      sealedAt: '2026-12-01T12:15:00.000Z',
    });

    const analysis = analyzeLongitudinalGrievance(handoff, 'MESA2_STORED');

    expect(analysis.origin).toBe('MESA2_STORED');
    expect(analysis.hasSubstantiveDefects).toBe(false);
    expect(analysis.suggestedBackgroundSense).toBe('CONFIRMAR');
  });
});
