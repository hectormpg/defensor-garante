import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';
import { createFoundationalScholarshipKnowledgeBundle } from './foundationalScholarshipKnowledgeBundle';
import { createTriplexWorksKnowledgeBundle } from './triplexWorksKnowledgeBundle';

function currentBundles(): readonly Mesa1KnowledgeBundle[] {
  return Object.freeze([createGoldenKnowledgeBundle(), createFoundationalScholarshipKnowledgeBundle(), createTriplexWorksKnowledgeBundle()]);
}

function historicalBundles(): readonly Mesa1KnowledgeBundle[] {
  return Object.freeze([createFoundationalScholarshipKnowledgeBundle('1.0.0'), createTriplexWorksKnowledgeBundle('1.2.0'), createTriplexWorksKnowledgeBundle('1.3.0')]);
}

export function getCurrentMesa1EvaluationBundles(): readonly Mesa1KnowledgeBundle[] {
  return currentBundles();
}

/** Current immutable content registry used to rebuild active Evaluation attempts. */
export function resolveMesa1EvaluationBundle(bundleId: string, version: string): Mesa1KnowledgeBundle | null {
  return [...currentBundles(), ...historicalBundles()].find((bundle) => {
    const bundleVersion = `${bundle.version.major}.${bundle.version.minor}.${bundle.version.patch}`;
    return bundle.bundleId === bundleId && bundleVersion === version;
  }) ?? null;
}
