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
import { ROLE, isSuperAdminRole } from '@cio/utils/constants';
import type { TPlatformCreateOrganization } from '@cio/utils/validation/organization';

import { inviteTeamMembers, removeTeamMember } from '@api/services/organization';

/**
 * Give the super admin role to existing accounts listed in SUPER_ADMIN_EMAILS (new sign-ups get it
 * from the auth create hook). Lets a deployment designate its super admin without demo data.
 */
export async function promoteConfiguredSuperAdmins() {
  const configuredEmails = (env.SUPER_ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean);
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
 * Give `email` admin access to an organization.
 * Existing accounts are attached right away (or promoted if already a member);
 * people without an account get the regular team invite (pending row + email).
 */
export async function grantOrganizationAdmin(organizationId: string, email: string, superAdminId: string) {
  const organization = await getOrganizationById(organizationId);
  if (!organization) {
    throw new AppError('Organization not found', ErrorCodes.ORGANIZATION_NOT_FOUND, 404);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const [existingProfile] = await getProfilesByEmails([normalizedEmail]);

  if (!existingProfile) {
    await inviteTeamMembers(organizationId, [normalizedEmail], ROLE.ADMIN, superAdminId);

    return { status: 'invited' as const };
  }

  const memberByProfile = await selectOrganizationMemberByOrgAndProfile(db, organizationId, existingProfile.id);
  const memberByEmail = memberByProfile
    ? null
    : await selectOrganizationMemberByOrgAndNormalizedEmail(db, organizationId, normalizedEmail);
  const existingMember = memberByProfile ?? memberByEmail;

  if (existingMember) {
    await updateOrganizationMemberById(db, existingMember.id, {
      roleId: ROLE.ADMIN,
      profileId: existingProfile.id,
      verified: true
    });

    return { status: 'granted' as const };
  }

  await createOrganizationMember({
    organizationId,
    profileId: existingProfile.id,
    email: normalizedEmail,
    roleId: ROLE.ADMIN,
    verified: true
  });

  return { status: 'granted' as const };
}

/**
 * Create an organization; when `adminEmail` is given, that person becomes its first admin.
 */
export async function createPlatformOrganization(data: TPlatformCreateOrganization, superAdminId: string) {
  const siteNameTaken = await checkSiteNameExists(data.siteName);
  if (siteNameTaken) {
    throw new AppError(`Site name '${data.siteName}' already exists`, ErrorCodes.SITENAME_EXISTS, 409, 'siteName');
  }

  const organization = await createOrganization({ name: data.name, siteName: data.siteName });

  if (!data.adminEmail) {
    return { organization, adminStatus: null };
  }

  const grant = await grantOrganizationAdmin(organization.id, data.adminEmail, superAdminId);

  return { organization, adminStatus: grant.status };
}

/**
 * Let the super admin run a school themselves: they become one of its admins (a regular,
 * visible membership, so every org permission check keeps working unchanged).
 */
export async function manageOrganizationAsSuperAdmin(
  organizationId: string,
  superAdmin: { id: string; email: string }
) {
  await grantOrganizationAdmin(organizationId, superAdmin.email, superAdmin.id);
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
