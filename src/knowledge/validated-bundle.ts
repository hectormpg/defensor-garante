import type { KnowledgeBundle } from './bundle';
import { calculateBundleFingerprint } from './bundle';
import { validateKnowledgeBundle } from './validate-bundle';

const validatedBrand: unique symbol = Symbol('ValidatedKnowledgeBundle');

export type ValidatedKnowledgeBundle = KnowledgeBundle & { readonly [validatedBrand]: true };

function cloneAndFreeze<T>(value: T): T {
  if (Array.isArray(value)) return Object.freeze(value.map(cloneAndFreeze)) as T;
  if (typeof value === 'object' && value !== null) {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneAndFreeze(item)]))) as T;
  }
  return value;
}

export function isValidatedKnowledgeBundle(value: unknown): value is ValidatedKnowledgeBundle {
  return typeof value === 'object' && value !== null && validatedBrand in value;
}

export function validateAndFreezeKnowledgeBundle(input: KnowledgeBundle): ValidatedKnowledgeBundle {
  if (isValidatedKnowledgeBundle(input)) return input;
  const actualFingerprint = calculateBundleFingerprint(input);
  if (actualFingerprint !== input.fingerprint) throw new Error('Knowledge Bundle fingerprint does not match its content');
  const validation = validateKnowledgeBundle(input);
  if (!validation.valid) throw new Error(`Knowledge Bundle is invalid: ${validation.errors.join('; ')}`);
  const frozen = cloneAndFreeze(input);
  return Object.freeze({ ...frozen, [validatedBrand]: true }) as ValidatedKnowledgeBundle;
}
