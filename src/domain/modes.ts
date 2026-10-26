export const PLAYER_MODES = ['PRACTICE', 'EVALUATION'] as const;

export type PlayerMode = (typeof PLAYER_MODES)[number];

export function isPlayerMode(value: unknown): value is PlayerMode {
  return typeof value === 'string' && PLAYER_MODES.some((mode) => mode === value);
}
