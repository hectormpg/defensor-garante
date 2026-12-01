/** Semantic interaction contracts; no rendering or legal evaluation dependencies. */
export type GameStageId = 'RECEPTION' | 'ROUTING' | 'SEARCH' | 'RESPONSE';

interface DecisionScope {
  readonly stageId: GameStageId;
  readonly groupId: string;
}

export interface SingleDecision extends DecisionScope {
  readonly kind: 'SINGLE';
  readonly selectedId: string;
}

export interface MultiDecision extends DecisionScope {
  readonly kind: 'MULTI';
  readonly selectedIds: readonly string[];
}

export type StructuredGameDecision = SingleDecision | MultiDecision;

/** Case authoring supplies these IDs explicitly, separately for each decision. */
export interface DecisionCatalog extends DecisionScope {
  readonly kind: StructuredGameDecision['kind'];
  readonly allowedIds: readonly string[];
}

/** Submission completeness and membership only; never correctness or score. */
export function isDecisionSelectionValid(catalog: DecisionCatalog, decision: StructuredGameDecision): boolean {
  if (catalog.stageId !== decision.stageId || catalog.groupId !== decision.groupId || catalog.kind !== decision.kind) return false;
  const ids = decision.kind === 'SINGLE' ? [decision.selectedId] : decision.selectedIds;
  return ids.length > 0 && new Set(ids).size === ids.length && ids.every((id) => id.length > 0 && catalog.allowedIds.includes(id));
}
