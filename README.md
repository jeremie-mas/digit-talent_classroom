<a href="https://digit-talent.com/">
  <h1 align="center">digit-talent.com</h1>
  <p align="center">
    The Open Source Learning Management System for Companies
    <br />
    <a href="https://digit-talent.com">Website</a>  |  <a href="https://dub.sh/ciodiscord">Join Discord community</a>
  </p>
</a>

## ✨ About digit-talent.com

<img alt="digit-talent Courses page" src="https://assets.cdn.clsrio.com/www/home/ai-course-builder.jpeg" />

digit-talent is an open source LMS for companies. Run compliance/employee training, customer education, and partner certification cohorts — all from one platform. Self-host it on your own infrastructure or use the cloud version.

### Who It's For

| Use Case | What You Get |
|---|---|
| **Compliance Training** | Deadline tracking, renewals & retake intervals, grace periods, waivers, certificates with custom IDs |
| **Customer Education** | Branded academy portal, cohorts (cohorts with goals), AI lesson tutor, multilingual content |
| **Partner Training** | Partner workspaces, branded certificates, custom domains, embeddable widgets, multilingual support |

### Key Features

**Course & Content**
- **Course management** — unlimited courses, lessons, exercises, grading, and certificates
- **Cohorts** — group courses into cohorts with goals, team management, and progress tracking
- **AI Course Builder** — generate outlines, lesson content, and assignments (Gemini, GPT-4o, Claude)
- **AI Lesson Tutor** — in-lesson AI assistant that helps learners as they study

**Compliance & Certification**
- **Compliance tracking** — status, deadlines, grace periods, renewals, and waivers
- **Certificates** — issue branded certificates with custom IDs

**Learner & Org Experience**
- **Multi-org & multi-teacher** — invite teachers, assign courses, manage multiple organizations
- **Student dashboard** — learners access all courses, assignments, and progress in one place
- **Multilingual** — deliver content in 10+ languages

**Integrations & Developer Tools**
- **REST API + Webhooks** — enroll users, trigger automations, receive events (`certificate.issued`, `enrollment.completed`, and more)
- **MCP server** — `@digit-talent/mcp` on npm for AI-native integrations
- **Embeddable widget** — embed your course catalog on any website

**Platform**
- **Fully open source** — self-host the entire stack on your own servers

For what's coming next, see the [public roadmap](https://digit-talent.com/roadmap).

## Built With

