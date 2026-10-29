import type { ActiveMesa1AttemptStore } from '../../../persistence/mesa1-attempt-store';
import { restoreMesa1Controller, serializeMesa1Controller, type Mesa1Controller, type Mesa1ControllerRestoreResult } from './Mesa1Controller';

export type RestoreActiveMesa1AttemptResult = Mesa1ControllerRestoreResult | { readonly ok: true; readonly controller: null };

export function persistActiveMesa1Attempt(controller: Mesa1Controller, store: ActiveMesa1AttemptStore): void {
  store.saveActive(serializeMesa1Controller(controller));
}

export function restoreActiveMesa1Attempt(store: ActiveMesa1AttemptStore): RestoreActiveMesa1AttemptResult {
  const checkpoint = store.loadActive();
  return checkpoint === null ? { ok: true, controller: null } : restoreMesa1Controller(checkpoint);
}
