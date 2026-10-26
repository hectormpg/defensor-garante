import type { CaseId } from './identifiers';
import type { SubmissionState } from './submission-state';

declare const decisionIdBrand: unique symbol;

export type DecisionId = string & { readonly [decisionIdBrand]: 'DecisionId' };
export type DecisionValue =
  | null
  | boolean
  | number
  | string
  | readonly DecisionValue[]
  | { readonly [key: string]: DecisionValue };

export type DecisionType =
  | 'ROUTING'
  | 'CLASSIFICATION'
  | 'REDACTION'
  | 'COMMITTEE'
  | 'REVIEW'
  | 'RESOLUTION';

interface DecisionBase<Type extends DecisionType> {
  readonly decisionId: DecisionId;
  readonly caseId: CaseId;
  readonly decisionPointId: string;
  readonly decisionType: Type;
  readonly selectedValue: DecisionValue;
  readonly timestamp: string;
  readonly submissionState: SubmissionState;
  readonly metadata?: { readonly [key: string]: DecisionValue };
}

export type Decision = { [Type in DecisionType]: DecisionBase<Type> }[DecisionType];
export type DecisionInput = {
  [Type in DecisionType]: Omit<DecisionBase<Type>, 'decisionId'> & { readonly decisionId: string };
}[DecisionType];

function cloneAndFreeze<T>(value: T): T {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => cloneAndFreeze(item))) as T;
  }
  if (typeof value === 'object' && value !== null) {
    return Object.freeze(
      Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneAndFreeze(item)])),
    ) as T;
  }
  return value;
}

export function createDecision(input: DecisionInput): Decision {
  if (input.decisionId.trim().length === 0 || input.decisionPointId.trim().length === 0) {
    throw new TypeError('Decision ID and decision point ID must not be empty');
  }
  if (Number.isNaN(Date.parse(input.timestamp))) {
    throw new TypeError('Decision timestamp must be valid');
  }

  return cloneAndFreeze({
    ...input,
    decisionId: input.decisionId as DecisionId,
  }) as Decision;
}

export function submitDecision(decision: Decision, timestamp: string): Decision {
  if (decision.submissionState !== 'ACTIVE') {
    throw new Error('Only an active decision can be submitted');
  }
  return createDecision({ ...decision, submissionState: 'SUBMITTED', timestamp } as DecisionInput);
}
