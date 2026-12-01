import type { InteractionPointId } from '../domain/interactionGraph';

export const MESA1_TRANSITION_DURATION_MS = 520;

export interface InteractionTransitionScheduler {
  select(pointId: InteractionPointId, onComplete: (pointId: InteractionPointId) => void, onStateChange?: (transitioning: boolean, pointId: InteractionPointId) => void): boolean;
  isTransitioning(): boolean;
  cancel(): void;
}

export function createInteractionTransitionScheduler(reducedMotion: boolean): InteractionTransitionScheduler {
  let transitioning = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  return {
    select(pointId, onComplete, onStateChange) {
      if (transitioning) return false;
      transitioning = true;
      onStateChange?.(true, pointId);
      timer = setTimeout(() => {
        timer = null;
        transitioning = false;
        onStateChange?.(false, pointId);
        onComplete(pointId);
      }, reducedMotion ? 0 : MESA1_TRANSITION_DURATION_MS);
      return true;
    },
    isTransitioning: () => transitioning,
    cancel() {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      transitioning = false;
    },
  };
}

const schedulerCache = new WeakMap<(pointId: InteractionPointId) => void, Map<boolean, InteractionTransitionScheduler>>();

export function getInteractionTransitionScheduler(
  owner: (pointId: InteractionPointId) => void,
  reducedMotion: boolean,
): InteractionTransitionScheduler {
  let schedulers = schedulerCache.get(owner);
  if (!schedulers) {
    schedulers = new Map();
    schedulerCache.set(owner, schedulers);
  }
  let scheduler = schedulers.get(reducedMotion);
  if (!scheduler) {
    scheduler = createInteractionTransitionScheduler(reducedMotion);
    schedulers.set(reducedMotion, scheduler);
  }
  return scheduler;
}

export interface InteractionOverlayProps {
  readonly pointLabel: string | null;
  readonly transitioning: boolean;
}

export function InteractionOverlay({ pointLabel, transitioning }: InteractionOverlayProps): React.JSX.Element | null {
  if (!transitioning || !pointLabel) return null;
  return (
    <div className="mesa1-office__transition" role="status" aria-live="polite">
      Acercándose a {pointLabel}…
    </div>
  );
}
