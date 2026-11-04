import { ZPlatformCreateOrganization, ZPlatformGrantOrgAdmin } from '@cio/utils/validation/organization';
import {
  createPlatformOrganization,
  grantOrganizationAdmin,
  isPlatformSuperAdmin,
  listPlatformOrganizations,
  manageOrganizationAsSuperAdmin,
  revokeOrganizationAdmin
} from '@api/services/platform';

import { Hono } from '@api/utils/hono';
import { authMiddleware } from '@api/middlewares/auth';
import { handleError } from '@api/utils/errors';
import { superAdminMiddleware } from '@api/middlewares/super-admin';
import { zValidator } from '@hono/zod-validator';

/**
 * Super admin console: the platform-level administrator creates organizations
 * and decides who administers each of them.
 */
export const platformRouter = new Hono()
  /**
   * GET /platform/me
   * Whether the signed-in user is the platform super admin (any signed-in user may ask)
   */
  .get('/me', authMiddleware, async (c) => {
    try {
      const user = c.get('user')!;
      const isSuperAdmin = await isPlatformSuperAdmin(user.id);

      return c.json({ success: true, data: { isSuperAdmin } }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to load platform role');
    }
  })
  /**
   * GET /platform/organizations
   * Every organization with its admins and member counts
   */
  .get('/organizations', authMiddleware, superAdminMiddleware, async (c) => {
    try {
      const organizations = await listPlatformOrganizations();

      return c.json({ success: true, data: organizations }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to list organizations');
    }
  })
  /**
   * POST /platform/organizations
   * Create an organization, optionally naming its first admin
   */
  .post(
    '/organizations',
    authMiddleware,
    superAdminMiddleware,
    zValidator('json', ZPlatformCreateOrganization),
    async (c) => {
      try {
        const user = c.get('user')!;
        const data = c.req.valid('json');
        const result = await createPlatformOrganization(data, user.id);

        return c.json({ success: true, data: result }, 201);
      } catch (error) {
        return handleError(c, error, 'Failed to create organization');
      }
    }
  )
  /**
   * POST /platform/organizations/:orgId/admins
   * Give someone admin access to an organization (attached directly, or invited by email if they have no account)
   */
  .post(
    '/organizations/:orgId/admins',
    authMiddleware,
    superAdminMiddleware,
    zValidator('json', ZPlatformGrantOrgAdmin),
    async (c) => {
      try {
        const user = c.get('user')!;
        const orgId = c.req.param('orgId');
        const { email } = c.req.valid('json');
        const result = await grantOrganizationAdmin(orgId, email, user.id);

        return c.json({ success: true, data: result }, 200);
      } catch (error) {
        return handleError(c, error, 'Failed to grant organization admin');
      }
    }
  )
  /**
   * POST /platform/organizations/:orgId/manage
   * The super admin becomes an admin of this school to run it themselves
   */
  .post('/organizations/:orgId/manage', authMiddleware, superAdminMiddleware, async (c) => {
    try {
      const user = c.get('user')!;
      const orgId = c.req.param('orgId');
      const result = await manageOrganizationAsSuperAdmin(orgId, { id: user.id, email: user.email });

      return c.json({ success: true, data: result }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to open organization');
    }
  })
  /**
   * DELETE /platform/organizations/:orgId/admins/:memberId
   * Remove an admin from an organization
   */
  .delete('/organizations/:orgId/admins/:memberId', authMiddleware, superAdminMiddleware, async (c) => {
    try {
      const user = c.get('user')!;
      const orgId = c.req.param('orgId');
      const memberId = Number(c.req.param('memberId'));
      const removed = await revokeOrganizationAdmin(orgId, memberId, user.id);

      return c.json({ success: true, data: { memberId: removed.id } }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to remove organization admin');
    }
  });
