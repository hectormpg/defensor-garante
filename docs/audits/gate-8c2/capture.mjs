import { runManaged } from '../../../scripts/e2e-runner.mjs';

const result = await runManaged({
 serverArgs: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '{port}', '--strictPort'],
 testArgs: ['docs/audits/gate-8c2/capture-browser.mjs'],
});

if (result.code !== 0 || !result.portReleased) process.exitCode = result.code || 1;
