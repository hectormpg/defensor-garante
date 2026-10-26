declare const identifierBrand: unique symbol;

type BrandedIdentifier<Name extends string> = string & {
  readonly [identifierBrand]: Name;
};

export type CaseId = BrandedIdentifier<'CaseId'>;
export type RuleId = BrandedIdentifier<'RuleId'>;
export type SourceId = BrandedIdentifier<'SourceId'>;
export type CriterionId = BrandedIdentifier<'CriterionId'>;
export type CompetencyId = BrandedIdentifier<'CompetencyId'>;
export type SessionId = BrandedIdentifier<'SessionId'>;
export type KnowledgeBundleId = BrandedIdentifier<'KnowledgeBundleId'>;

function createIdentifier<Name extends string>(value: string, name: Name): BrandedIdentifier<Name> {
  if (value.length === 0 || /\s/u.test(value)) {
    throw new TypeError(`${name} must be a non-empty string without whitespace`);
  }

  return value as BrandedIdentifier<Name>;
}

export const createCaseId = (value: string): CaseId => createIdentifier(value, 'CaseId');
export const createRuleId = (value: string): RuleId => createIdentifier(value, 'RuleId');
export const createSourceId = (value: string): SourceId => createIdentifier(value, 'SourceId');
export const createCriterionId = (value: string): CriterionId => createIdentifier(value, 'CriterionId');
export const createCompetencyId = (value: string): CompetencyId => createIdentifier(value, 'CompetencyId');
export const createSessionId = (value: string): SessionId => createIdentifier(value, 'SessionId');
export const createKnowledgeBundleId = (value: string): KnowledgeBundleId =>
  createIdentifier(value, 'KnowledgeBundleId');
