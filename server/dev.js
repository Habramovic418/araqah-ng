import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

const server = spawn(process.execPath, ['server/index.js'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: '3001' },
});

const vite = spawn(isWin ? 'npx.cmd' : 'npx', ['vite'], {
  stdio: 'inherit',
  shell: isWin,
});

function cleanup() {
  try { server.kill(); } catch {}
  try { vite.kill(); } catch {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
server.on('exit', (code) => {
  if (code && code !== 0) console.error(`API server exited with code ${code}`);
});
vite.on('exit', (code) => {
  if (code && code !== 0) console.error(`Vite exited with code ${code}`);
});
