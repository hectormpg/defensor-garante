const MAX_SEED = 0xffff_ffff;

export interface SeededRandom {
  nextUint32(): number;
  nextFloat(): number;
  integer(minInclusive: number, maxInclusive: number): number;
  pick<T>(values: readonly T[]): T;
  shuffle<T>(values: readonly T[]): T[];
}

export function createSeededRandom(seed: number): SeededRandom {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > MAX_SEED) {
    throw new RangeError(`Seed must be an integer from 0 to ${MAX_SEED}`);
  }

  let state = seed >>> 0;

  const nextUint32 = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return (value ^ (value >>> 14)) >>> 0;
  };

  const nextFloat = (): number => nextUint32() / 0x1_0000_0000;

  const integer = (minInclusive: number, maxInclusive: number): number => {
    if (
      !Number.isSafeInteger(minInclusive) ||
      !Number.isSafeInteger(maxInclusive) ||
      maxInclusive < minInclusive ||
      maxInclusive - minInclusive >= 0x1_0000_0000
    ) {
      throw new RangeError('Expected an inclusive range of safe integers spanning less than 2^32 values');
    }
    return minInclusive + Math.floor(nextFloat() * (maxInclusive - minInclusive + 1));
  };

  const pick = <T>(values: readonly T[]): T => {
    if (values.length === 0) {
      throw new RangeError('Cannot select from an empty collection');
    }
    return values[integer(0, values.length - 1)];
  };

  const shuffle = <T>(values: readonly T[]): T[] => {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = integer(0, index);
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  };

  return Object.freeze({ nextUint32, nextFloat, integer, pick, shuffle });
}
