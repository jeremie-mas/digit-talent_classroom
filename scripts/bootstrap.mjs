#!/usr/bin/env node
/**
 * One-command local setup: env files, Postgres + Redis, schema + demo data, shared builds.
 *
 * Usage: pnpm bootstrap            (safe to re-run — your own .env values are kept)
 *        pnpm bootstrap --no-seed  (skip demo data)
 */
import { readFileSync } from 'node:fs';
import {
  ensureDockerRunning,
  ensureEnvFile,
  generateSecret,
  pickHostPort,
  readEnv,
  run,
  step
} from './lib/local-env.mjs';

const skipSeed = process.argv.includes('--no-seed');

const API_URL = 'http://localhost:3002';
const DASHBOARD_URL = 'http://localhost:5173';
// Local URLs this script manages; anything else in a .env (remote DB, …) is left alone
const LOCAL_DATABASE_URL_PATTERN = /^postgresql:\/\/postgres:postgres@localhost:\d+\/classroom_dt$/;
const LOCAL_REDIS_URL_PATTERN = /^redis:\/\/localhost:\d+$/;

/**
 * Keep connection URLs in sync with the chosen ports: local URLs are rewritten,
 * anything pointing elsewhere (remote DB, …) is kept, missing ones are filled.
 */
function connectionValues(envPath, connections) {
  const current = readEnv(envPath);
  const defaults = {};
  const forced = {};

  for (const [key, { value, localPattern }] of Object.entries(connections)) {
    if (localPattern.test(current.get(key) ?? '')) forced[key] = value;
    else defaults[key] = value;
  }

  return { defaults, forced };
}

// --- 1. Prerequisites --------------------------------------------------------
step('Checking prerequisites');
const requiredNode = readFileSync('.nvmrc', 'utf8').trim().replace(/^v/, '');
const currentNode = process.versions.node;
if (currentNode.split('.')[0] !== requiredNode.split('.')[0]) {
  console.warn(`  ⚠ Node ${currentNode} detected, the repo expects ${requiredNode} (run \`nvm use\`).`);
}

ensureDockerRunning('pnpm bootstrap');

const postgresPort = await pickHostPort(5433, 'cio-postgres');
const redisPort = await pickHostPort(6379, 'cio-redis');
if (postgresPort !== 5433) console.log(`  Port 5433 is taken by another project — Postgres will use ${postgresPort}.`);
if (redisPort !== 6379) console.log(`  Port 6379 is taken by another project — Redis will use ${redisPort}.`);

const databaseConnection = {
  value: `postgresql://postgres:postgres@localhost:${postgresPort}/classroom_dt`,
  localPattern: LOCAL_DATABASE_URL_PATTERN
};
const redisConnection = { value: `redis://localhost:${redisPort}`, localPattern: LOCAL_REDIS_URL_PATTERN };
const appConnections = { DATABASE_URL: databaseConnection, REDIS_URL: redisConnection };

// --- 2. Env files ------------------------------------------------------------
step('Writing .env files');
// docker-compose.yaml reads the host ports from the root .env
ensureEnvFile('.env', {
  examplePath: '.env.example',
  forced: { POSTGRES_HOST_PORT: String(postgresPort), REDIS_HOST_PORT: String(redisPort) }
});

// The API and dashboard must share PRIVATE_SERVER_KEY: reuse whichever side already has one
const sharedServerKey =
  readEnv('apps/api/.env').get('PRIVATE_SERVER_KEY') ||
  readEnv('apps/dashboard/.env').get('PRIVATE_SERVER_KEY') ||
  generateSecret();

const apiConnection = connectionValues('apps/api/.env', appConnections);
ensureEnvFile('apps/api/.env', {
  examplePath: 'apps/api/.env.example',
  defaults: {
    ...apiConnection.defaults,
    PUBLIC_SERVER_URL: API_URL,
    TRUSTED_ORIGINS: DASHBOARD_URL,
    DASHBOARD_ORIGIN: DASHBOARD_URL,
    BETTER_AUTH_SECRET: generateSecret(),
    PRIVATE_SERVER_KEY: sharedServerKey,
    // Demo super admin from the seed (packages/db/users.json)
    SUPER_ADMIN_EMAILS: 'superadmin@test.com'
  },
  forced: apiConnection.forced
});
ensureEnvFile('apps/dashboard/.env', {
  examplePath: 'apps/dashboard/.env.example',
  defaults: { PUBLIC_SERVER_URL: API_URL, PRIVATE_SERVER_URL: API_URL, PRIVATE_SERVER_KEY: sharedServerKey }
});
ensureEnvFile('apps/jobs/.env', {
  examplePath: 'apps/jobs/.env.example',
  ...connectionValues('apps/jobs/.env', appConnections)
});
ensureEnvFile('packages/db/.env', {
  examplePath: 'packages/db/.env.example',
  ...connectionValues('packages/db/.env', { DATABASE_URL: databaseConnection })
});

// --- 3. Infrastructure -------------------------------------------------------
step('Starting Postgres + Redis (docker compose)');
run('docker', ['compose', '-f', 'docker-compose.yaml', 'up', '-d', '--wait', 'postgres', 'redis']);

// --- 4. Database ---------------------------------------------------------------
// The seed is not idempotent, so only seed a database that has no organization yet
const existingOrgsQuery =
  "SELECT to_regclass('public.organization') IS NOT NULL AND EXISTS (SELECT 1 FROM organization)";
const hasData =
  run('docker', ['exec', 'cio-postgres', 'psql', '-U', 'postgres', '-d', 'classroom_dt', '-tAc', existingOrgsQuery], {
    allowFailure: true,
    quiet: true
  }).stdout?.trim() === 't';
const shouldSeed = !skipSeed && !hasData;

step(shouldSeed ? 'Creating the database schema + demo data' : 'Updating the database schema');
if (hasData && !skipSeed) console.log('  Existing data found — skipping the demo seed.');
run('pnpm', ['--filter', '@cio/db', shouldSeed ? 'db:setup:seed' : 'db:setup']);

// --- 5. Shared packages ----------------------------------------------------------
step('Building shared packages used by the API and dashboard');
// Dependencies of the dashboard and workers, not the apps themselves (no `^` filter: cmd.exe eats carets)
run('pnpm', [
  'turbo',
  'run',
  'build',
  '--filter=@cio/dashboard...',
  '--filter=@cio/jobs-worker...',
  '--filter=!@cio/dashboard',
  '--filter=!@cio/jobs-worker'
]);

console.log(`
✔ Setup complete.

  Start everything:  pnpm dev
  Dashboard:         ${DASHBOARD_URL}/login${skipSeed ? '' : '   (admin@test.com / 123456)'}
  API:               ${API_URL}
`);
