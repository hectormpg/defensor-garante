const SYNTHETIC_PRACTICE_PREFIX_RE = /^(?:MATERIAL FICTICIO DE PRÁCTICA(?:\s*·\s*SIN VALIDEZ OFICIAL)?\s*)+/i;

/**
 * Strips leading synthetic-practice banner text from document bodies when the
 * enclosing `.ug-paper-sheet` already renders a dedicated corner seal.
 */
export function stripSyntheticPrefix(text: string): string {
  return text.replace(SYNTHETIC_PRACTICE_PREFIX_RE, '').trimStart();
}

export function hasSyntheticPrefix(text: string): boolean {
  return SYNTHETIC_PRACTICE_PREFIX_RE.test(text);
}
