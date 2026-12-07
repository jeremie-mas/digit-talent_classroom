#!/usr/bin/env node
/**
 * Run the whole platform in Docker (Postgres, Redis, MinIO, API, dashboard, workers),
 * built from this repo's source.
 *
 * Usage: pnpm docker          build + start everything (first run takes several minutes)
 *        pnpm docker:down     stop everything (data is kept in Docker volumes)
 *        pnpm docker:logs     follow the logs of all services
 *        pnpm docker:ps       show service status
 */
import { spawnSync } from 'node:child_process';
import { ensureDockerRunning, ensureEnvFile, generateSecret, readEnv, step } from './lib/local-env.mjs';

// No `-p`: share the compose project (and the fixed `cio-*` container names, volumes and data)
// with the Postgres/Redis that `pnpm bootstrap` starts for local dev
const COMPOSE_ARGS = [
  'compose',
  '--env-file',
  '.env',
  '-f',
  'docker-compose.yaml',
  '-f',
  'docker/compose.full-stack.yaml',
  '--profile',
  'minio'
];
const API_URL = 'http://localhost:3081';
const DASHBOARD_URL = 'http://localhost:3082';

function compose(args) {
  // Inherit stdio so build progress and `logs -f` stream to the terminal
  const result = spawnSync('docker', [...COMPOSE_ARGS, ...args], { stdio: 'inherit' });

  return result.status ?? 1;
}

/** Root .env read by docker compose: generate secrets and MinIO credentials once. */
function prepareEnv() {
  const current = readEnv('.env');
  // Only used while the password is still empty/`minioadmin`: then both get randomized
  const minioUser = `cio-${generateSecret().slice(0, 16)}`;
  const minioPassword = generateSecret();
  const hasRealMinioPassword =
    current.get('MINIO_ROOT_PASSWORD') && current.get('MINIO_ROOT_PASSWORD') !== 'minioadmin';

  ensureEnvFile('.env', {
    examplePath: '.env.example',
    defaults: {
      BETTER_AUTH_SECRET: generateSecret(),
      PRIVATE_SERVER_KEY: generateSecret(),
      DASHBOARD_ORIGIN: DASHBOARD_URL,
      PUBLIC_SERVER_URL: API_URL
    },
    // MinIO uses its root credentials as the S3 key pair, so both must change together
    forced: hasRealMinioPassword
      ? {}
      : {
          MINIO_ROOT_USER: minioUser,
          MINIO_ROOT_PASSWORD: minioPassword,
          OBJECT_STORAGE_ENDPOINT: 'http://minio:9000',
          OBJECT_STORAGE_ACCESS_KEY_ID: minioUser,
          OBJECT_STORAGE_SECRET_ACCESS_KEY: minioPassword,
          OBJECT_STORAGE_FORCE_PATH_STYLE: 'true'
        }
  });
}

const command = process.argv[2] ?? 'up';
ensureDockerRunning('pnpm docker');

if (command === 'down') process.exit(compose(['down']));
if (command === 'logs') process.exit(compose(['logs', '-f', '--tail', '100']));
if (command === 'ps') process.exit(compose(['ps']));

if (command !== 'up') {
  console.error(`Unknown command "${command}". Use: up | down | logs | ps`);
  process.exit(1);
}

step('Preparing .env (secrets + MinIO credentials)');
prepareEnv();

// Multi-school platform: someone must be super admin to create the schools
const superAdminEmails = readEnv('.env').get('SUPER_ADMIN_EMAILS') ?? '';
if (!superAdminEmails.trim()) {
  console.warn(
    '  ⚠ SUPER_ADMIN_EMAILS is empty in .env: nobody will be able to create schools.\n' +
      '    Set it to your email (e.g. SUPER_ADMIN_EMAILS=you@example.com) and run `pnpm docker` again.'
  );
}

step('Building and starting all services (first build takes several minutes)');
const status = compose(['up', '-d', '--build', '--wait']);
if (status !== 0) {
  console.error('\n✖ Some services did not start. Inspect them with: pnpm docker:logs');
  process.exit(status);
}

console.log(`
✔ The platform is running.

  Dashboard:  ${DASHBOARD_URL}
              Super admin (${superAdminEmails || 'SUPER_ADMIN_EMAILS not set'}): the activation link is in pnpm docker:logs,
              then create the schools and their admins from the console (/platform)
  API:        ${API_URL}
  MinIO:      http://localhost:9001

  Logs: pnpm docker:logs    Stop: pnpm docker:down
`);
