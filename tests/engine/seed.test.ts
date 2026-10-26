import { describe, expect, it } from 'vitest';
import { createSeededRandom } from '../../src/engine/seed';

describe('deterministic session seed', () => {
  it('produces the same values and order for the same seed', () => {
    const first = createSeededRandom(12345);
    const second = createSeededRandom(12345);

    expect(Array.from({ length: 8 }, () => first.nextUint32())).toEqual(
      Array.from({ length: 8 }, () => second.nextUint32()),
    );

    const firstOrder = createSeededRandom(99).shuffle(['A', 'B', 'C', 'D']);
    const secondOrder = createSeededRandom(99).shuffle(['A', 'B', 'C', 'D']);
    expect(firstOrder).toEqual(secondOrder);
  });

  it('can produce different variants for different seeds', () => {
    const first = createSeededRandom(1);
    const second = createSeededRandom(2);

    expect(Array.from({ length: 5 }, () => first.nextUint32())).not.toEqual(
      Array.from({ length: 5 }, () => second.nextUint32()),
    );
  });

  it('keeps generated values within requested ranges', () => {
    const random = createSeededRandom(2026);

    expect(Array.from({ length: 20 }, () => random.integer(10, 20)).every((value) => value >= 10 && value <= 20)).toBe(true);
    expect(random.pick(['A', 'B', 'C'])).toMatch(/^[ABC]$/u);
  });
});
