import { ZAccessRequestApprove, ZAccessRequestCreate } from '@cio/utils/validation/organization';
import {
  approveAccessRequest,
  listPendingAccessRequests,
  listRequestableOrganizations,
  rejectAccessRequest,
  submitAccessRequest
} from '@api/services/access-request';

import { Hono } from '@api/utils/hono';
import { authMiddleware } from '@api/middlewares/auth';
import { createRateLimiter } from '@api/middlewares/rate-limiter';
import { extractClientIp } from '@api/utils/redis/key-generators';
import { handleError } from '@api/utils/errors';
import { orgAdminMiddleware } from '@api/middlewares/org-admin';
import { zValidator } from '@hono/zod-validator';

const submitAccessRequestRateLimit = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  maxRequests: 10,
  message: 'Too many access requests. Please try again later.',
  keyGenerator: (c) => `access_request:${extractClientIp(c)}`
});

/**
 * Access requests: sign-up is closed, so people ask a school for access from the login page and
 * the school's admins approve (which creates the account) or reject them.
 */
export const accessRequestRouter = new Hono()
  /**
   * GET /access-request/organizations
   * Public: schools shown in the request form
   */
  .get('/organizations', async (c) => {
    try {
      const organizations = await listRequestableOrganizations();

      return c.json({ success: true, data: organizations }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to list schools');
    }
  })
  /**
   * POST /access-request
   * Public: ask a school for access
   */
  .post('/', submitAccessRequestRateLimit, zValidator('json', ZAccessRequestCreate), async (c) => {
    try {
      const data = c.req.valid('json');
      const result = await submitAccessRequest(data);

      return c.json({ success: true, data: result }, 201);
    } catch (error) {
      return handleError(c, error, 'Failed to send access request');
    }
  })
  /**
   * GET /access-request
   * Pending requests of the school in `cio-org-id` (its admins only)
   */
  .get('/', authMiddleware, orgAdminMiddleware, async (c) => {
    try {
      const orgId = c.req.header('cio-org-id')!;
      const requests = await listPendingAccessRequests(orgId);

      return c.json({ success: true, data: requests }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to list access requests');
    }
  })
  /**
   * POST /access-request/:requestId/approve
   * Approve with a role; returns the activation link when the person has no password yet
   */
  .post(
    '/:requestId/approve',
    authMiddleware,
    orgAdminMiddleware,
    zValidator('json', ZAccessRequestApprove),
    async (c) => {
      try {
        const user = c.get('user')!;
        const orgId = c.req.header('cio-org-id')!;
        const requestId = c.req.param('requestId');
        const { roleId } = c.req.valid('json');
        const result = await approveAccessRequest(orgId, requestId, roleId, user.id);

        return c.json({ success: true, data: result }, 200);
      } catch (error) {
        return handleError(c, error, 'Failed to approve access request');
      }
    }
  )
  /**
   * POST /access-request/:requestId/reject
   */
  .post('/:requestId/reject', authMiddleware, orgAdminMiddleware, async (c) => {
    try {
      const user = c.get('user')!;
      const orgId = c.req.header('cio-org-id')!;
      const requestId = c.req.param('requestId');
      const result = await rejectAccessRequest(orgId, requestId, user.id);

      return c.json({ success: true, data: result }, 200);
    } catch (error) {
      return handleError(c, error, 'Failed to reject access request');
    }
  });
