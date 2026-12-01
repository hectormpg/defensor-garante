import { describe, expect, it } from 'vitest';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import type { KnowledgeBundleInput } from '../../../knowledge/bundle';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';
import { createFoundationalScholarshipKnowledgeBundle } from './foundationalScholarshipKnowledgeBundle';
import { validateKnowledgeBundle } from '../../../knowledge/validate-bundle';
import { createMesa1GoldenVariant } from './caseVariants';
import { createMesa1Attempt } from '../application/createMesa1Attempt';

describe('authored Search Recovery capability', () => {
  const base = createGoldenKnowledgeBundle();
  const capability = {
    decisionPointId: 'mesa1-search-recovery',
    actionIds: ['LOCATE_FORMAL_MODIFICATION'],
    conditionalEvidence: [{ documentId: 'triplex-modifying-agreement', revealOnActionId: 'LOCATE_FORMAL_MODIFICATION' }],
  } as const;

  function bundleWith(searchRecovery: unknown) {
    return createKnowledgeBundle({ ...base, searchRecovery } as unknown as KnowledgeBundleInput);
  }

  it('includes semantic Recovery and evidence-reveal IDs in the frozen fingerprint', () => {
    const authored = bundleWith(capability);
    const changedAction = bundleWith({ ...capability, actionIds: ['SEARCH_ANOTHER_PAYMENT_REPORT'] });
    const changedDocument = bundleWith({ ...capability, conditionalEvidence: [{ documentId: 'other-document', revealOnActionId: 'LOCATE_FORMAL_MODIFICATION' }] });

    expect(authored.fingerprint).not.toBe(base.fingerprint);
    expect(authored.fingerprint).not.toBe(changedAction.fingerprint);
    expect(authored.fingerprint).not.toBe(changedDocument.fingerprint);
  });

  it('rejects duplicate action IDs and reveal actions outside the Recovery catalog', () => {
    const duplicate = bundleWith({ ...capability, actionIds: ['LOCATE_FORMAL_MODIFICATION', 'LOCATE_FORMAL_MODIFICATION'] });
    const unknownRevealAction = bundleWith({ ...capability, conditionalEvidence: [{ documentId: 'triplex-modifying-agreement', revealOnActionId: 'UNKNOWN_ACTION' }] });

    expect(validateKnowledgeBundle(duplicate).valid).toBe(false);
    expect(validateKnowledgeBundle(unknownRevealAction).valid).toBe(false);
  });

  it('requires the stable Recovery decision point and at least one semantic action', () => {
    const wrongPoint = bundleWith({ ...capability, decisionPointId: 'mesa1-search-assessment' });
    const noActions = bundleWith({ ...capability, actionIds: [] });

    expect(validateKnowledgeBundle(wrongPoint).valid).toBe(false);
    expect(validateKnowledgeBundle(noActions).valid).toBe(false);
  });

  it('uses IDs rather than option order or labels to identify evidence reveal', () => {
    const reordered = bundleWith({ ...capability, actionIds: ['OTHER_ACTION', 'LOCATE_FORMAL_MODIFICATION'] });
    const relabeled = bundleWith({ ...capability, label: 'Cambiar etiqueta' });

    expect((reordered as unknown as { searchRecovery: typeof capability }).searchRecovery.conditionalEvidence[0]?.revealOnActionId).toBe('LOCATE_FORMAL_MODIFICATION');
    expect((relabeled as unknown as { searchRecovery: typeof capability }).searchRecovery.conditionalEvidence[0]?.revealOnActionId).toBe('LOCATE_FORMAL_MODIFICATION');
  });

  it('leaves existing Golden and Foundational bundles without Recovery capability', () => {
    expect(base.searchRecovery).toBeUndefined();
    expect(createFoundationalScholarshipKnowledgeBundle().searchRecovery).toBeUndefined();
  });

  it('binds the frozen capability to the case action catalog and a real conditional document', () => {
    const noLongerInstitutional = createKnowledgeBundle({
      ...base,
      sources: base.sources.map((source) => ({ ...source, kind: 'OTHER' as const })),
      searchRecovery: capability,
    });
    const canonical = createMesa1GoldenVariant(noLongerInstitutional);
    const actionCatalog = [{ id: 'LOCATE_FORMAL_MODIFICATION', label: 'Buscar formalización' }];
    const makeVariant = (documentId: string, actions = actionCatalog) => ({
      ...canonical,
      options: { ...canonical.options, searchRecoveryActions: actions },
      expectedDecisions: { ...canonical.expectedDecisions, searchRecoveryAction: 'LOCATE_FORMAL_MODIFICATION' },
      caseDefinition: {
        ...canonical.caseDefinition,
        practiceEligibility: true,
        documents: [...canonical.caseDefinition.documents, { documentId, title: 'Convenio', content: 'Contenido sintético.' }],
      },
    });
    const start = (variant: ReturnType<typeof makeVariant>) => createMesa1Attempt({
      mode: 'PRACTICE', levelId: 'UT_FOUNDATIONS', seed: 7, bundle: noLongerInstitutional,
      profile: { profileId: 'recovery-case', caseCount: 1, slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }] },
      caseVariants: [variant], startedAt: '2026-10-29T12:00:00.000Z',
    });

    expect(() => start(makeVariant('triplex-modifying-agreement'))).not.toThrow();
    expect(() => start(makeVariant('wrong-document'))).toThrow(/conditional evidence|document/i);
    expect(() => start(makeVariant('triplex-modifying-agreement', [{ id: 'UNRELATED_ACTION', label: 'Buscar otra cosa' }]))).toThrow(/Recovery action/i);
  });
});
