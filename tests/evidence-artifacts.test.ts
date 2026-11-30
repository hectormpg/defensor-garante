import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reserveEvidenceDirectory, writeSha256Manifest } from '../scripts/evidence-artifacts.mjs';

let temporaryRoot: string | undefined;
afterEach(() => {
  if (temporaryRoot) rmSync(temporaryRoot, { recursive: true, force: true });
  temporaryRoot = undefined;
});

describe('gate evidence artifact protection', () => {
  it('refuses a pre-existing run directory without changing its files', () => {
    temporaryRoot = mkdtempSync(join(tmpdir(), 'dg-evidence-'));
    const root = join(temporaryRoot, 'gate');
    const occupied = join(root, 'run-1');
    mkdirSync(occupied, { recursive: true });
    writeFileSync(join(occupied, 'historical.png'), 'do not replace');

    expect(() => reserveEvidenceDirectory(root, 'run-1')).toThrow(/already exists/i);
    expect(readFileSync(join(occupied, 'historical.png'), 'utf8')).toBe('do not replace');
  });

  it('reserves an unused run and writes a deterministic SHA-256 manifest once', () => {
    temporaryRoot = mkdtempSync(join(tmpdir(), 'dg-evidence-'));
    const evidence = reserveEvidenceDirectory(join(temporaryRoot, 'gate'), 'run-2');
    writeFileSync(join(evidence, 'desktop.png'), 'fresh capture');
    const manifestPath = writeSha256Manifest(evidence);
    const manifest = readFileSync(manifestPath, 'utf8');

    expect(manifest).toContain('# SHA256 (relative to this run)');
    expect(manifest).toContain(`${createHash('sha256').update('fresh capture').digest('hex')}  desktop.png`);
    expect(() => writeSha256Manifest(evidence)).toThrow(/already exists/i);
    expect(readFileSync(manifestPath, 'utf8')).toBe(manifest);
  });
});
