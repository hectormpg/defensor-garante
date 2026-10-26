import { describe, expect, it } from 'vitest';
import { createSourceId } from '../../src/domain/identifiers';
import { createLegalReference } from '../../src/knowledge/legal-references';
import { createLegalSource, type LegalSourceInput } from '../../src/knowledge/sources';

const currentSource: LegalSourceInput = {
  sourceId: createSourceId('law-access-v1'),
  title: 'Ley de acceso a la información',
  jurisdiction: 'MX-XX',
  issuer: 'Congreso local',
  kind: 'LAW',
  status: 'IN_FORCE',
  publicationDate: '2025-01-10',
  officialLocator: 'https://example.invalid/law-access',
  alerts: [],
  temporalScope: { effectiveFrom: '2025-01-11' },
};

describe('legal sources and references', () => {
  it('rejects a legal reference that points to a missing source', () => {
    const missingSourceId = createSourceId('missing-source');

    expect(() =>
      createLegalReference(
        {
          referenceId: 'ref-1',
          sourceId: missingSourceId,
          locator: 'Article 1',
          proposition: 'Synthetic proposition for contract testing.',
          status: 'CURRENT',
        },
        [],
      ),
    ).toThrow(/source/i);
  });

  it('preserves a historical source period and its review alert', () => {
    const source = createLegalSource({
      ...currentSource,
      status: 'HISTORICAL',
      temporalScope: { effectiveFrom: '2018-01-01', effectiveTo: '2024-12-31' },
      alerts: ['Verify whether the cited provision remains applicable.'],
    });

    expect(source.status).toBe('HISTORICAL');
    expect(source.temporalScope).toEqual({ effectiveFrom: '2018-01-01', effectiveTo: '2024-12-31' });
    expect(source.alerts).toEqual(['Verify whether the cited provision remains applicable.']);
  });
});
