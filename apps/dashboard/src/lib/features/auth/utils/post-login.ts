const JUST_SIGNED_IN_KEY = 'digit-talent_just_signed_in';

/**
 * Flag a fresh sign-in so the next app setup routes the user to their role's home
 * (admin dashboard or learner LMS) instead of leaving them on the public landing page.
 * Survives the full-page reload the login page does after signing in.
 */
export function markJustSignedIn() {
  try {
    sessionStorage.setItem(JUST_SIGNED_IN_KEY, '1');
  } catch {
    // Storage can be unavailable (private mode); the user then simply lands on the default page
  }
}

/** Returns whether a fresh sign-in was flagged, and clears the flag so it only applies once. */
export function consumeJustSignedIn(): boolean {
  try {
    const justSignedIn = sessionStorage.getItem(JUST_SIGNED_IN_KEY) === '1';
    sessionStorage.removeItem(JUST_SIGNED_IN_KEY);

    return justSignedIn;
  } catch {
    return false;
  }
}
