import { test } from '@playwright/test';

/** Keep regression captures in per-test output; historical audit images are immutable. */
export function evidencePath(name: string): string {
  return test.info().outputPath('evidence', name);
}
