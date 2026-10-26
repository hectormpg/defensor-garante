import { describe, expect, it } from 'vitest';
import { createSemanticVersion } from '../../src/domain/version';

describe('semantic versions', () => {
  it('creates a version from non-negative integer components', () => {
    expect(createSemanticVersion(1, 2, 3)).toEqual({ major: 1, minor: 2, patch: 3 });
    expect(createSemanticVersion(0, 0, 0)).toEqual({ major: 0, minor: 0, patch: 0 });
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects an invalid version component: %s',
    (component) => {
      expect(() => createSemanticVersion(component, 0, 0)).toThrow();
      expect(() => createSemanticVersion(0, component, 0)).toThrow();
      expect(() => createSemanticVersion(0, 0, component)).toThrow();
    },
  );
});
