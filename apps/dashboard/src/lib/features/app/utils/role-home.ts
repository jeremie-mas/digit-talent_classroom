import { ROLE, TENANT_ROOT_DOMAIN } from '@cio/utils/constants';

import type { AccountOrg } from '../types';

/**
 * Mirrors the last used org (localStorage `digit-talent_org_sitename`) so the server can read it.
 * Deliberately without "digit-talent" in its name: cookies containing it count as auth cookies.
 */
export const LAST_ORG_SITENAME_COOKIE = 'cio_last_org';

type RoleHomeOrg = Pick<AccountOrg, 'roleId' | 'siteName' | 'customDomain' | 'isCustomDomainVerified'>;

interface RoleHomeParams {
  isSuperAdmin: boolean;
  organizations: RoleHomeOrg[];
  /** The org the user used last (from the LAST_ORG_SITENAME_COOKIE cookie), preferred among managed orgs */
  lastOrgSiteName: string;
  isOrgSite: boolean;
  isSelfHosted: boolean;
  /** Local runs (dev server, Docker on localhost) have no tenant subdomains: orgs are picked with `?org=` */
  isLocalHost: boolean;
}

function isManagerRole(roleId: number | undefined): boolean {
  return roleId === ROLE.ADMIN || roleId === ROLE.TUTOR;
}

function getStudentLmsUrl(org: RoleHomeOrg, isLocalHost: boolean): string {
  if (org.customDomain && org.isCustomDomainVerified) {
    return `https://${org.customDomain}/lms`;
  }

  if (isLocalHost || !org.siteName) {
    return org.siteName ? `/lms?org=${encodeURIComponent(org.siteName)}` : '/lms';
  }

  return `https://${org.siteName}.${TENANT_ROOT_DOMAIN}/lms`;
}

/**
 * Where a signed-in user lands: the super admin console, the dashboard of an org they manage,
 * or their LMS. Mirrors the client routing in `AppInitApi.goToRoleHome` so the server can
 * redirect right away instead of rendering a spinner and routing from the browser.
 * Returns null when the browser has to decide (no organization yet: onboarding).
 */
export function getRoleHomePath(params: RoleHomeParams): string | null {
  const { isSuperAdmin, organizations, lastOrgSiteName, isOrgSite, isSelfHosted, isLocalHost } = params;

  if (isSuperAdmin) return '/platform';

  if (!organizations.length) return null;

  const managedOrganizations = organizations.filter((org) => isManagerRole(org.roleId));
  const managedOrg = managedOrganizations.find((org) => org.siteName === lastOrgSiteName) ?? managedOrganizations[0];

  if (managedOrg?.siteName) return `/org/${managedOrg.siteName}`;

  const isSingleOrgStudent = organizations.length === 1;
  if (isOrgSite || isSelfHosted || !isSingleOrgStudent) return '/lms';

  return getStudentLmsUrl(organizations[0], isLocalHost);
}
