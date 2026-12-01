import type { PruebaDeDanoValidationResult } from './pruebaDeDanoValidator';

export type ComiteResolutionSense = 'CONFIRM' | 'MODIFY' | 'REVOKE';

export type ComiteMemberId =
  | 'PRESIDENCIA'
  | 'VOCAL_ABOGADO_GENERAL'
  | 'VOCAL_DEFENSORIA_DDHH'
  | 'SECRETARIA_TECNICA';

export interface ComiteMemberDefinition {
  readonly memberId: ComiteMemberId;
  readonly roleTitle: string;
  readonly officeName: string;
  readonly hasVoice: boolean;
  readonly hasVote: boolean;
}

/**
 * Integración colegiada oficial del Comité de Transparencia de la Universidad de Guanajuato:
 * 3 integrantes con voz y voto + Secretaría Técnica (UT) con voz sin voto.
 */
export const UG_COMITE_TRANSPARENCIA_COMPOSITION: readonly ComiteMemberDefinition[] = Object.freeze([
  Object.freeze({
    memberId: 'PRESIDENCIA',
    roleTitle: 'Presidencia',
    officeName: 'Secretaría General',
    hasVoice: true,
    hasVote: true,
  }),
  Object.freeze({
    memberId: 'VOCAL_ABOGADO_GENERAL',
    roleTitle: 'Vocalía 1',
    officeName: 'Oficina del Abogado General',
    hasVoice: true,
    hasVote: true,
  }),
  Object.freeze({
    memberId: 'VOCAL_DEFENSORIA_DDHH',
    roleTitle: 'Vocalía 2',
    officeName: 'Defensoría de los Derechos Humanos en el Entorno Universitario',
    hasVoice: true,
    hasVote: true,
  }),
  Object.freeze({
    memberId: 'SECRETARIA_TECNICA',
    roleTitle: 'Secretaría Técnica',
    officeName: 'Unidad de Transparencia (UT)',
    hasVoice: true,
    hasVote: false,
  }),
]);

export type ComiteVoteChoice = 'APPROVE' | 'REJECT' | 'ABSTAIN' | 'VOICE_ONLY';

export interface ComiteMemberVote {
  readonly memberId: ComiteMemberId;
  readonly vote: ComiteVoteChoice;
}

export interface ComiteCaseContext {
  readonly declaresInexistence: boolean;
  readonly declaresClassification: boolean;
  readonly isZeroStatisticalResult: boolean;
  readonly involvesPendingComplaintWithoutFinalSanction: boolean;
  readonly confirmsOrDeniesPendingComplaintExistence: boolean;
  readonly protectsPronouncementAsConfidential: boolean;
  readonly pruebaDeDanoResult?: PruebaDeDanoValidationResult | null;
}

export interface ComiteSessionProposal {
  readonly sessionFolio: string;
  readonly sense: ComiteResolutionSense;
  readonly motivation: string;
  readonly selectedCriteria: readonly string[];
  readonly votes: readonly ComiteMemberVote[];
  readonly context: ComiteCaseContext;
}

export type ComiteIncompatibilityCode =
  | 'INCOMPATIBLE_INEXISTENCE_AND_CLASSIFICATION'
  | 'ZERO_STATISTICAL_NO_INEXISTENCE_DECLARATION'
  | 'PENDING_COMPLAINT_MUST_BE_CONFIDENTIAL_PRONOUNCEMENT'
  | 'SECRETARIA_TECNICA_CANNOT_VOTE'
  | 'QUORUM_OR_MAJORITY_NOT_MET'
  | 'RESERVATION_WITHOUT_VALID_HARM_TEST'
  | 'MISSING_MOTIVATION';

export interface ComiteIssue {
  readonly code: ComiteIncompatibilityCode;
  readonly message: string;
  readonly normativeCriterion: string;
}

export interface ComiteResolutionEvaluation {
  readonly valid: boolean;
  readonly sense: ComiteResolutionSense;
  readonly votingApproveCount: number;
  readonly votingMembersPresent: number;
  readonly compositionSnapshot: readonly ComiteMemberDefinition[];
  readonly issues: readonly ComiteIssue[];
  readonly sealText: string | null;
}

