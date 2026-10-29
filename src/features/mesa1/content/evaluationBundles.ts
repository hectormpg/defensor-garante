import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';

/** Current immutable content registry used to rebuild active Evaluation attempts. */
export function resolveMesa1EvaluationBundle(bundleId: string, version: string): Mesa1KnowledgeBundle | null {
  const bundle = createGoldenKnowledgeBundle();
  const currentVersion = `${bundle.version.major}.${bundle.version.minor}.${bundle.version.patch}`;
  return bundle.bundleId === bundleId && currentVersion === version ? bundle : null;
}
