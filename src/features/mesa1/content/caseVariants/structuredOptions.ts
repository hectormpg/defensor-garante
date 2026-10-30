import type { SeededRandom } from '../../../../engine/seed';
import { createMesa1Random } from '../../foundationAdapter';

export type RequestedInformationId = string & { readonly __requestedInformationId: unique symbol };
export type ClarificationAssessment = 'CLARIFICATION_NEEDED' | 'REQUEST_SUFFICIENT';
export type CompetenceAssessment = 'FULL' | 'PARTIAL' | 'NONE' | 'UNDETERMINED';
export type PublicationAssessment = 'YES' | 'PARTIAL' | 'NO' | 'UNCERTAIN';
export type SearchAssessmentId = 'SUFFICIENT' | 'INSUFFICIENT' | 'UNCLEAR';
export type SearchActionId = 'REQUEST_ADDITIONAL_SEARCH' | 'CLARIFY_SEARCH_RECORD';
export type AreaId = string & { readonly __areaId: unique symbol };
export type SearchGapId = string & { readonly __searchGapId: unique symbol };

export interface CaseOption<Id extends string = string> {
  readonly id: Id;
  readonly label: string;
  readonly description?: string;
  readonly expected?: boolean;
}

export interface Mesa1StructuredCaseOptions {
  readonly requestedInformation: readonly CaseOption<RequestedInformationId>[];
  readonly clarification: readonly CaseOption<ClarificationAssessment>[];
  readonly competence: readonly CaseOption<CompetenceAssessment>[];
  readonly publication: readonly CaseOption<PublicationAssessment>[];
  readonly searchAssessments: readonly CaseOption<SearchAssessmentId>[];
  readonly searchActions: readonly CaseOption<SearchActionId>[];
  readonly searchRecoveryActions?: readonly CaseOption<string>[];
  readonly areas: readonly CaseOption<AreaId>[];
  readonly searchGaps: readonly CaseOption<SearchGapId>[];
  readonly responseOutcomes: readonly CaseOption<'RESPOND_DIRECTLY' | 'REQUEST_ADDITIONAL_SEARCH' | 'CONTINUE_TO_MESA2'>[];
}

export function createCaseOption<Id extends string>(id: Id, label: string, expected = false): CaseOption<Id> {
  return Object.freeze({ id, label, expected });
}

export function evaluateMesa1StructuredSelection(selectedIds: readonly string[], expectedIds: readonly string[]): boolean {
  const selected = [...new Set(selectedIds)].sort();
  const expected = [...new Set(expectedIds)].sort();
  return selected.length === expected.length && selected.every((id, index) => id === expected[index]);
}

export function orderMesa1Options<Option extends CaseOption>(options: readonly Option[], random: SeededRandom): readonly Option[] {
  return Object.freeze(random.shuffle(options));
}

export function deriveRequestSummary(selectedIds: readonly string[], options: readonly CaseOption[]): string {
  const selected = new Set(selectedIds);
  return options.filter(({ id }) => selected.has(id)).map(({ label }) => label).join('; ');
}

export function orderMesa1CaseOptions<Option extends CaseOption>(options: readonly Option[], seed: number, caseId: string, group: string): readonly Option[] {
  let hash = seed >>> 0;
  for (const character of `${caseId}:${group}`) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  return orderMesa1Options(options, createMesa1Random(hash));
}
