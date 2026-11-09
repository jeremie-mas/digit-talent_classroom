import { redirect } from '@sveltejs/kit';

/**
 * The public course catalog was removed: schools are entered through the login page
 * (from the button on digit-talent.com). Old links land on the home page, which sends
 * people to the login page or to their own interface.
 */
export const load = async ({ url }) => {
  redirect(307, `/${url.search}`);
};
