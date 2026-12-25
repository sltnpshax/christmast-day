/**
 * Launcher 1 Perintah: Menjalankan Backend (port 4000) & Frontend (port 3000) bersamaan.
 * Mendukung flag --lan agar HP di jaringan Wi-Fi yang sama bisa mengakses frontend.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const isLan = process.argv.includes('--lan');
const isWin = process.platform === 'win32';

const hasBackendModules = fs.existsSync(path.join(rootDir, 'backend', 'node_modules'));
const hasFrontendModules = fs.existsSync(path.join(rootDir, 'frontend', 'node_modules'));

if (!hasBackendModules || !hasFrontendModules) {
  console.error('[INFO] Dependensi belum terinstal. Jalankan dulu: npm run install:all');
  process.exit(1);
}

const children = [];
let shuttingDown = false;

function prefixStream(stream, tag, colorCode, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`\x1b[${colorCode}m[${tag}]\x1b[0m ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.trim().length > 0) {
      target.write(`\x1b[${colorCode}m[${tag}]\x1b[0m ${buffer}\n`);
    }
  });
}

function startService(name, cwd, npmArgs, colorCode) {
  const child = spawn('npm', npmArgs, {
    cwd,
    shell: isWin,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  prefixStream(child.stdout, name, colorCode, process.stdout);
  prefixStream(child.stderr, name, colorCode, process.stderr);
  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.log(`[${name}] Berhenti (exit code: ${code ?? 0}).`);
      stopAll();
    }
  });
  children.push(child);
}

function stopAll() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child || child.killed) continue;
    try {
      if (isWin && child.pid) {
        spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
      } else {
        child.kill('SIGTERM');
      }
    } catch (_err) {
      // Abaikan jika proses sudah tertutup
    }
  }
  setTimeout(() => process.exit(0), 300);
}

process.on('SIGINT', stopAll);
process.on('SIGTERM', stopAll);

console.log('Menjalankan web-natal (Backend: http://localhost:4000 | Frontend: http://localhost:3000)');
console.log('Tekan Ctrl+C untuk menghentikan keduanya.\n');

startService('BACKEND', path.join(rootDir, 'backend'), ['run', 'dev'], '33');
startService(
  'FRONTEND',
  path.join(rootDir, 'frontend'),
  ['run', isLan ? 'dev:lan' : 'dev'],
  '36'
);
