/**
 * Helpers shared by `scripts/bootstrap.mjs` and `scripts/docker.mjs`:
 * running commands, reading/filling `.env` files and picking free host ports.
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';

const isWindows = process.platform === 'win32';

// Values shipped in `.env.example` files that must never be used as real secrets
const PLACEHOLDER_VALUES = new Set(['', 'minioadmin', 'changeme', 'replace-me']);

export function step(title) {
  console.log(`\n▶ ${title}`);
}

export function run(command, args, { allowFailure = false, quiet = false } = {}) {
  // Windows needs a shell to resolve `pnpm.cmd` (pnpm args never contain spaces); docker.exe runs without one
  const useShell = isWindows && command === 'pnpm';
  const result = spawnSync(command, args, { stdio: quiet ? 'pipe' : 'inherit', shell: useShell, encoding: 'utf8' });
  if (result.status !== 0 && !allowFailure) {
    console.error(`\n✖ Command failed: ${command} ${args.join(' ')}`);
    process.exit(result.status ?? 1);
  }

  return result;
}

export function ensureDockerRunning(retryHint) {
  const result = run('docker', ['info', '--format', '{{.ServerVersion}}'], { allowFailure: true, quiet: true });
  if (result.status === 0) return;

  console.error(`  ✖ Docker is not running. Start Docker Desktop (or dockerd) and re-run \`${retryHint}\`.`);
  process.exit(1);
}

export function generateSecret() {
  return randomBytes(32).toString('hex');
}

export function readEnv(filePath) {
  const values = new Map();
  if (!existsSync(filePath)) return values;

  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (match) values.set(match[1], match[2]);
  }

  return values;
}

function isPlaceholder(value) {
  return value === undefined || PLACEHOLDER_VALUES.has(value) || value.startsWith('replace-with');
}

/**
 * Create `.env` from `.env.example` if needed, then write the given values.
 * `defaults` only fill keys that are missing, empty or a placeholder; `forced` always win.
 */
export function ensureEnvFile(envPath, { examplePath, defaults = {}, forced = {} }) {
  if (!existsSync(envPath) && examplePath && existsSync(examplePath)) copyFileSync(examplePath, envPath);

  const current = readEnv(envPath);
  let content = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
  const changed = [];

  const entries = [
    ...Object.entries(defaults).filter(([key]) => isPlaceholder(current.get(key))),
    ...Object.entries(forced).filter(([key, value]) => current.get(key) !== value)
  ];

  for (const [key, value] of entries) {
    const line = `${key}="${value}"`;
    const keyPattern = new RegExp(`^\\s*${key}\\s*=.*$`, 'm');
    content = keyPattern.test(content) ? content.replace(keyPattern, line) : `${content.trimEnd()}\n${line}\n`;
    changed.push(key);
  }

  writeFileSync(envPath, content);
  console.log(`  ${envPath}: ${changed.length ? `set ${changed.join(', ')}` : 'already configured'}`);
}

function isPortFree(port) {
  return new Promise((resolve) => {
    const server = createServer()
      .once('error', () => resolve(false))
      .once('listening', () => server.close(() => resolve(true)))
      .listen(port, '127.0.0.1');
  });
}

function containerPublishingPort(port) {
  const result = run('docker', ['ps', '--filter', `publish=${port}`, '--format', '{{.Names}}'], {
    allowFailure: true,
    quiet: true
  });

  return (result.stdout ?? '').trim().split(/\r?\n/).filter(Boolean)[0];
}

/**
 * Return `preferredPort` if it is free or already held by our own container,
 * otherwise the next free port (another project's Postgres often sits on 5433).
 */
export async function pickHostPort(preferredPort, ownContainerName) {
  for (let port = preferredPort; port < preferredPort + 50; port++) {
    const holder = containerPublishingPort(port);
    if (holder === ownContainerName) return port;
    if (holder) continue;

    if (await isPortFree(port)) return port;
  }

  throw new Error(`No free port found near ${preferredPort}`);
}
