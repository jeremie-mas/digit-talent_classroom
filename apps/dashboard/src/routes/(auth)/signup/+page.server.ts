import { redirect } from '@sveltejs/kit';

/**
 * Sign-up is closed: accounts are created when a school approves an access request.
 * Old sign-up links (including invitation links for people without an account) go to that form.
 */
export const load = async () => {
  redirect(307, '/request-access');
};
