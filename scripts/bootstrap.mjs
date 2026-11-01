#!/usr/bin/env node
/**
 * One-command local setup: env files, Postgres + Redis, schema + demo data, shared builds.
 *
 * Usage: pnpm bootstrap            (safe to re-run — existing .env values are never overwritten)
 *        pnpm bootstrap --no-seed  (skip demo data)
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const skipSeed = process.argv.includes('--no-seed');
const isWindows = process.platform === 'win32';

const DATABASE_URL = 'postgresql://postgres:postgres@localhost:5433/classroom_dt';
const REDIS_URL = 'redis://localhost:6379';
const API_URL = 'http://localhost:3002';
const DASHBOARD_URL = 'http://localhost:5173';

function step(title) {
  console.log(`\n▶ ${title}`);
}

function run(command, args, { allowFailure = false } = {}) {
  // `shell` is needed on Windows to resolve `pnpm.cmd`; args here never contain spaces
  const result = spawnSync(command, args, { stdio: 'inherit', shell: isWindows });
  if (result.status !== 0 && !allowFailure) {
    console.error(`\n✖ Command failed: ${command} ${args.join(' ')}`);
    process.exit(result.status ?? 1);
  }

  return result.status === 0;
}

function readEnv(filePath) {
  const values = new Map();
  if (!existsSync(filePath)) return values;

  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (match) values.set(match[1], match[2]);
  }

  return values;
}

/** Copy `.env.example` → `.env` if needed, then fill only the keys that are missing or empty. */
function ensureEnvFile(directory, defaults) {
  const envPath = `${directory}/.env`;
  const examplePath = `${directory}/.env.example`;
  if (!existsSync(envPath) && existsSync(examplePath)) copyFileSync(examplePath, envPath);

  const current = readEnv(envPath);
  let content = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
  const filled = [];

  for (const [key, value] of Object.entries(defaults)) {
    if (current.get(key)) continue;

    const line = `${key}="${value}"`;
    const keyPattern = new RegExp(`^\\s*${key}\\s*=.*$`, 'm');
    content = keyPattern.test(content) ? content.replace(keyPattern, line) : `${content.trimEnd()}\n${line}\n`;
    filled.push(key);
  }

  writeFileSync(envPath, content);
  console.log(`  ${envPath}: ${filled.length ? `set ${filled.join(', ')}` : 'already configured'}`);
}

function generateSecret() {
  return randomBytes(32).toString('hex');
}

// --- 1. Prerequisites --------------------------------------------------------
step('Checking prerequisites');
const requiredNode = readFileSync('.nvmrc', 'utf8').trim().replace(/^v/, '');
const currentNode = process.versions.node;
if (currentNode.split('.')[0] !== requiredNode.split('.')[0]) {
  console.warn(`  ⚠ Node ${currentNode} detected, the repo expects ${requiredNode} (run \`nvm use\`).`);
}

if (!run('docker', ['info', '--format', '{{.ServerVersion}}'], { allowFailure: true })) {
  console.error('  ✖ Docker is not running. Start Docker Desktop (or dockerd) and re-run `pnpm bootstrap`.');
  process.exit(1);
}

// --- 2. Env files ------------------------------------------------------------
step('Writing .env files');
// The API and dashboard must share PRIVATE_SERVER_KEY: reuse whichever side already has one
const sharedServerKey =
  readEnv('apps/api/.env').get('PRIVATE_SERVER_KEY') ||
  readEnv('apps/dashboard/.env').get('PRIVATE_SERVER_KEY') ||
  generateSecret();

ensureEnvFile('apps/api', {
  DATABASE_URL,
  REDIS_URL,
  PUBLIC_SERVER_URL: API_URL,
  TRUSTED_ORIGINS: DASHBOARD_URL,
  DASHBOARD_ORIGIN: DASHBOARD_URL,
  BETTER_AUTH_SECRET: generateSecret(),
  PRIVATE_SERVER_KEY: sharedServerKey
});
ensureEnvFile('apps/dashboard', {
  PUBLIC_SERVER_URL: API_URL,
  PRIVATE_SERVER_URL: API_URL,
  PRIVATE_SERVER_KEY: sharedServerKey
});
ensureEnvFile('apps/jobs', { DATABASE_URL, REDIS_URL });
ensureEnvFile('packages/db', { DATABASE_URL });

// --- 3. Infrastructure -------------------------------------------------------
step('Starting Postgres + Redis (docker compose)');
run('docker', ['compose', '-f', 'docker-compose.yaml', 'up', '-d', '--wait', 'postgres', 'redis']);

// --- 4. Database ---------------------------------------------------------------
step(skipSeed ? 'Creating the database schema' : 'Creating the database schema + demo data');
run('pnpm', ['--filter', '@cio/db', skipSeed ? 'db:setup' : 'db:setup:seed']);

// --- 5. Shared packages ----------------------------------------------------------
step('Building shared packages used by the API and dashboard');
run('pnpm', ['turbo', 'run', 'build', '--filter=@cio/dashboard^...', '--filter=@cio/jobs-worker^...']);

console.log(`
✔ Setup complete.

  Start everything:  pnpm dev
  Dashboard:         ${DASHBOARD_URL}/login${skipSeed ? '' : '   (admin@test.com / 123456)'}
  API:               ${API_URL}
`);
