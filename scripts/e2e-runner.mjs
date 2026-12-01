import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

async function reservePort() {
  const probe = createServer();
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve));
  const { port } = probe.address();
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
  return port;
}

function completion(child) {
  return new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve({ code, signal }));
  });
}

async function portIsFree(port) {
  const probe = createServer();
  return new Promise(resolve => {
    probe.once('error', () => resolve(false));
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)));
  });
}

export async function runManaged({ serverArgs, testArgs }) {
  const port = await reservePort();
  const captureGoldenScenes = testArgs.some((argument) => argument.includes('golden-scene-capture.spec.ts'));
  const captureGoldenReception = testArgs.some((argument) => argument.includes('golden-reception-gameplay.spec.ts'));
  const env = {
    ...process.env,
    ...(captureGoldenScenes ? { GOLDEN_SCENE_CAPTURE: '1' } : {}),
    ...(captureGoldenReception ? { GOLDEN_RECEPTION_CAPTURE: '1' } : {}),
    PLAYWRIGHT_PORT: String(port),
    E2E_EXTERNAL_SERVER: '1',
  };
  const server = spawn(process.execPath, serverArgs.map(arg => arg === '{port}' ? String(port) : arg), { env, stdio: 'inherit', windowsHide: true });
  const serverDone = completion(server);
  let serverExited = false;
  serverDone.then(() => { serverExited = true; }, () => { serverExited = true; });
  let code = 1;
  try {
    const deadline = Date.now() + 15000;
    while (true) {
      if (serverExited) throw new Error('Vite exited before becoming ready');
      try {
        const response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(1000) });
        if (response.ok) break;
      } catch { /* Server is still starting. */ }
      if (Date.now() >= deadline) throw new Error('Vite did not become ready');
      await delay(100);
    }
    const tests = spawn(process.execPath, testArgs, { env, stdio: 'inherit', windowsHide: true });
    const result = await completion(tests);
    code = result.code ?? 1;
  } finally {
    if (!serverExited) server.kill();
    await serverDone;
  }
  const portReleased = await portIsFree(port);
  if (!portReleased) code = 1;
  console.log(`E2E server port ${port}: ${portReleased ? 'released' : 'still occupied'}`);
  return { code, portReleased };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await runManaged({
      serverArgs: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '{port}', '--strictPort'],
      testArgs: ['node_modules/@playwright/test/cli.js', 'test', '--workers=2', ...process.argv.slice(2)],
    });
    process.exitCode = result.code;
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
