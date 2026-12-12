import { randomBytes } from 'node:crypto';

import { auth } from '../auth';

/** Activation links stay valid for a week (they replace sign-up, so people may not act right away). */
const ACTIVATION_LINK_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Return the account for `email`, creating it (without a password) when it does not exist.
 * Sign-up is closed: this is the only way new accounts are created, after an approved access
 * request or when a super admin gives someone access. Better Auth's create hooks still run
 * (profile creation, SUPER_ADMIN_EMAILS role).
 */
export async function ensureUserAccount({ email, fullname }: { email: string; fullname: string }) {
  const context = await auth.$context;
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await context.internalAdapter.findUserByEmail(normalizedEmail, { includeAccounts: true });

  if (existing) {
    const hasPassword = existing.accounts.some((account) => account.providerId === 'credential');

    return { userId: existing.user.id, isNew: false, hasPassword };
  }

  // The email is trusted: an admin approved it, and the activation link is sent to this address
  const user = await context.internalAdapter.createUser({
    email: normalizedEmail,
    name: fullname,
    emailVerified: true
  });

  return { userId: user.id, isNew: true, hasPassword: false };
}

/**
 * One-time token for the existing `/reset?token=` page: setting the password there also creates the
 * credential account when the user has none (Better Auth's reset-password flow).
 */
export async function createAccountActivationToken(userId: string) {
  const context = await auth.$context;
  const token = randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + ACTIVATION_LINK_TTL_MS);

  await context.internalAdapter.createVerificationValue({
    value: userId,
    identifier: `reset-password:${token}`,
    expiresAt
  });

  return token;
}
