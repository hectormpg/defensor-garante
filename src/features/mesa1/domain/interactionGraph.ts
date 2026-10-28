import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';

export type InteractionPointId = (typeof INTERACTION_POINT_IDS)[number];
export type PresentationVector3 = readonly [number, number, number];

export interface InteractionPoint {
  readonly id: InteractionPointId;
  readonly label: string;
  readonly purpose: string;
  readonly avatarPosition: PresentationVector3;
  readonly avatarFacing: number;
  readonly cameraPosition: PresentationVector3;
  readonly cameraTarget: PresentationVector3;
}

export interface DirectedTransition {
  readonly from: InteractionPointId;
  readonly to: InteractionPointId;
  readonly avatarPosition: PresentationVector3;
  readonly avatarFacing: number;
  readonly cameraPosition: PresentationVector3;
  readonly cameraTarget: PresentationVector3;
}

export interface OfficeInteractionState {
  readonly activePoint: InteractionPointId;
  readonly availablePoints: readonly InteractionPointId[];
  readonly transition: DirectedTransition | null;
}

export function createOfficeInteractionState(
  availablePoints: readonly InteractionPointId[] = INTERACTION_POINT_IDS,
  activePoint: InteractionPointId = 'INBOX',
): OfficeInteractionState {
  if (!INTERACTION_POINT_IDS.includes(activePoint)) {
    throw new RangeError(`Unknown interaction point ${activePoint}`);
  }
  if (!availablePoints.includes(activePoint)) {
    throw new Error(`Active interaction point ${activePoint} is disabled`);
  }
  for (const pointId of availablePoints) {
    if (!INTERACTION_POINT_IDS.includes(pointId)) {
      throw new RangeError(`Unknown interaction point ${pointId}`);
    }
  }

  return Object.freeze({
    activePoint,
    availablePoints: Object.freeze([...availablePoints]),
    transition: null,
  });
}

export function selectInteractionPoint(
  state: OfficeInteractionState,
  pointId: InteractionPointId,
): OfficeInteractionState {
  if (!INTERACTION_POINT_IDS.includes(pointId)) {
    throw new RangeError(`Unknown interaction point ${pointId}`);
  }
  if (!state.availablePoints.includes(pointId)) {
    throw new Error(`Interaction point ${pointId} is disabled`);
  }
  if (state.activePoint === pointId) return state;
  if (state.transition !== null) {
    throw new Error('A directed office transition is already in progress');
  }

  const target = INTERACTION_POINTS[pointId];
  return Object.freeze({
    ...state,
    transition: Object.freeze({
      from: state.activePoint,
      to: pointId,
      avatarPosition: target.avatarPosition,
      avatarFacing: target.avatarFacing,
      cameraPosition: target.cameraPosition,
      cameraTarget: target.cameraTarget,
    }),
  });
}

export function completeInteractionTransition(state: OfficeInteractionState): OfficeInteractionState {
  if (state.transition === null) return state;
  return Object.freeze({
    ...state,
    activePoint: state.transition.to,
    transition: null,
  });
}
