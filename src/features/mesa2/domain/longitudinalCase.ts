import type { ComiteResolutionEvaluation, ComiteSessionProposal } from './comiteResolutionContract';
import type { PruebaDeDanoInput, PruebaDeDanoValidationResult } from './pruebaDeDanoValidator';
import type { PlayerRedactionMark, RedactionEvaluationResult } from './redactionEngine';
import type { CleanDocumentRenderModel } from './semanticRegion';

export interface Mesa1ToMesa2Handoff {
  readonly handoffVersion: 1;
  readonly origin: 'MESA1_CONTINUITY' | 'DIRECT_PILOT';
  readonly sourceCaseId: string;
  readonly sourceMode: 'PRACTICE' | 'EVALUATION';
  readonly routingAreaIds: readonly string[];
  readonly searchOutcome: string;
  readonly resolutionOutcome: 'CONTINUE_TO_MESA2' | 'PILOT_DIRECT';
  readonly handedOffAt: string;
  readonly receptionFolio?: string;
  readonly outputLabel?: string;
  readonly verdictLabel?: string;
  readonly viewPreference?: '3D' | '2D';
}

export interface Mesa2ToMesa3Handoff {
  readonly handoffVersion: 1;
  readonly expedienteFolio: string;
  readonly mesa1Handoff: Mesa1ToMesa2Handoff;
  readonly documentId: string;
  readonly lockedMarks: readonly PlayerRedactionMark[];
  readonly redactionResult: RedactionEvaluationResult;
  readonly pruebaDeDanoInput: PruebaDeDanoInput | null;
  readonly pruebaDeDanoResult: PruebaDeDanoValidationResult | null;
  readonly comiteProposal: ComiteSessionProposal;
  readonly comiteResult: ComiteResolutionEvaluation;
  readonly persistedErrorsForMesa3: {
    readonly underRedactions: number;
    readonly overRedactions: number;
    readonly markerMismatches: number;
    readonly invalidTemporalityCount: number;
    readonly hasPersonalDataLeak: boolean;
    readonly hasPublicObligationHidden: boolean;
    readonly leakedFieldIds: readonly string[];
    readonly overRedactedFieldIds: readonly string[];
  };
  readonly sealedAt: string;
}

export interface Mesa2PilotCaseDefinition {
  readonly expedienteFolio: string;
  readonly title: string;
  readonly requestNarrative: string;
  readonly pendingComplaintSummary: string;
  readonly cleanDocument: CleanDocumentRenderModel;
}

export function createDirectPilotHandoff(now = '2026-12-01T12:00:00.000Z'): Mesa1ToMesa2Handoff {
  return Object.freeze({
    handoffVersion: 1,
    origin: 'DIRECT_PILOT',
    sourceCaseId: 'UG-2026-0142',
    sourceMode: 'PRACTICE',
    routingAreaIds: Object.freeze(['rh-ug', 'organo-interno-control-ug']),
    searchOutcome: 'TURNADO_RECIBIDO_EN_MESA2',
    resolutionOutcome: 'PILOT_DIRECT',
    handedOffAt: now,
  });
}

export function buildMesa2ToMesa3Handoff(input: {
  readonly expedienteFolio: string;
  readonly mesa1Handoff: Mesa1ToMesa2Handoff;
  readonly documentId: string;
  readonly lockedMarks: readonly PlayerRedactionMark[];
  readonly redactionResult: RedactionEvaluationResult;
  readonly pruebaDeDanoInput: PruebaDeDanoInput | null;
  readonly pruebaDeDanoResult: PruebaDeDanoValidationResult | null;
  readonly comiteProposal: ComiteSessionProposal;
  readonly comiteResult: ComiteResolutionEvaluation;
  readonly sealedAt: string;
}): Mesa2ToMesa3Handoff {
  if (!input.comiteResult.valid) {
    throw new Error('Cannot seal Mesa2ToMesa3Handoff while Comite resolution is invalid');
  }

  const leakedFieldIds = Object.freeze(
    input.redactionResult.findings
      .filter((item) => item.kind === 'UNDER_REDACTION')
      .map((item) => item.fieldId),
  );
  const overRedactedFieldIds = Object.freeze(
    input.redactionResult.findings
      .filter((item) => item.kind === 'OVER_REDACTION')
      .map((item) => item.fieldId),
  );

  return Object.freeze({
    handoffVersion: 1,
    expedienteFolio: input.expedienteFolio,
    mesa1Handoff: Object.freeze({
      ...input.mesa1Handoff,
      routingAreaIds: Object.freeze([...input.mesa1Handoff.routingAreaIds]),
    }),
    documentId: input.documentId,
    lockedMarks: Object.freeze(input.lockedMarks.map((mark) => Object.freeze({ ...mark }))),
    redactionResult: input.redactionResult,
    pruebaDeDanoInput: input.pruebaDeDanoInput ? Object.freeze({ ...input.pruebaDeDanoInput }) : null,
    pruebaDeDanoResult: input.pruebaDeDanoResult,
    comiteProposal: input.comiteProposal,
    comiteResult: input.comiteResult,
    persistedErrorsForMesa3: Object.freeze({
      underRedactions: input.redactionResult.underRedactions,
      overRedactions: input.redactionResult.overRedactions,
      markerMismatches: input.redactionResult.markerMismatches,
      invalidTemporalityCount: input.redactionResult.invalidTemporalityCount,
      hasPersonalDataLeak: input.redactionResult.hasPersonalDataLeak,
      hasPublicObligationHidden: input.redactionResult.hasPublicObligationHidden,
      leakedFieldIds,
      overRedactedFieldIds,
    }),
    sealedAt: input.sealedAt,
  });
}
