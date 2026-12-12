import type { Cookies } from '@sveltejs/kit';

/**
 * Returns the digit-talent cookie string for API/auth requests.
 * Filters cookies whose names include "digit-talent" and joins them as `name=value; ...`.
 */
export function getCioCookieString(cookies: Cookies): string {
  return cookies
    .getAll()
    .filter((c) => c.name.includes('digit-talent'))
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');
}

export function getHasCioCookies(cookies: Cookies): boolean {
  const cioCookies = cookies.getAll().filter((c) => c.name.includes('digit-talent'));

  if (cioCookies.length === 0) return false;

  // check if the cookies doesn't includ ONLY digit-talent_locale
  const onlyLocaleCookie = cioCookies.every((c) => c.name === 'digit-talent_locale');

  return !onlyLocaleCookie;
}
