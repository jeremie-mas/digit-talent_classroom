/**
 * Emails listed in `SUPER_ADMIN_EMAILS` (comma separated) are the platform super admins.
 * This is how a deployment designates its first super admin without demo data.
 */
export function getConfiguredSuperAdminEmails(): string[] {
  return (process.env.SUPER_ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isConfiguredSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;

  return getConfiguredSuperAdminEmails().includes(email.trim().toLowerCase());
}
