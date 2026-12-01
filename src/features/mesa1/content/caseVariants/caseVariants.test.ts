import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../../cases/fixtures/foundation-golden-case';
import { validateMesa1CaseDefinition } from '../../foundationAdapter';
import { createBecaApoyoVariants } from './becaApoyo';
import { createNominaVariants } from './nomina';
import { createServiciosProfesionalesVariants } from './serviciosProfesionales';

describe('Mesa 1 synthetic case bank', () => {
  const { bundle } = createFoundationGoldenCase();
  const variants = [
    ...createNominaVariants(bundle),
    ...createServiciosProfesionalesVariants(bundle),
    ...createBecaApoyoVariants(bundle),
  ];

  it('contains nine stable, versioned variants across the three approved families', () => {
    expect(variants).toHaveLength(9);
    expect(new Set(variants.map((variant) => variant.variantId)).size).toBe(9);
    expect(new Set(variants.map((variant) => variant.caseDefinition.caseId)).size).toBe(9);
    expect(variants.every((variant) => variant.caseDefinition.version.major === 1)).toBe(true);
    expect(variants.map((variant) => variant.familyId).sort()).toEqual([
      'BECA_APOYO', 'BECA_APOYO', 'BECA_APOYO',
      'NOMINA', 'NOMINA', 'NOMINA',
      'SERVICIOS_PROFESIONALES', 'SERVICIOS_PROFESIONALES', 'SERVICIOS_PROFESIONALES',
    ]);
  });

  it('covers the required distinct professional reasoning paths', () => {
    const coverage = new Set(variants.flatMap((variant) => variant.coverage));

    expect(coverage).toEqual(new Set([
      'CLEAR_COMPETENCE_DIRECT_ROUTING',
      'PARTIAL_COMPETENCE',
      'INFORMATION_ALREADY_PUBLIC',
      'MULTIPLE_COMPETENT_AREAS',
      'INSUFFICIENT_SEARCH_EVIDENCE',
      'CONTINUE_TO_MESA2',
    ]));
    expect(variants.every((variant) => !('expectedDecisionPath' in variant))).toBe(true);
  });

  it('keeps unsupported scenarios practice-only and validates each case against the active bundle', () => {
    for (const variant of variants) {
      expect(variant.contentStatus).toBe('PRACTICE_ONLY');
      expect(variant.evaluationEligible).toBe(false);
      expect(variant.ruleIds).toEqual([]);
      expect(variant.caseDefinition.practiceEligibility).toBe(true);
      expect(variant.caseDefinition.evaluationEligibility).toBe(false);
      expect(variant.eligibilityNote).toMatch(/approved.*rule|rule.*approved/i);
      expect(validateMesa1CaseDefinition(variant.caseDefinition, bundle).valid).toBe(true);
    }
  });

  it('keeps evaluator-only decision paths out of learner-visible variant data', () => {
    for (const variant of variants) {
      expect(variant).not.toHaveProperty('expectedDecisionPath');
      const learnerText = [
        variant.caseDefinition.title,
        variant.caseDefinition.narrative,
        ...variant.caseDefinition.documents.map((document) => `${document.title} ${document.content}`),
        ...variant.caseDefinition.decisions.map((decision) => `${decision.prompt} ${decision.allowedValues.join(' ')}`),
      ].join(' ');

      expect(learnerText).not.toContain('expectedDecisionPath');
      expect(learnerText).not.toMatch(/respuesta correcta|decisión correcta|la opción correcta/i);
    }
  });

  it('declares requested information independently from search facts for every case variant', () => {
    const searchCase = variants.find(({ variantId }) => variantId === 'SERVICIOS_BUSQUEDA_INSUFICIENTE_V1')!;
    expect(searchCase.options.requestedInformation.map(({ label }) => label)).not.toContain('Sistemas consultados');
    expect(searchCase.options.requestedInformation.map(({ id }) => id)).not.toContain('servicios_busqueda_insuficiente_v1:sistemas');
    for (const variant of variants) {
      expect(variant).toHaveProperty('requestedInformationOptions');
      expect(variant.requestedInformationOptions.length).toBeGreaterThan(0);
      expect(new Set(variant.requestedInformationOptions.map(({ id }) => id)).size).toBe(variant.requestedInformationOptions.length);
    }
  });

  it('keeps requested option IDs stable when display order changes', () => {
    const searchCase = variants.find(({ variantId }) => variantId === 'BECA_SOLICITUD_MULTIAREA_V1')!;
    expect(searchCase.requestedInformationOptions.map(({ id }) => id).sort()).toEqual(searchCase.options.requestedInformation.map(({ id }) => id).sort());
  });
});
