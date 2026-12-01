import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const directory = dirname(fileURLToPath(import.meta.url));
const root = resolve(directory, '../../..');
const baseline = JSON.parse(readFileSync(resolve(directory, 'integrity-baseline.json'), 'utf8'));
const mismatches = baseline.files.filter(({ path, sha256 }) => {
  const file = resolve(root, path);
  return !existsSync(file) || createHash('sha256').update(readFileSync(file)).digest('hex') !== sha256;
}).map(({ path }) => path);
const pilot = execFileSync('git', ['rev-parse', baseline.pilotHead + '^{commit}'], { cwd: root, encoding: 'utf8' }).trim();
const result = { baseHead: baseline.baseHead, pilotHead: pilot, pilotProtocol: baseline.pilotProtocol, protectedFiles: baseline.files.length, mismatches };
console.log(JSON.stringify(result, null, 2));
if (mismatches.length || pilot !== baseline.pilotHead) process.exitCode = 1;
