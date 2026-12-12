import * as schema from '@db/schema';

import { and, asc, count, eq, inArray, isNull, ne, or, sql } from 'drizzle-orm';

import { PLATFORM_ROLE, ROLE } from '@cio/utils/constants';
import { db } from '@db/drizzle';

/**
 * Every organization on the platform, for the super admin console.
 */
export async function listAllOrganizations() {
  try {
    return await db
      .select({
        id: schema.organization.id,
        name: schema.organization.name,
        siteName: schema.organization.siteName,
        avatarUrl: schema.organization.avatarUrl,
        createdAt: schema.organization.createdAt
      })
      .from(schema.organization)
      .orderBy(asc(schema.organization.name));
  } catch (error) {
    console.error('listAllOrganizations error:', error);
    throw new Error(`Failed to list organizations: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Admin memberships of the given organizations, with the admin's name when they already have an account
 * (email-only rows are pending invites).
 */
export async function listOrganizationAdmins(organizationIds: string[]) {
  if (organizationIds.length === 0) return [];

  try {
    return await db
      .select({
        memberId: schema.organizationmember.id,
        organizationId: schema.organizationmember.organizationId,
        profileId: schema.organizationmember.profileId,
        memberEmail: schema.organizationmember.email,
        profileEmail: schema.profile.email,
        fullname: schema.profile.fullname,
        verified: schema.organizationmember.verified
      })
      .from(schema.organizationmember)
      .leftJoin(schema.profile, eq(schema.profile.id, schema.organizationmember.profileId))
      .where(
        and(
          inArray(schema.organizationmember.organizationId, organizationIds),
          eq(schema.organizationmember.roleId, ROLE.ADMIN)
        )
      )
      .orderBy(asc(schema.organizationmember.createdAt));
  } catch (error) {
    console.error('listOrganizationAdmins error:', error);
    throw new Error(`Failed to list organization admins: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Number of members per organization and role.
 */
export async function countOrganizationMembersByRole(organizationIds: string[]) {
  if (organizationIds.length === 0) return [];

  try {
    return await db
      .select({
        organizationId: schema.organizationmember.organizationId,
        roleId: schema.organizationmember.roleId,
        total: count()
      })
      .from(schema.organizationmember)
      .where(inArray(schema.organizationmember.organizationId, organizationIds))
      .groupBy(schema.organizationmember.organizationId, schema.organizationmember.roleId);
  } catch (error) {
    console.error('countOrganizationMembersByRole error:', error);
    throw new Error(
      `Failed to count organization members: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Platform role of an auth user (`'admin'` = super admin, set by Better Auth's admin plugin).
 */
export async function getUserPlatformRole(userId: string) {
  try {
    const [row] = await db
      .select({ role: schema.user.role })
      .from(schema.user)
      .where(eq(schema.user.id, userId))
      .limit(1);

    return row?.role ?? null;
  } catch (error) {
    console.error('getUserPlatformRole error:', error);
    throw new Error(`Failed to load user role: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Give the platform super admin role to the accounts with these emails (case-insensitive).
 * Returns the ids of the accounts that were promoted.
 */
export async function promoteUsersToSuperAdmin(emails: string[]) {
  if (emails.length === 0) return [];

  const normalizedEmails = emails.map((email) => email.trim().toLowerCase());

  try {
    return await db
      .update(schema.user)
      .set({ role: PLATFORM_ROLE.SUPER_ADMIN })
      .where(
        and(
          inArray(sql`lower(${schema.user.email})`, normalizedEmails),
          or(isNull(schema.user.role), ne(schema.user.role, PLATFORM_ROLE.SUPER_ADMIN))
        )
      )
      .returning({ id: schema.user.id });
  } catch (error) {
    console.error('promoteUsersToSuperAdmin error:', error);
    throw new Error(`Failed to promote super admins: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
