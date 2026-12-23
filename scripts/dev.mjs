import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const nodeCmd = 'node';

const processes = [];

function startProcess(name, command, args, cwd, color, env = process.env) {
  const proc = spawn(command, args, {
    cwd,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: isWin,
    env
  });

  processes.push(proc);

  const format = (prefix, data, stream) => {
    const lines = data.toString().split('\n');
    for (const line of lines) {
      if (line.trim()) {
        stream.write(`${color}[${prefix}]\x1b[0m ${line}\n`);
      }
    }
  };

  proc.stdout.on('data', (d) => format(name, d, process.stdout));
  proc.stderr.on('data', (d) => format(name, d, process.stderr));

  proc.on('close', (code) => {
    if (code !== null && code !== 0) {
      process.stderr.write(`${color}[${name}]\x1b[31m exited with code ${code}\x1b[0m\n`);
    }
  });

  return proc;
}

console.log('\x1b[36m>>> اجرای همزمان API و Frontend...\x1b[0m\n');

// 1. API Backend (Node watch)
const ddinterDir = resolve(rootDir, 'data', 'ddinter');
const apiEnv = {
  ...process.env,
  ...(process.env.PASSWORD_LOGIN == null ? { PASSWORD_LOGIN: '1' } : {}),
  ...(!process.env.DDINTER_CSV_DIR && existsSync(ddinterDir) ? { DDINTER_CSV_DIR: ddinterDir } : {}),
};
startProcess('API', nodeCmd, ['--watch', 'server.js'], resolve(rootDir, 'api'), '\x1b[33m', apiEnv);

// 2. Frontend (Vite dev)
startProcess('FRONTEND', npmCmd, ['run', 'dev'], resolve(rootDir, 'frontend'), '\x1b[32m');

function cleanup() {
  console.log('\n\x1b[36m>>> توقف سرویس‌ها...\x1b[0m');
  for (const proc of processes) {
    if (!proc.killed) {
      if (isWin && proc.pid) {
        spawn('taskkill', ['/pid', String(proc.pid), '/f', '/t'], { stdio: 'ignore' });
      } else {
        proc.kill('SIGTERM');
      }
    }
  }
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
