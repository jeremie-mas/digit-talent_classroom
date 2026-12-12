import { redirect } from '@sveltejs/kit';
import { PUBLIC_IS_SELFHOSTED } from '$env/static/public';
import { isSuperAdminRole } from '@cio/utils/constants';

import { getAccountForSession } from '$features/app/api/account.server';
import { LAST_ORG_SITENAME_COOKIE, getRoleHomePath } from '$features/app/utils/role-home';
import { getCioCookieString } from '$lib/utils/functions/cookies';

/**
 * No public landing page: people reach the platform from the "Log in" button on digit-talent.com.
 * Signed-out visitors go straight to the login page. Signed-in users are redirected here, on the
 * server, to their own interface (super admin console, admin dashboard or LMS), so they don't wait
 * for this page to load in the browser before being routed. Only users without an organization
 * (onboarding) or with a pending `?redirect=` are left to the app setup on this page.
 */
export const load = async ({ locals, url, cookies, parent }) => {
  if (!locals.user) {
    // Keep the query (e.g. `?org=` on localhost) so the login page knows the school
    redirect(307, `/login${url.search}`);
  }

  if (url.searchParams.has('redirect')) return {};

  const userRole = (locals.user as { role?: string | null }).role;
  const isSuperAdmin = isSuperAdminRole(userRole);
  const sessionCookies = getCioCookieString(cookies);
  const account = isSuperAdmin ? null : await getAccountForSession(sessionCookies);
  if (!isSuperAdmin && !account) return {};

  const { isOrgSite } = await parent();
  const roleHomePath = getRoleHomePath({
    isSuperAdmin,
    organizations: account?.organizations ?? [],
    lastOrgSiteName: cookies.get(LAST_ORG_SITENAME_COOKIE) ?? '',
    isOrgSite,
    isSelfHosted: PUBLIC_IS_SELFHOSTED === 'true',
    isLocalHost: url.hostname === 'localhost'
  });

  if (roleHomePath) redirect(303, roleHomePath);

  return {};
};
