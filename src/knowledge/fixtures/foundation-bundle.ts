import { createCompetencyId, createCriterionId, createKnowledgeBundleId, createRuleId, createSourceId } from '../../domain/identifiers';
import { createSemanticVersion } from '../../domain/version';
import { createInterpretiveCriterion } from '../criteria';
import { createLegalReference } from '../legal-references';
import { createRule } from '../rules';
import { createLegalSource } from '../sources';
import { createKnowledgeBundle } from '../bundle';

export function createFoundationBundle() {
  const source = createLegalSource({
    sourceId: createSourceId('source-golden'),
    title: 'Fuente jurídica sintética para fixture',
    jurisdiction: 'SINTÉTICA',
    issuer: 'Fixture de arquitectura',
    kind: 'OTHER',
    status: 'IN_FORCE',
    officialLocator: 'fixture://foundation/source-golden',
    alerts: [],
    temporalScope: {},
  });
  const legalReference = createLegalReference({
    referenceId: 'reference-golden',
    sourceId: source.sourceId,
    locator: 'apartado 1',
    proposition: 'Para el caso sintético, corresponde permitir el acceso.',
    status: 'CURRENT',
  }, [source]);
  const criterion = createInterpretiveCriterion({
    criterionId: createCriterionId('criterion-golden'),
    title: 'Criterio sintético de acceso',
    proposition: 'La respuesta esperada es permitir el acceso.',
    issuedAt: '2026-01-01',
    status: 'CURRENT_CRITERION',
    historicalBasis: 'Fixture sin autoridad jurídica real.',
    laterCriterionRelations: [],
  });
  const rule = createRule({
    ruleId: createRuleId('rule-golden-incorrect'),
    version: createSemanticVersion(1, 0, 0),
    status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: [legalReference.referenceId],
    criterionIds: [criterion.criterionId],
    competencyIds: [createCompetencyId('C2')],
    severity: 'CRITICAL',
    conditions: { decisionPointId: 'decision-incorrect' },
    outcome: 'ALLOW',
  });
  const correctRule = createRule({
    ruleId: createRuleId('rule-golden-correct'),
    version: createSemanticVersion(1, 0, 0),
    status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: [],
    criterionIds: [],
    competencyIds: [createCompetencyId('C1')],
    severity: 'MINOR',
    conditions: { decisionPointId: 'decision-correct' },
    outcome: 'ALLOW',
  });

  return createKnowledgeBundle({
    bundleId: createKnowledgeBundleId('foundation-golden-bundle'),
    version: createSemanticVersion(1, 0, 0),
    sources: [source],
    legalReferences: [legalReference],
    criteria: [criterion],
    rules: [correctRule, rule],
    status: 'FROZEN',
  });
}
