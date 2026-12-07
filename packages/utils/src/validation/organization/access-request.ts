import * as z from 'zod';

import { ROLE } from '@cio/utils/constants';

/** Public form on the login page: ask a school for access. */
export const ZAccessRequestCreate = z.object({
  organizationId: z.uuid(),
  fullname: z.string().trim().min(2).max(120),
  email: z.email(),
  message: z.string().trim().max(1000).optional()
});

export type TAccessRequestCreate = z.infer<typeof ZAccessRequestCreate>;

/** School admin approves a request with the role the person gets. */
export const ZAccessRequestApprove = z.object({
  roleId: z.union([z.literal(ROLE.ADMIN), z.literal(ROLE.TUTOR), z.literal(ROLE.STUDENT)])
});

export type TAccessRequestApprove = z.infer<typeof ZAccessRequestApprove>;
