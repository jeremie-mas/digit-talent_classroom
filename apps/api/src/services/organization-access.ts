import { AppError, ErrorCodes } from '@api/utils/errors';
import {
  createOrganizationMember,
  getOrganizationById,
  selectOrganizationMemberByOrgAndNormalizedEmail,
  selectOrganizationMemberByOrgAndProfile,
  updateOrganizationMemberById
} from '@cio/db/queries';
import { createAccountActivationToken, ensureUserAccount } from '@cio/db/auth/activation';
import { db } from '@cio/db/drizzle';
import { getAppBaseUrl } from '@cio/core/config/dashboard-url';

import { enqueueTransactionalEmail } from '@api/services/jobs';

/**
 * Give `email` the role `roleId` in an organization. Sign-up is closed, so this also creates the
 * account when needed; people without a password get an activation link (emailed, and returned
 * so whoever granted access can pass it on when email is not configured).
 */
export async function grantOrganizationAccess(input: {
  organizationId: string;
  email: string;
  fullname: string;
  roleId: number;
}) {
  const organization = await getOrganizationById(input.organizationId);
  if (!organization) {
    throw new AppError('Organization not found', ErrorCodes.ORGANIZATION_NOT_FOUND, 404);
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const account = await ensureUserAccount({ email: normalizedEmail, fullname: input.fullname });

  const memberByProfile = await selectOrganizationMemberByOrgAndProfile(db, input.organizationId, account.userId);
  const memberByEmail = memberByProfile
    ? null
    : await selectOrganizationMemberByOrgAndNormalizedEmail(db, input.organizationId, normalizedEmail);
  const existingMember = memberByProfile ?? memberByEmail;

  if (existingMember) {
    await updateOrganizationMemberById(db, existingMember.id, {
      roleId: input.roleId,
      profileId: account.userId,
      verified: true
    });
  } else {
    await createOrganizationMember({
      organizationId: input.organizationId,
      profileId: account.userId,
      email: normalizedEmail,
      roleId: input.roleId,
      verified: true
    });
  }

  if (account.hasPassword) {
    return { isNewAccount: account.isNew, activationUrl: null };
  }

  const token = await createAccountActivationToken(account.userId);
  const activationUrl = `${getAppBaseUrl()}/reset?token=${encodeURIComponent(token)}`;

  try {
    await enqueueTransactionalEmail('accountActivation', {
      to: normalizedEmail,
      fields: {
        email: normalizedEmail,
        name: input.fullname,
        orgName: organization.name,
        link: activationUrl
      }
    });
  } catch (error) {
    // The link is still returned to the admin, who can pass it on
    console.error('Failed to enqueue account activation email:', error);
  }

  return { isNewAccount: account.isNew, activationUrl };
}
