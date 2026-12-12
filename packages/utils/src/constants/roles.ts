export const ROLE = {
  ADMIN: 1,
  TUTOR: 2,
  STUDENT: 3
} as const;

/**
 * Platform-wide role, stored on the auth user (`user.role`, Better Auth admin plugin) — not tied to an
 * organization. The super admin creates organizations and decides who administers each of them.
 */
export const PLATFORM_ROLE = {
  SUPER_ADMIN: 'admin'
} as const;

export function isSuperAdminRole(role: string | null | undefined): boolean {
  return role === PLATFORM_ROLE.SUPER_ADMIN;
}
