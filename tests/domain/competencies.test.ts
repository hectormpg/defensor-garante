import { describe, expect, it } from 'vitest';
import { BASELINE_COMPETENCIES } from '../../src/domain/competencies';

describe('baseline competencies', () => {
  it('assigns every competency a unique stable ID', () => {
    const ids = BASELINE_COMPETENCIES.map((competency) => competency.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('contains exactly the twelve baseline competencies in order', () => {
    expect(BASELINE_COMPETENCIES).toHaveLength(12);
    expect(BASELINE_COMPETENCIES.map(({ id }) => id)).toEqual(
      Array.from({ length: 12 }, (_, index) => `C${index + 1}`),
    );
    expect(BASELINE_COMPETENCIES.every(({ name, description }) => name.length > 0 && description.length > 0)).toBe(true);
  });
});
