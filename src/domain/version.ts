export interface SemanticVersion {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
}

function isVersionComponent(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

export function createSemanticVersion(major: number, minor: number, patch: number): SemanticVersion {
  if (![major, minor, patch].every(isVersionComponent)) {
    throw new TypeError('Semantic version components must be non-negative safe integers');
  }

  return Object.freeze({ major, minor, patch });
}
