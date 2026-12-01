import { describe, expect, it } from 'vitest';
import {
  UG_COMITE_TRANSPARENCIA_COMPOSITION,
  validateComiteResolution,
  type ComiteSessionProposal,
} from './comiteResolutionContract';
import { validatePruebaDeDano } from './pruebaDeDanoValidator';

const standardVotes = [
  { memberId: 'PRESIDENCIA', vote: 'APPROVE' },
  { memberId: 'VOCAL_ABOGADO_GENERAL', vote: 'APPROVE' },
  { memberId: 'VOCAL_DEFENSORIA_DDHH', vote: 'APPROVE' },
  { memberId: 'SECRETARIA_TECNICA', vote: 'VOICE_ONLY' },
] as const;

const baseProposal: ComiteSessionProposal = {
  sessionFolio: 'CT-UG-2026-0142',
  sense: 'CONFIRM',
  motivation: 'El Comité clasifica como confidencial el pronunciamiento sobre existencia o inexistencia de denuncias en trámite sin sanción firme.',
  selectedCriteria: ['Criterio SO/005/2024'],
  votes: standardVotes,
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

describe('ComiteResolutionContract (Comité de Transparencia UG)', () => {
  it('models the exact UG committee composition (Presidencia, Abogado General, Defensoría DDHH + UT Secretaría Técnica without vote)', () => {
    expect(UG_COMITE_TRANSPARENCIA_COMPOSITION).toHaveLength(4);
    const voting = UG_COMITE_TRANSPARENCIA_COMPOSITION.filter((m) => m.hasVote);
    const voiceOnly = UG_COMITE_TRANSPARENCIA_COMPOSITION.filter((m) => !m.hasVote);

    expect(voting.map((m) => m.officeName)).toEqual([
      'Secretaría General',
      'Oficina del Abogado General',
      'Defensoría de los Derechos Humanos en el Entorno Universitario',
    ]);
    expect(voiceOnly.map((m) => m.officeName)).toEqual(['Unidad de Transparencia (UT)']);
    expect(voiceOnly[0]?.hasVoice).toBe(true);
  });

  it('rejects any vote cast by Secretaría Técnica (UT)', () => {
    const result = validateComiteResolution({
      ...baseProposal,
      votes: [
        { memberId: 'PRESIDENCIA', vote: 'APPROVE' },
        { memberId: 'VOCAL_ABOGADO_GENERAL', vote: 'APPROVE' },
        { memberId: 'VOCAL_DEFENSORIA_DDHH', vote: 'ABSTAIN' },
        { memberId: 'SECRETARIA_TECNICA', vote: 'APPROVE' },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.code)).toContain('SECRETARIA_TECNICA_CANNOT_VOTE');
  });

  it('rejects confirming simultaneous inexistence and classification (Criterio 1/16 IACIP / SO-012-2023), while allowing REVOKE/MODIFY', () => {
    const confirmed = validateComiteResolution({
      ...baseProposal,
      sense: 'CONFIRM',
      context: {
        ...baseProposal.context,
        declaresInexistence: true,
        declaresClassification: true,
        involvesPendingComplaintWithoutFinalSanction: false,
      },
    });
    const revoked = validateComiteResolution({
      ...baseProposal,
      sense: 'REVOKE',
      context: {
        ...baseProposal.context,
        declaresInexistence: true,
        declaresClassification: true,
        involvesPendingComplaintWithoutFinalSanction: false,
      },
    });

    expect(confirmed.valid).toBe(false);
    expect(confirmed.issues.map((i) => i.code)).toContain('INCOMPATIBLE_INEXISTENCE_AND_CLASSIFICATION');
    expect(revoked.valid).toBe(true);
    expect(revoked.sealText).toBe('COMITÉ DE TRANSPARENCIA UG · REVOCADA');
  });

  it('rejects confirming an inexistence declaration for a zero statistical result', () => {
    const result = validateComiteResolution({
      ...baseProposal,
      sense: 'CONFIRM',
      context: {
        ...baseProposal.context,
        declaresInexistence: true,
        declaresClassification: false,
        isZeroStatisticalResult: true,
        involvesPendingComplaintWithoutFinalSanction: false,
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.code)).toContain('ZERO_STATISTICAL_NO_INEXISTENCE_DECLARATION');
  });

  it('enforces Criterio SO/005/2024 confidentiality for pending complaints without final sanction', () => {
    const invalidLeak = validateComiteResolution({
      ...baseProposal,
      sense: 'CONFIRM',
      context: {
        ...baseProposal.context,
        confirmsOrDeniesPendingComplaintExistence: true,
        protectsPronouncementAsConfidential: false,
      },
    });
    const validProtection = validateComiteResolution(baseProposal);

    expect(invalidLeak.valid).toBe(false);
    expect(invalidLeak.issues.map((i) => i.code)).toContain('PENDING_COMPLAINT_MUST_BE_CONFIDENTIAL_PRONOUNCEMENT');

    expect(validProtection.valid).toBe(true);
    expect(validProtection.sealText).toBe('COMITÉ DE TRANSPARENCIA UG · CONFIRMADA');
  });

  it('blocks confirming a reservation backed by an invalid PruebaDeDanoValidationResult', () => {
    const badHarmTest = validatePruebaDeDano({
      legalCause: 'Reserva',
      realDemonstrableRisk: 'corto',
      harmExceedsPublicInterest: '',
      leastRestrictiveMeans: '',
      initialYears: 5,
      involvesGrossHumanRightsViolations: false,
      involvesAccreditedCorruptionActs: true,
    });

    const result = validateComiteResolution({
      ...baseProposal,
      sense: 'CONFIRM',
      context: {
        ...baseProposal.context,
        involvesPendingComplaintWithoutFinalSanction: false,
        pruebaDeDanoResult: badHarmTest,
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues.map((i) => i.code)).toContain('RESERVATION_WITHOUT_VALID_HARM_TEST');
  });
});
