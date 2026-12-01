import { describe, expect, it } from 'vitest';
import { isDecisionSelectionValid, type DecisionCatalog, type MultiDecision } from './gameInteraction';

describe('semantic game interaction contract', () => {
  const catalog: DecisionCatalog = { stageId: 'RECEPTION', groupId: 'requested-information', kind: 'MULTI', allowedIds: ['contract', 'format'] };
  const selection: MultiDecision = { stageId: 'RECEPTION', groupId: 'requested-information', kind: 'MULTI', selectedIds: ['contract', 'format'] };

  it('accepts semantic sets independently of order and preserves caller data', () => {
    const reversed = Object.freeze(['format', 'contract']);
    expect(isDecisionSelectionValid(catalog, selection)).toBe(true);
    expect(isDecisionSelectionValid(catalog, { ...selection, selectedIds: reversed })).toBe(true);
    expect(reversed).toEqual(['format', 'contract']);
  });

  it('rejects another stage or group even when the IDs match', () => {
    expect(isDecisionSelectionValid(catalog, { ...selection, stageId: 'SEARCH' })).toBe(false);
    expect(isDecisionSelectionValid(catalog, { ...selection, groupId: 'search-gaps' })).toBe(false);
  });

  it('rejects unknown IDs, visible labels, duplicates and empty submissions', () => {
    for (const selectedIds of [['other'], ['Contract label'], ['contract', 'contract'], []]) {
      expect(isDecisionSelectionValid(catalog, { ...selection, selectedIds })).toBe(false);
    }
  });

  it('enforces single selection and matching cardinality', () => {
    const single: DecisionCatalog = { ...catalog, kind: 'SINGLE' };
    expect(isDecisionSelectionValid(single, { ...selection, kind: 'SINGLE', selectedId: 'contract' })).toBe(true);
    expect(isDecisionSelectionValid(single, { ...selection, kind: 'SINGLE', selectedId: '' })).toBe(false);
    expect(isDecisionSelectionValid(single, selection)).toBe(false);
  });
});
