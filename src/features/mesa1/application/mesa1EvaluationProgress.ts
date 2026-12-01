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
  readonly searchState: 'ASSESSMENT_OPEN' | 'RECOVERY_REQUIRED' | 'SEARCH_COMPLETE' | 'RECOVERY_RESOLVED' | 'RECOVERY_UNRESOLVED';
}

export function projectMesa1EvaluationProgress(controller: Mesa1Controller): Mesa1EvaluationProgress {
  const { attempt, decisions } = controller.getSnapshot();
  const caseId = attempt.roster[0]?.caseDefinition.caseId;
  const caseDecisions = decisions.filter((decision) => decision.caseId === caseId);
  const submitted = STAGES.filter(({ decisionPointId }) => caseDecisions.some((decision) => decision.decisionPointId === decisionPointId));
  const searchAssessment = caseDecisions.find(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment');
  const assessment = typeof searchAssessment?.selectedValue === 'object' && searchAssessment.selectedValue !== null
    ? (searchAssessment.selectedValue as Record<string, unknown>).assessment
    : undefined;
  const recovery = caseDecisions.find(({ decisionPointId }) => decisionPointId === 'mesa1-search-recovery');
  const recoveryOptions = attempt.roster[0]?.options.searchRecoveryActions;
  const recoveryRequired = (recoveryOptions?.length ?? 0) > 0 && assessment === 'INSUFFICIENT';
  const searchComplete = searchAssessment !== undefined && (!recoveryRequired || recovery !== undefined);
  const completedStageCount = (caseDecisions.some(({ decisionPointId }) => decisionPointId === 'mesa1-request-triage') ? 1 : 0) +
    (caseDecisions.some(({ decisionPointId }) => decisionPointId === 'mesa1-area-routing') ? 1 : 0) +
    (searchComplete ? 1 : 0) +
    (caseDecisions.some(({ decisionPointId }) => decisionPointId === 'mesa1-response-outcome') ? 1 : 0);
  const nextIndex = Math.min(completedStageCount, STAGES.length);
  const nextStage = STAGE_NAMES[nextIndex];
  const availableCount = nextStage === 'SEARCH' ? 3 : nextIndex < STAGES.length ? nextIndex + 1 : STAGES.length;
  const searchState = !searchAssessment ? 'ASSESSMENT_OPEN'
    : recoveryRequired && !recovery ? 'RECOVERY_REQUIRED'
      : recovery ? ((recovery.selectedValue as { actionId?: unknown }).actionId === attempt.roster[0]?.expectedDecisions?.searchRecoveryAction ? 'RECOVERY_RESOLVED' : 'RECOVERY_UNRESOLVED')
        : 'SEARCH_COMPLETE';
  return Object.freeze({
    submittedPoints: Object.freeze(submitted.map(({ pointId }) => pointId)),
    availablePoints: Object.freeze(STAGES.slice(0, availableCount).map(({ pointId }) => pointId)),
    nextStage,
    canFinalize: controller.canFinalizeEvaluation(),
    searchState,
  });
}
