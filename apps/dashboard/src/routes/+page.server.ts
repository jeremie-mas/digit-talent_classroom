import { redirect } from '@sveltejs/kit';

/**
 * No public landing page: people reach the platform from the "Log in" button on digit-talent.com.
 * Signed-out visitors go straight to the login page; signed-in users are sent to their own
 * interface (admin dashboard, LMS or super admin console) by the app setup on this page.
 */
export const load = async ({ locals, url }) => {
  if (!locals.user) {
    // Keep the query (e.g. `?org=` on localhost) so the login page knows the school
    redirect(307, `/login${url.search}`);
  }

  return {};
};
