export const MESA1_PROGRESSION_IDS = [
  'UT_FOUNDATIONS',
  'UT_APPLICATION',
  'PUBLIC_VERSION',
  'COMMITTEE',
  'INTEGRATION',
  'GUARANTEE_AUTHORITY',
] as const;

export type Mesa1ProgressionId = (typeof MESA1_PROGRESSION_IDS)[number];

export interface Mesa1ProgressionBlock {
  readonly id: Mesa1ProgressionId;
  readonly label: string;
  readonly playable: boolean;
}

export const MESA1_PROGRESSION: readonly Mesa1ProgressionBlock[] = Object.freeze([
  Object.freeze({ id: 'UT_FOUNDATIONS', label: 'UT Foundations', playable: true }),
  Object.freeze({ id: 'UT_APPLICATION', label: 'UT Application', playable: true }),
  Object.freeze({ id: 'PUBLIC_VERSION', label: 'Public Version', playable: false }),
  Object.freeze({ id: 'COMMITTEE', label: 'Committee', playable: false }),
  Object.freeze({ id: 'INTEGRATION', label: 'Integration', playable: false }),
  Object.freeze({ id: 'GUARANTEE_AUTHORITY', label: 'Guarantee Authority', playable: false }),
]);

export interface Mesa1ProgressionStatus extends Mesa1ProgressionBlock {
  readonly unlocked: boolean;
  readonly prerequisiteIds: readonly Mesa1ProgressionId[];
}

export function getMesa1ProgressionStatus(
  id: Mesa1ProgressionId,
  accreditedBlocks: Partial<Record<Mesa1ProgressionId, boolean>>,
): Mesa1ProgressionStatus {
  const index = MESA1_PROGRESSION.findIndex((block) => block.id === id);
  if (index < 0) throw new TypeError(`Unknown Mesa 1 progression block: ${id}`);
  const block = MESA1_PROGRESSION[index];
  const prerequisiteIds = MESA1_PROGRESSION.slice(0, index).map(({ id: priorId }) => priorId);
  return Object.freeze({
    ...block,
    unlocked: prerequisiteIds.every((prerequisiteId) => accreditedBlocks[prerequisiteId] === true),
    prerequisiteIds: Object.freeze(prerequisiteIds),
  });
}
