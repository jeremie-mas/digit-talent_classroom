import { Context, Next } from 'hono';

import { ErrorCodes } from '@api/utils/errors';
import { isPlatformSuperAdmin } from '@api/services/platform';

/**
 * Only lets the platform super admin through (`user.role = 'admin'`).
 * The role is read from the database rather than the session cookie cache, so a granted or
 * revoked super admin role applies immediately.
 *
 * Requires authMiddleware to be applied first.
 */
export const superAdminMiddleware = async (c: Context, next: Next) => {
  try {
    const user = c.get('user');
    if (!user) {
      return c.json({ success: false, error: 'Unauthorized', code: ErrorCodes.UNAUTHORIZED }, 401);
    }

    const isSuperAdmin = await isPlatformSuperAdmin(user.id);
    if (!isSuperAdmin) {
      return c.json(
        { success: false, error: 'Only the platform super admin can perform this action', code: ErrorCodes.FORBIDDEN },
        403
      );
    }

    await next();
  } catch (error) {
    console.error('Error in superAdminMiddleware:', error);
    return c.json(
      { success: false, error: 'Failed to verify super admin status', code: ErrorCodes.INTERNAL_ERROR },
      500
    );
  }
};
