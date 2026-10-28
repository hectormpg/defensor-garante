import { createMesa1CompetencyId } from '../foundationAdapter';
import type { Mesa1EvaluationProfile, Mesa1RosterSlot } from '../domain/caseRoster';

function slot(
  familyId: Mesa1RosterSlot['familyId'],
  difficulty: Mesa1RosterSlot['difficulty'],
  competencyId: string,
): Mesa1RosterSlot {
  return Object.freeze({
    familyId,
    difficulty,
    competencyIds: Object.freeze([createMesa1CompetencyId(competencyId)]),
  });
}

export const MESA1_EVALUATION_PROFILE: Mesa1EvaluationProfile = Object.freeze({
  profileId: 'MESA1_PILOT_V1',
  caseCount: 6,
  slots: Object.freeze([
    slot('NOMINA', 1, 'C1'),
    slot('SERVICIOS_PROFESIONALES', 1, 'C2'),
    slot('BECA_APOYO', 2, 'C3'),
    slot('NOMINA', 2, 'C2'),
    slot('SERVICIOS_PROFESIONALES', 3, 'C1'),
    slot('BECA_APOYO', 3, 'C3'),
  ]),
});
