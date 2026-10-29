import type { InteractionPointId } from '../domain/interactionGraph';
import type { Mesa1Controller } from './Mesa1Controller';

const STAGES = Object.freeze([
  { decisionPointId: 'mesa1-request-triage', pointId: 'INBOX' },
  { decisionPointId: 'mesa1-area-routing', pointId: 'AREA_DIRECTORY' },
  { decisionPointId: 'mesa1-search-assessment', pointId: 'ARCHIVE' },
  { decisionPointId: 'mesa1-response-outcome', pointId: 'OUTPUT' },
] as const satisfies readonly { readonly decisionPointId: string; readonly pointId: InteractionPointId }[]);

export type Mesa1EvaluationStageName = 'RECEPTION' | 'ROUTING' | 'SEARCH' | 'RESPONSE' | 'FINALIZE';

const STAGE_NAMES: readonly Mesa1EvaluationStageName[] = ['RECEPTION', 'ROUTING', 'SEARCH', 'RESPONSE', 'FINALIZE'];

export interface Mesa1EvaluationProgress {
  readonly submittedPoints: readonly InteractionPointId[];
  readonly availablePoints: readonly InteractionPointId[];
  readonly nextStage: Mesa1EvaluationStageName;
  readonly canFinalize: boolean;
}

export function projectMesa1EvaluationProgress(controller: Mesa1Controller): Mesa1EvaluationProgress {
  const { attempt, decisions } = controller.getSnapshot();
  const caseId = attempt.roster[0]?.caseDefinition.caseId;
  const submitted = STAGES.filter(({ decisionPointId }) => decisions.some((decision) => decision.caseId === caseId && decision.decisionPointId === decisionPointId));
  const nextIndex = Math.min(submitted.length, STAGES.length);
  return Object.freeze({
    submittedPoints: Object.freeze(submitted.map(({ pointId }) => pointId)),
    availablePoints: Object.freeze(STAGES.slice(0, Math.min(nextIndex + 1, STAGES.length)).map(({ pointId }) => pointId)),
    nextStage: STAGE_NAMES[nextIndex],
    canFinalize: controller.canFinalizeEvaluation(),
  });
}
