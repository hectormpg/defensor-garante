/** Case-authored search documents use a stage prefix so earlier tasks never reveal them. */
export function isSearchEvidenceDocument(documentId: string): boolean {
  return documentId.startsWith('search-') || documentId.includes('-search-');
}
