import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = new URL('../../../', import.meta.url);
const baseline = JSON.parse(readFileSync(new URL('./integrity-baseline.json', import.meta.url),'utf8'));
const mismatches = baseline.files.filter(record => createHash('sha256').update(readFileSync(new URL(record.path,root))).digest('hex') !== record.sha256).map(record=>record.path);
console.log(JSON.stringify({protectedFiles:baseline.files.length,mismatches},null,2));
if(mismatches.length) process.exitCode=1;