- [SvelteKit](https://kit.svelte.dev/?ref=digit-talent.com)
- [Hono](https://hono.dev/)
- [PostgreSQL](https://www.postgresql.org/)
- [Better Auth](https://www.better-auth.com/)
- [TailwindCSS](https://tailwindcss.com/?ref=digit-talent.com)

## Get a Demo

You can book a quick 15 min demo to see if digit-talent is a good fit for you

<a href="https://cal.com/digit-talent/demo">
  <img src="https://cal.com/book-with-cal-dark.svg" alt="Book a Call with digit-talent.com">
</a>

<!-- GETTING STARTED -->

## Getting Started

To get a local copy up and running, please follow these simple steps.

### Prerequisites

Here is what you need to be able to run digit-talent.com

- **[Node.js](https://nodejs.org/)** (Version: >=20.19.3) — _required_
- **[pnpm](https://pnpm.io/installation)** (v10) — _required_; the package scripts call `pnpm` directly, so npm/yarn are not substitutes
- **[Docker](https://docs.docker.com/engine/install/)** — _required_; runs Postgres + Redis (no local install of those needed)

### Project Structure

```
apps/
  api/            Hono API (auth, courses, media, emails, AI agent)        → :3002
  dashboard/      SvelteKit LMS — admin dashboard + student app            → :5173
  jobs/           BullMQ background workers (media, emails, notifications)
  embeds/         Embeddable widgets (course catalog, question-type picker)
  tenant-router/  Cloudflare Worker routing tenant subdomains / custom domains
packages/
  db/             Drizzle schema, migrations, queries, seed
  core/ utils/    Shared config, env access, validation schemas
  ui/             Svelte component library (Tailwind, `ui:` prefix)
  email/ jobs/    Email templates, job queue definitions
  ai-assistant/ analytics/ certificates/ question-types/ mcp/ storybook/ tsconfig/
docker/           Dockerfiles + self-hosting guide
prd/              Product specs
scripts/          Repo tooling (bootstrap, formatting, postinstall)
```

## Development

### Quick start

```bash
git clone https://github.com/jeremie-mas/digit-talent_classroom.git
cd digit-talent_classroom
nvm install && nvm use   # Node 20.19.3 from .nvmrc
pnpm i
pnpm bootstrap           # .env files, Postgres + Redis (Docker), schema + demo data, shared builds
pnpm dev                 # api + jobs + dashboard + ui watcher in one terminal
```

Then open [http://localhost:5173/login](http://localhost:5173/login) and sign in with `admin@test.com` / `123456`.

- `pnpm bootstrap` is safe to re-run: it only fills `.env` keys that are missing and never overwrites your values. Use `pnpm bootstrap --no-seed` to skip demo data.
- Prefer separate terminals? `pnpm api:dev` (API + workers) and `pnpm dashboard:dev` (dashboard + UI watcher).
- Manual setup, ports, optional services (MinIO, email) and troubleshooting: [`DEV_SETUP_NOTES.md`](DEV_SETUP_NOTES.md).

### Enabling the AI Course Assistant

The in-course AI chat (course authoring, plan generation, lesson edits) is **disabled by default**. Enable it by setting at least one provider API key in `apps/api/.env` (or the root `.env` for the Docker stack):

```bash
# Pick one or more — the dashboard model picker exposes Gemini 2.5 Flash and GPT-4o.
OPENAI_API_KEY=sk-...        # enables GPT-4o
GOOGLE_API_KEY=AIza...       # enables Gemini 2.5 Flash (default model in the picker)
ANTHROPIC_API_KEY=sk-ant-... # supported in code; not currently in the picker UI
```

Notes:
- The `GET /agent/status` endpoint flips to `enabled: true` as soon as any of those keys is set, which is what the dashboard checks before showing the AI button on a course.
- Each chat request sends the user-selected `model` (persisted in `localStorage` as `digit-talent-ai-chat-model`). The API resolves the provider for that model (`packages/utils/src/agent-models`) and returns 503 `AI_NOT_CONFIGURED` if that provider's key is missing.
- Optional Tinybird observability: set `TINYBIRD_TOKEN` (and optionally `TINYBIRD_BASE_URL`) in `apps/api/.env`. Events are silently skipped when the token is absent.
- More detail on architecture, tools, and routes lives in [`prd/ai-course-assistant [DONE]/README.md`](prd/ai-course-assistant%20[DONE]/README.md).

### Everything in Docker (one command)

```bash
pnpm docker        # builds and starts Postgres, Redis, MinIO, API, dashboard and workers
pnpm docker:logs   # follow the logs
pnpm docker:down   # stop everything (data is kept)
```

Digit Talent runs as a **multi-school platform**: a super admin creates the schools (organizations) and appoints their admins; each school's admins only manage their own school.

1. Put your email in `SUPER_ADMIN_EMAILS` in the root `.env` (e.g. `SUPER_ADMIN_EMAILS=you@example.com`).
2. Run `pnpm docker`, then `pnpm docker:logs`: the API prints an activation link for that email ("Super admin …: set the password at …"). Open it and choose your password.
3. You land on the super admin console (`/platform`): create a school, name its admin, or open it yourself with **Manage this school**.

The first run builds the images from source and takes several minutes; later runs reuse them.

- `pnpm docker` creates the root `.env` from `.env.example` and generates the secrets and MinIO credentials once; your own values are never overwritten.
- An existing account whose email is added to `SUPER_ADMIN_EMAILS` later becomes super admin at the next API start.
- There is no public sign-up: people use **Request access** on the login page, a school admin approves them, and they receive an activation link (also shown to the admin, for when email is not configured).
- For a single self-hosted school instead, set `PUBLIC_IS_SELFHOSTED=true` (the first account still comes from `SUPER_ADMIN_EMAILS`).
- It shares Postgres and its data with `pnpm bootstrap`/`pnpm dev`, so you can switch between the two modes.

For a server deployment, see [`docker/docs/SELF_HOST.md`](docker/docs/SELF_HOST.md) and [`.env.example`](.env.example) (full list of variables). To raise upload caps (documents, videos, assignment files), set the `UPLOAD_MAX_*_MB` vars in `.env`.

## Publishing

When cutting releases for hosted assets or the npm MCP package, run:

- **Storybook** — `pnpm --filter @cio/storybook storybook:publish`
- **Course widget embed** — `pnpm --filter @cio/embeds embeds:publish`
- **Question type picker** — `pnpm --filter @cio/embeds embeds:publish` (same script builds and uploads both embeds)
- **MCP (`@digit-talent/mcp`)** — bump the version in `packages/mcp/package.json`, then `pnpm mcp:build` and `pnpm --filter @digit-talent/mcp publish`
