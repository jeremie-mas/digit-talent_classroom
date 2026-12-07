import { AppError, ErrorCodes } from '@api/utils/errors';
import {
  checkSiteNameExists,
  countOrganizationMembersByRole,
  createOrganization,
  createOrganizationMember,
  getOrganizationById,
  getUserPlatformRole,
  listAllOrganizations,
  listOrganizationAdmins,
  promoteUsersToSuperAdmin,
  selectOrganizationMemberByOrgAndNormalizedEmail,
  selectOrganizationMemberByOrgAndProfile,
  updateOrganizationMemberById
} from '@cio/db/queries';
import { getProfilesByEmails } from '@cio/db/queries/auth';
import { db } from '@cio/db/drizzle';
import { env } from '@cio/core/config/env';
import { getAppBaseUrl } from '@cio/core/config/dashboard-url';
import { createAccountActivationToken, ensureUserAccount } from '@cio/db/auth/activation';
import { ROLE, isSuperAdminRole } from '@cio/utils/constants';
import type { TPlatformCreateOrganization } from '@cio/utils/validation/organization';

import { removeTeamMember } from '@api/services/organization';
import { grantOrganizationAccess } from '@api/services/organization-access';

/**
 * Give the super admin role to existing accounts listed in SUPER_ADMIN_EMAILS (new sign-ups get it
 * from the auth create hook). Lets a deployment designate its super admin without demo data.
 */
export async function promoteConfiguredSuperAdmins() {
  const configuredEmails = (env.SUPER_ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  // Sign-up is closed: create missing super admin accounts here (the create hook gives them the
  // role) and print an activation link so the first super admin of a new deployment can get in
  for (const email of configuredEmails) {
    const account = await ensureUserAccount({ email, fullname: email.split('@')[0] });
    if (account.hasPassword) continue;

    const token = await createAccountActivationToken(account.userId);
    console.log(
      `Super admin ${email}: set the password at ${getAppBaseUrl()}/reset?token=${encodeURIComponent(token)}`
    );
  }

  const promoted = await promoteUsersToSuperAdmin(configuredEmails);

  return promoted.length;
}

export async function isPlatformSuperAdmin(userId: string): Promise<boolean> {
  const platformRole = await getUserPlatformRole(userId);

  return isSuperAdminRole(platformRole);
}

/**
 * All organizations with their admins and member counts, for the super admin console.
 */
export async function listPlatformOrganizations() {
  const organizations = await listAllOrganizations();
  const organizationIds = organizations.map((organization) => organization.id);
  const admins = await listOrganizationAdmins(organizationIds);
  const memberCounts = await countOrganizationMembersByRole(organizationIds);

  return organizations.map((organization) => {
    const countFor = (roleId: number) =>
      memberCounts.find((row) => row.organizationId === organization.id && row.roleId === roleId)?.total ?? 0;
    const organizationAdmins = admins
      .filter((admin) => admin.organizationId === organization.id)
      .map((admin) => ({
        memberId: admin.memberId,
        email: admin.profileEmail ?? admin.memberEmail ?? '',
        fullname: admin.fullname,
        // No account linked yet: the person was invited by email and has not signed up
        isPending: !admin.profileId
      }));

    return {
      ...organization,
      admins: organizationAdmins,
      memberCounts: {
        admins: countFor(ROLE.ADMIN),
        tutors: countFor(ROLE.TUTOR),
        students: countFor(ROLE.STUDENT)
      }
    };
  });
}

/**
 * Give `email` admin access to an organization (attached right away, or promoted if already a member).
 * Sign-up is closed, so someone without an account gets one, plus an activation link to set a password.
 */
export async function grantOrganizationAdmin(organizationId: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const [existingProfile] = await getProfilesByEmails([normalizedEmail]);
  // Until the person sets their profile, show the start of their email as their name
  const fullname = existingProfile?.fullname || normalizedEmail.split('@')[0];

  const access = await grantOrganizationAccess({
    organizationId,
    email: normalizedEmail,
    fullname,
    roleId: ROLE.ADMIN
  });

  return {
    status: access.activationUrl ? ('activation_sent' as const) : ('granted' as const),
    activationUrl: access.activationUrl
  };
}

/**
 * Create an organization; when `adminEmail` is given, that person becomes its first admin.
 */
export async function createPlatformOrganization(data: TPlatformCreateOrganization) {
  const siteNameTaken = await checkSiteNameExists(data.siteName);
  if (siteNameTaken) {
    throw new AppError(`Site name '${data.siteName}' already exists`, ErrorCodes.SITENAME_EXISTS, 409, 'siteName');
  }

  const organization = await createOrganization({ name: data.name, siteName: data.siteName });

  if (!data.adminEmail) {
    return { organization, adminStatus: null, activationUrl: null };
  }

  const grant = await grantOrganizationAdmin(organization.id, data.adminEmail);

  return { organization, adminStatus: grant.status, activationUrl: grant.activationUrl };
}

/**
 * Let the super admin run a school themselves: they become one of its admins (a regular,
 * visible membership, so every org permission check keeps working unchanged).
 */
export async function manageOrganizationAsSuperAdmin(
  organizationId: string,
  superAdmin: { id: string; email: string }
) {
  await grantOrganizationAdmin(organizationId, superAdmin.email);
  const organization = await getOrganizationById(organizationId);

  return { siteName: organization?.siteName ?? null };
}

/**
 * Remove an admin from an organization (their membership in that organization is deleted).
 */
export async function revokeOrganizationAdmin(organizationId: string, memberId: number, superAdminId: string) {
  const admins = await listOrganizationAdmins([organizationId]);
  const isAdminMembership = admins.some((admin) => admin.memberId === memberId);
  if (!isAdminMembership) {
    throw new AppError('Organization admin not found', ErrorCodes.ORG_TEAM_REMOVE_FAILED, 404);
  }

  return removeTeamMember(organizationId, memberId, superAdminId);
}
