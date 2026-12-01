import { describe, expect, it } from 'vitest';
import { createMesa1Random } from '../../foundationAdapter';
import { createMesa1CaseVariants } from './index';
import { evaluateMesa1StructuredSelection, orderMesa1Options } from './structuredOptions';
import { createFoundationBundle } from '../../../../knowledge/fixtures/foundation-bundle';

describe('structured case options', () => {
  const variants = createMesa1CaseVariants(createFoundationBundle());

  it('defines requested information options on each case variant', () => {
    expect(variants.every(({ options }) => options.requestedInformation.length > 0)).toBe(true);
    expect(variants[0].options.requestedInformation[0]).toMatchObject({ id: expect.any(String), label: expect.any(String) });
  });

  it('evaluates stable semantic IDs independently of visible labels and order', () => {
    const option = variants[0].options.requestedInformation[0];
    const expected = [option.id];
    expect(evaluateMesa1StructuredSelection([option.id], expected)).toBe(true);
    expect(evaluateMesa1StructuredSelection([option.label], expected)).toBe(false);
    expect(evaluateMesa1StructuredSelection([option.id], expected)).toBe(true);
  });

  it('reproduces option order for one seed and permits another semantic-preserving order', () => {
    const options = variants[0].options.requestedInformation;
    const first = orderMesa1Options(options, createMesa1Random(184));
    expect(orderMesa1Options(options, createMesa1Random(184)).map(({ id }) => id)).toEqual(first.map(({ id }) => id));
    const other = orderMesa1Options(options, createMesa1Random(185));
    expect([...other.map(({ id }) => id)].sort()).toEqual([...options.map(({ id }) => id)].sort());
  });
});
