import * as schema from '@db/schema';

import { and, asc, desc, eq, sql } from 'drizzle-orm';

import { db } from '@db/drizzle';

type AccessRequestStatus = (typeof schema.accessRequestStatus.enumValues)[number];

/**
 * Schools people can ask to join from the access request form (name + site name only).
 */
export async function listOrganizationsForAccessRequest() {
  try {
    return await db
      .select({
        id: schema.organization.id,
        name: schema.organization.name,
        siteName: schema.organization.siteName
      })
      .from(schema.organization)
      .where(eq(schema.organization.isRestricted, false))
      .orderBy(asc(schema.organization.name));
  } catch (error) {
    console.error('listOrganizationsForAccessRequest error:', error);
    throw new Error(`Failed to list organizations: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function createAccessRequest(data: {
  organizationId: string;
  fullname: string;
  email: string;
  message?: string | null;
}) {
  try {
    const [request] = await db.insert(schema.accessRequest).values(data).returning();

    return request;
  } catch (error) {
    console.error('createAccessRequest error:', error);
    throw new Error(`Failed to create access request: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/** Pending request from the same email to the same school (to avoid duplicates). */
export async function getPendingAccessRequestByEmail(organizationId: string, email: string) {
  try {
    const [request] = await db
      .select()
      .from(schema.accessRequest)
      .where(
        and(
          eq(schema.accessRequest.organizationId, organizationId),
          eq(sql`lower(${schema.accessRequest.email})`, email.toLowerCase()),
          eq(schema.accessRequest.status, 'PENDING')
        )
      )
      .limit(1);

    return request ?? null;
  } catch (error) {
    console.error('getPendingAccessRequestByEmail error:', error);
    throw new Error(`Failed to load access request: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function listAccessRequestsByOrganization(organizationId: string, status: AccessRequestStatus) {
  try {
    return await db
      .select({
        id: schema.accessRequest.id,
        fullname: schema.accessRequest.fullname,
        email: schema.accessRequest.email,
        message: schema.accessRequest.message,
        status: schema.accessRequest.status,
        createdAt: schema.accessRequest.createdAt
      })
      .from(schema.accessRequest)
      .where(and(eq(schema.accessRequest.organizationId, organizationId), eq(schema.accessRequest.status, status)))
      .orderBy(desc(schema.accessRequest.createdAt));
  } catch (error) {
    console.error('listAccessRequestsByOrganization error:', error);
    throw new Error(`Failed to list access requests: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function getAccessRequestByIdAndOrganization(requestId: string, organizationId: string) {
  try {
    const [request] = await db
      .select()
      .from(schema.accessRequest)
      .where(and(eq(schema.accessRequest.id, requestId), eq(schema.accessRequest.organizationId, organizationId)))
      .limit(1);

    return request ?? null;
  } catch (error) {
    console.error('getAccessRequestByIdAndOrganization error:', error);
    throw new Error(`Failed to load access request: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function markAccessRequestHandled(
  requestId: string,
  data: { status: Exclude<AccessRequestStatus, 'PENDING'>; roleId?: number | null; handledByProfileId: string }
) {
  try {
    const handledAt = new Date().toISOString();
    const [request] = await db
      .update(schema.accessRequest)
      .set({ ...data, handledAt })
      .where(eq(schema.accessRequest.id, requestId))
      .returning();

    return request ?? null;
  } catch (error) {
    console.error('markAccessRequestHandled error:', error);
    throw new Error(`Failed to update access request: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
