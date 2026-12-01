import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { runManaged } from '../scripts/e2e-runner.mjs';

const server = ['-e', "require('http').createServer((req,res)=>res.end('ok')).listen(+process.env.PLAYWRIGHT_PORT,'127.0.0.1')"];

test('returns the test process result and releases its server port', async () => {
  const result = await runManaged({ serverArgs: server, testArgs: ['-e', 'process.exitCode=7'] });
  assert.equal(result.code, 7);
  assert.equal(result.portReleased, true);
});

test('returns zero after successful tests and releases its server port', async () => {
  const result = await runManaged({ serverArgs: server, testArgs: ['-e', ''] });
  assert.equal(result.code, 0);
  assert.equal(result.portReleased, true);
});
