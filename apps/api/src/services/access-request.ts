import { AppError, ErrorCodes } from '@api/utils/errors';
import {
  createAccessRequest,
  getAccessRequestByIdAndOrganization,
  getOrganizationById,
  getPendingAccessRequestByEmail,
  listAccessRequestsByOrganization,
  listOrganizationsForAccessRequest,
  markAccessRequestHandled
} from '@cio/db/queries';
import type { TAccessRequestCreate } from '@cio/utils/validation/organization';

import { grantOrganizationAccess } from '@api/services/organization-access';

/** Schools shown in the access request form. */
export async function listRequestableOrganizations() {
  return listOrganizationsForAccessRequest();
}

/**
 * Public: someone asks a school for access. A second request from the same email to the same
 * school while one is pending is accepted silently (no duplicate, no information leak).
 */
export async function submitAccessRequest(data: TAccessRequestCreate) {
  const organization = await getOrganizationById(data.organizationId);
  if (!organization || organization.isRestricted) {
    throw new AppError('Organization not found', ErrorCodes.ORGANIZATION_NOT_FOUND, 404, 'organizationId');
  }

  const normalizedEmail = data.email.trim().toLowerCase();
  const pendingRequest = await getPendingAccessRequestByEmail(data.organizationId, normalizedEmail);
  if (pendingRequest) {
    return { submitted: true };
  }

  await createAccessRequest({
    organizationId: data.organizationId,
    fullname: data.fullname.trim(),
    email: normalizedEmail,
    message: data.message?.trim() || null
  });

  return { submitted: true };
}

export async function listPendingAccessRequests(organizationId: string) {
  return listAccessRequestsByOrganization(organizationId, 'PENDING');
}

async function getPendingRequestOrThrow(organizationId: string, requestId: string) {
  const request = await getAccessRequestByIdAndOrganization(requestId, organizationId);
  if (!request) {
    throw new AppError('Access request not found', ErrorCodes.NOT_FOUND, 404);
  }

  if (request.status !== 'PENDING') {
    throw new AppError('This access request was already handled', ErrorCodes.VALIDATION_ERROR, 409);
  }

  return request;
}

/**
 * Approve: the person joins the school with `roleId`; an account is created if needed and gets an
 * activation link (also returned so the admin can pass it on).
 */
export async function approveAccessRequest(
  organizationId: string,
  requestId: string,
  roleId: number,
  handledByProfileId: string
) {
  const request = await getPendingRequestOrThrow(organizationId, requestId);
  const access = await grantOrganizationAccess({
    organizationId,
    email: request.email,
    fullname: request.fullname,
    roleId
  });

  await markAccessRequestHandled(request.id, { status: 'APPROVED', roleId, handledByProfileId });

  return { activationUrl: access.activationUrl };
}

export async function rejectAccessRequest(organizationId: string, requestId: string, handledByProfileId: string) {
  const request = await getPendingRequestOrThrow(organizationId, requestId);
  await markAccessRequestHandled(request.id, { status: 'REJECTED', handledByProfileId });

  return { id: request.id };
}
