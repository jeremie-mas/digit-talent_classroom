import { digitTalent } from '$lib/utils/services/api';
import { safeServerApi } from '$lib/utils/services/api/server';
import type { AccountSuccess } from '../types';

/**
 * Loads the signed-in user's account (profile + organizations with their role) on the server,
 * forwarding the session cookies. Stateless on purpose, so nothing leaks between SSR requests.
 * Returns null when the account cannot be loaded; the caller then lets the browser decide.
 */
export async function getAccountForSession(sessionCookies: string): Promise<AccountSuccess | null> {
  const result = await safeServerApi<AccountSuccess>(() =>
    digitTalent.account.$get(undefined, { headers: { cookie: sessionCookies } })
  );

  if (!result.ok) {
    console.error('Error fetching account (server):', result);
    return null;
  }

  return result.body;
}
