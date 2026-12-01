import { describe, expect, it } from 'vitest';
import {
  PILOT_CASE_UG_2026_0142_FOLIO,
  PILOT_PAYROLL_DOCUMENT_ID,
  PILOT_UG_2026_0142_CASE,
  PILOT_UG_2026_0142_SEMANTIC_REGIONS,
} from '../content/pilotCaseUG20260142';
import { createMesa2ExpedienteStore } from '../persistence/mesa2ExpedienteStore';
import { validateComiteResolution, type ComiteSessionProposal } from './comiteResolutionContract';
import {
  buildMesa2ToMesa3Handoff,
  createDirectPilotHandoff,
  type Mesa1ToMesa2Handoff,
} from './longitudinalCase';
import { evaluateRedactions, type PlayerRedactionMark } from './redactionEngine';

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    key(index: number) {
      return [...data.keys()][index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

describe('Longitudinal Pilot Case UG-2026-0142 & Mesa 2 -> Mesa 3 persistence', () => {
  it('provides a clean 12-field Payroll render model without semantic leaks alongside 12 invisible semantic regions', () => {
    expect(PILOT_UG_2026_0142_CASE.expedienteFolio).toBe(PILOT_CASE_UG_2026_0142_FOLIO);
    expect(PILOT_UG_2026_0142_CASE.cleanDocument.fields).toHaveLength(12);
    expect(PILOT_UG_2026_0142_SEMANTIC_REGIONS).toHaveLength(12);

    const serializedRender = JSON.stringify(PILOT_UG_2026_0142_CASE.cleanDocument);
    expect(serializedRender).not.toContain('PUBLIC_OBLIGATION');
    expect(serializedRender).not.toContain('CONFIDENTIAL_PERSONAL_DATA');
    expect(serializedRender).not.toContain('overRedactionIfHidden');
    expect(serializedRender).not.toContain('legalBasis');
  });

  it('persists Mesa 1 handoff + exact redaction errors (subtestado/sobretestado) + Comite resolution for Mesa 3', () => {
    const mesa1Handoff: Mesa1ToMesa2Handoff = {
      handoffVersion: 1,
      origin: 'MESA1_CONTINUITY',
      sourceCaseId: 'SERVICIOS_CONTRATO_GOLDEN_V1',
      sourceMode: 'EVALUATION',
      routingAreaIds: ['rh', 'oic'],
      searchOutcome: 'COMPLETE',
      resolutionOutcome: 'CONTINUE_TO_MESA2',
      handedOffAt: '2026-12-01T12:00:00.000Z',
    };

    // Player leaves nom_curp unredacted (1 underRedaction) and hides nom_nombre (1 overRedaction)
    const marks: readonly PlayerRedactionMark[] = [
      { fieldId: 'nom_nombre', markerType: 'BLACK_CONFIDENTIAL' }, // sobretestado
      { fieldId: 'nom_rfc', markerType: 'BLACK_CONFIDENTIAL', tag: '[RFC]' },
      // nom_curp omitted -> subtestado
      { fieldId: 'nom_empleado', markerType: 'BLACK_CONFIDENTIAL', tag: '[ID EMPLEADO]' },
      { fieldId: 'nom_cuenta', markerType: 'BLACK_CONFIDENTIAL', tag: '[NÚMERO DE CUENTA]' },
      { fieldId: 'nom_prestamo', markerType: 'BLACK_CONFIDENTIAL', tag: '[DATO PATRIMONIAL]' },
      { fieldId: 'nom_firma', markerType: 'BLACK_CONFIDENTIAL', tag: '[FIRMA]' },
    ];

    const redactionResult = evaluateRedactions(
      PILOT_PAYROLL_DOCUMENT_ID,
      PILOT_UG_2026_0142_SEMANTIC_REGIONS,
      marks,
    );
    expect(redactionResult.underRedactions).toBe(1);
    expect(redactionResult.overRedactions).toBe(1);
    expect(redactionResult.hasPersonalDataLeak).toBe(true);
    expect(redactionResult.hasPublicObligationHidden).toBe(true);

    const comiteProposal: ComiteSessionProposal = {
      sessionFolio: 'CT-UG-2026-0142',
      sense: 'MODIFY',
      motivation: 'Se modifica para corregir el sobretestado del nombre, proteger la CURP y reservar como confidencial el pronunciamiento sobre denuncia en trámite sin sanción firme conforme al Criterio SO/005/2024.',
      selectedCriteria: ['Criterio SO/005/2024'],
      votes: [
        { memberId: 'PRESIDENCIA', vote: 'APPROVE' },
        { memberId: 'VOCAL_ABOGADO_GENERAL', vote: 'APPROVE' },
        { memberId: 'VOCAL_DEFENSORIA_DDHH', vote: 'APPROVE' },
        { memberId: 'SECRETARIA_TECNICA', vote: 'VOICE_ONLY' },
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
    const comiteResult = validateComiteResolution(comiteProposal);
    expect(comiteResult.valid).toBe(true);

    const handoff = buildMesa2ToMesa3Handoff({
      expedienteFolio: PILOT_CASE_UG_2026_0142_FOLIO,
      mesa1Handoff,
      documentId: PILOT_PAYROLL_DOCUMENT_ID,
      lockedMarks: marks,
      redactionResult,
      pruebaDeDanoInput: null,
      pruebaDeDanoResult: null,
      comiteProposal,
      comiteResult,
      sealedAt: '2026-12-01T12:15:00.000Z',
    });

    const store = createMesa2ExpedienteStore(createMemoryStorage());
    store.saveHandoff(handoff);
    const restored = store.loadHandoff();

    expect(restored).not.toBeNull();
    expect(restored?.mesa1Handoff.sourceCaseId).toBe('SERVICIOS_CONTRATO_GOLDEN_V1');
    expect(restored?.persistedErrorsForMesa3.underRedactions).toBe(1);
    expect(restored?.persistedErrorsForMesa3.overRedactions).toBe(1);
    expect(restored?.persistedErrorsForMesa3.leakedFieldIds).toEqual(['nom_curp']);
    expect(restored?.persistedErrorsForMesa3.overRedactedFieldIds).toEqual(['nom_nombre']);
    expect(restored?.comiteResult.sealText).toBe('COMITÉ DE TRANSPARENCIA UG · MODIFICADA');
    expect(createDirectPilotHandoff('2026-12-01T12:00:00.000Z').origin).toBe('DIRECT_PILOT');
  });
});
