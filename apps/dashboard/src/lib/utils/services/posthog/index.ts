import { dev } from '$app/environment';
import { env as publicEnv } from '$env/dynamic/public';
import { licenseApi } from '$features/license/api/license.svelte';
import posthog from 'posthog-js';

const hasNoTracking = () => {
  const noTracking = licenseApi.hasAccess('no-tracking');
  console.log('license_no_tracking', noTracking);
  return noTracking;
};

/**
 * Analytics only run when this deployment has its own PostHog project (PUBLIC_POSTHOG_KEY).
 * Without a key nothing is sent: no events, and no `/ingest` requests that would 404 on every page.
 */
const getPosthogKey = () => publicEnv.PUBLIC_POSTHOG_KEY?.trim() ?? '';

const isPosthogDisabled = () => dev || !getPosthogKey() || hasNoTracking();

export const capturePosthogEvent = (event: string, properties?: Record<string, unknown>): void => {
  if (isPosthogDisabled()) return;

  posthog.capture(event, properties);
};

export const identifyPosthogUser = (id: string, properties?: Record<string, unknown>): void => {
  if (isPosthogDisabled()) return;

  posthog.identify(id, properties);
};

export type PosthogBootstrapUser = {
  id: string;
  email?: string | null;
  name?: string | null;
};

/**
 * When `user` is supplied, PostHog initializes as the identified user from its
 * very first event. Without bootstrap the first pageview / autocapture frames /
 * session-replay attribute to a fresh anonymous UUID and the later `identify`
 * call only aliases — session replays and initial events stay on the anon person.
 * The follow-up `setPersonProperties` attaches email/name in the same tick so
 * autocapture events fire with the user's properties already on the person.
 */
export const initPosthog = (user?: PosthogBootstrapUser): void => {
  if (isPosthogDisabled()) return;

  const posthogKey = getPosthogKey();
  // Defaults to PostHog EU directly; set PUBLIC_POSTHOG_HOST to a first-party proxy (e.g. `/ingest`) if you run one
  const posthogHost = publicEnv.PUBLIC_POSTHOG_HOST?.trim() || 'https://eu.i.posthog.com';

  posthog.init(posthogKey, {
    api_host: posthogHost,
    ui_host: 'https://eu.posthog.com',
    ...(user && {
      bootstrap: { distinctID: user.id, isIdentifiedID: true }
    })
  });

  if (user) {
    posthog.setPersonProperties({
      ...(user.email && { email: user.email }),
      ...(user.name && { name: user.name })
    });
  }
};
