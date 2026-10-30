import { describe, expect, it } from 'vitest';
import { goldenContractCase } from './goldenContractCase';
import { createMesa1GoldenVariant } from './caseVariants';
import { createPracticeOnlyVariant } from './caseVariants/types';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';

describe('golden contract content', () => {
  it('registers the content as a case variant without changing its semantic IDs', () => {
    const variant = createMesa1GoldenVariant(createFoundationBundle());
    expect(variant.variantId).toBe(goldenContractCase.variantId);
    expect(variant.purpose).toBe('INTRODUCTORY');
    expect(variant.requestedInformationOptions.map(({ id }) => id)).toEqual(goldenContractCase.requestedInformation.map(({ id }) => id));
    expect(variant.options.areas.map(({ id }) => id)).toEqual([...goldenContractCase.custodians, ...goldenContractCase.routingDistractors].map(({ id }) => id));
    expect(variant.options.competence.map(({ id }) => id)).toEqual(['FULL', 'PARTIAL', 'NONE', 'UNDETERMINED']);
    expect(variant.options.publication.map(({ id }) => id)).toEqual(['YES', 'PARTIAL', 'NO', 'UNCERTAIN']);
    expect(variant.options.searchAssessments.map(({ id }) => id)).toEqual(['SUFFICIENT', 'INSUFFICIENT', 'UNCLEAR']);
    expect(variant.options.searchActions.map(({ id }) => id)).toEqual(['REQUEST_ADDITIONAL_SEARCH', 'CLARIFY_SEARCH_RECORD']);
    expect(variant.options.responseOutcomes.map(({ id }) => id)).toContain('CONTINUE_TO_MESA2');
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

  it('keeps pedagogical purpose explicit on Golden content without classifying Practice variants', () => {
    expect(goldenContractCase.purpose).toBe('INTRODUCTORY');
    const practice = createPracticeOnlyVariant(createFoundationBundle(), {
      familyId: 'SERVICIOS_PROFESIONALES', variantId: 'SERVICES_UNCLASSIFIED_TEST', difficulty: 1,
      competencies: ['C1'], title: 'Práctica sin propósito', narrative: 'Caso sintético.', facts: {},
      documentTitle: 'Documento', documentContent: 'Contenido', coverage: ['CLEAR_COMPETENCE_DIRECT_ROUTING'],
      requestedInformationOptions: [{ id: 'record', label: 'Registro' }],
    });
    expect(practice.purpose).toBeUndefined();
  });

  it('declares an explicit synthetic routing distractor without changing expected custodians', () => {
    const variant = createMesa1GoldenVariant(createFoundationBundle());
    const distractor = variant.options.areas.find(({ id }) => id === 'AREA_SIN_VINCULO_CONTRACTUAL');
    expect(distractor).toMatchObject({ label: 'Otra área universitaria' });
    expect(distractor?.description).toContain('no la identifican como custodio');
    expect(distractor?.expected).toBe(false);
    expect(variant.expectedDecisions?.routing).toEqual(['DRH_CONTRATOS', 'DEPENDENCIA_SOLICITANTE']);
  });
});