export function validateComiteResolution(proposal: ComiteSessionProposal): ComiteResolutionEvaluation {
  const issues: ComiteIssue[] = [];
  const voteMap = new Map<ComiteMemberId, ComiteVoteChoice>();
  for (const entry of proposal.votes) {
    voteMap.set(entry.memberId, entry.vote);
  }

  const secretariaVote = voteMap.get('SECRETARIA_TECNICA');
  if (secretariaVote && secretariaVote !== 'VOICE_ONLY') {
    issues.push(
      Object.freeze({
        code: 'SECRETARIA_TECNICA_CANNOT_VOTE',
        message: 'La Unidad de Transparencia funge como Secretaría Técnica con voz pero sin voto.',
        normativeCriterion: 'Integración del Comité de Transparencia UG',
      }),
    );
  }

  const votingMembers: readonly ComiteMemberId[] = [
    'PRESIDENCIA',
    'VOCAL_ABOGADO_GENERAL',
    'VOCAL_DEFENSORIA_DDHH',
  ];
  let votingMembersPresent = 0;
  let votingApproveCount = 0;
  for (const memberId of votingMembers) {
    const choice = voteMap.get(memberId);
    if (choice && choice !== 'VOICE_ONLY') {
      votingMembersPresent += 1;
      if (choice === 'APPROVE') votingApproveCount += 1;
    }
  }

  if (votingMembersPresent < 2 || votingApproveCount < 2) {
    issues.push(
      Object.freeze({
        code: 'QUORUM_OR_MAJORITY_NOT_MET',
        message: 'El acuerdo colegiado requiere quórum y mayoría de al menos 2 de los 3 integrantes con voto.',
        normativeCriterion: 'Regla de votación colegiada del Comité UG',
      }),
    );
  }

  if (proposal.motivation.trim().length < 20) {
    issues.push(
      Object.freeze({
        code: 'MISSING_MOTIVATION',
        message: 'El acuerdo del Comité debe expresar motivación jurídica suficiente.',
        normativeCriterion: 'Deber de fundamentación y motivación',
      }),
    );
  }

  const { context, sense } = proposal;

  // Regla 1: Criterio 1/16 IACIP / SO-012-2023 — Inexistencia + Clasificación simultáneas son incompatibles.
  if (context.declaresInexistence && context.declaresClassification && sense === 'CONFIRM') {
    issues.push(
      Object.freeze({
        code: 'INCOMPATIBLE_INEXISTENCE_AND_CLASSIFICATION',
        message: 'No puede confirmarse simultáneamente la inexistencia y la clasificación de la misma información: lo inexistente no puede clasificarse.',
        normativeCriterion: 'Criterio 1/16 IACIP / Acuerdo SO-012-2023',
      }),
    );
  }

  // Regla 2: Cero estadístico no requiere declaratoria de inexistencia.
  if (context.isZeroStatisticalResult && context.declaresInexistence && sense === 'CONFIRM') {
    issues.push(
      Object.freeze({
        code: 'ZERO_STATISTICAL_NO_INEXISTENCE_DECLARATION',
        message: 'El cero estadístico es un dato informativo válido que debe entregarse directamente y no requiere declaratoria formal de inexistencia.',
        normativeCriterion: 'Criterio sobre Cero Estadístico',
      }),
    );
  }

  // Regla 3: Criterio SO/005/2024 — Denuncias en trámite sin sanción firme requieren confidencialidad del pronunciamiento.
  if (
    context.involvesPendingComplaintWithoutFinalSanction &&
    (context.confirmsOrDeniesPendingComplaintExistence || !context.protectsPronouncementAsConfidential) &&
    sense === 'CONFIRM'
  ) {
    issues.push(
      Object.freeze({
        code: 'PENDING_COMPLAINT_MUST_BE_CONFIDENTIAL_PRONOUNCEMENT',
        message: 'Tratándose de denuncias en trámite sin sanción firme, no debe confirmarse ni negarse su existencia; procede confirmar o modificar hacia la confidencialidad del pronunciamiento.',
        normativeCriterion: 'Criterio SO/005/2024',
      }),
    );
  }

  // Regla 4: Si hay clasificación con Prueba de Daño inválida y se intenta confirmar.
  if (
    context.declaresClassification &&
    context.pruebaDeDanoResult &&
    !context.pruebaDeDanoResult.valid &&
    sense === 'CONFIRM'
  ) {
    issues.push(
      Object.freeze({
        code: 'RESERVATION_WITHOUT_VALID_HARM_TEST',
        message: 'No puede confirmarse una clasificación de reserva sin una Prueba de Daño válida y libre de excepciones absolutas.',
        normativeCriterion: 'Validación de Prueba de Daño y excepciones absolutas',
      }),
    );
  }

  const valid = issues.length === 0;
  const senseLabel = sense === 'CONFIRM' ? 'CONFIRMADA' : sense === 'MODIFY' ? 'MODIFICADA' : 'REVOCADA';

  return Object.freeze({
    valid,
    sense,
    votingApproveCount,
    votingMembersPresent,
    compositionSnapshot: UG_COMITE_TRANSPARENCIA_COMPOSITION,
    issues: Object.freeze(issues),
    sealText: valid ? `COMITÉ DE TRANSPARENCIA UG · ${senseLabel}` : null,
  });
}
