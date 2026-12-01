import { createHash, randomUUID } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

function listFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
    const absolutePath = join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Evidence run contains a symbolic link: ${relativePath}`);
    if (entry.isDirectory()) return listFiles(absolutePath, relativePath);
    return [relativePath];
  });
}

export function reserveEvidenceDirectory(evidenceRoot, runId = `${new Date().toISOString().replaceAll(':', '-')}-${randomUUID()}`) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/u.test(runId)) throw new TypeError('Evidence run ID must be a safe, single path segment');
  const root = resolve(evidenceRoot);
  mkdirSync(root, { recursive: true });
  const destination = resolve(root, runId);
  if (!destination.startsWith(`${root}${sep}`)) throw new TypeError('Evidence run must stay inside its Gate directory');
  if (existsSync(destination)) {
    const existing = listFiles(destination);
    throw new Error(`Evidence run already exists; no files were changed: ${destination}${existing.length ? ` (${existing.join(', ')})` : ' (empty directory)'}`);
  }
  mkdirSync(destination, { recursive: false });
  return destination;
}

export function writeSha256Manifest(evidenceDirectory) {
  const directory = resolve(evidenceDirectory);
  const manifestName = 'SHA256SUMS';
  const manifestPath = join(directory, manifestName);
  if (existsSync(manifestPath)) throw new Error(`Evidence manifest already exists; it was not changed: ${manifestPath}`);
  const files = listFiles(directory).filter((file) => file !== manifestName).sort((left, right) => left.localeCompare(right, 'en'));
  const entries = files.map((file) => {
    const absolutePath = join(directory, ...file.split('/'));
    if (!lstatSync(absolutePath).isFile()) throw new Error(`Evidence path is not a regular file: ${file}`);
    const hash = createHash('sha256').update(readFileSync(absolutePath)).digest('hex');
    return `${hash}  ${file}`;
  });
  writeFileSync(manifestPath, `# SHA256 (relative to this run)\n${entries.join('\n')}${entries.length ? '\n' : ''}`, { flag: 'wx' });
  return manifestPath;
}

