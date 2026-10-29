import { describe, expect, it } from 'vitest';
import { goldenContractCase } from './goldenContractCase';
import { createMesa1GoldenVariant } from './caseVariants';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';

describe('golden contract content', () => {
  it('registers the content as a case variant without changing its semantic IDs', () => {
    const variant = createMesa1GoldenVariant(createFoundationBundle());
    expect(variant.variantId).toBe(goldenContractCase.variantId);
    expect(variant.requestedInformationOptions.map(({ id }) => id)).toEqual(goldenContractCase.requestedInformation.map(({ id }) => id));
    expect(variant.options.areas.map(({ id }) => id)).toEqual(goldenContractCase.custodians.map(({ id }) => id));
    expect(variant.caseDefinition.evaluationEligibility).toBe(false);
  });
  it('declares the synthetic longitudinal case and the two custodians', () => {
    expect(goldenContractCase.variantId).toBe('SERVICIOS_CONTRATO_GOLDEN_V1');
    expect(goldenContractCase.expected.routing).toEqual(['DRH_CONTRATOS', 'DEPENDENCIA_SOLICITANTE']);
    expect(goldenContractCase.searchEvidence.map(({ custodianId }) => custodianId)).toEqual(goldenContractCase.expected.routing);
    expect(goldenContractCase.expected.search).toBe('SUFFICIENT');
  });
  it('defines five semantic request options and partial publication', () => {
    expect(goldenContractCase.requestedInformation.map(({ id }) => id)).toEqual(['CONTRACT_COPY', 'CONTRACT_TERM', 'CONTRACT_AMOUNT', 'CONTRACT_SCOPE', 'AUTHORIZATION_AND_PROCESS_RECORDS']);
    expect(goldenContractCase.expected.publication).toBe('PARTIAL');
    expect(goldenContractCase.expected.clarification).toBe('REQUEST_SUFFICIENT');
    expect(goldenContractCase.expected.competence).toBe('FULL');
  });
});
