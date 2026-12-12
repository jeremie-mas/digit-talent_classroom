import * as z from 'zod';

import { ZCreateOrganization } from './organization';

/** Super admin: create an organization and (optionally) name its first admin. */
export const ZPlatformCreateOrganization = ZCreateOrganization.extend({
  adminEmail: z.email().optional()
});

export type TPlatformCreateOrganization = z.infer<typeof ZPlatformCreateOrganization>;

/** Super admin: give someone admin access to an organization. */
export const ZPlatformGrantOrgAdmin = z.object({
  email: z.email()
});

export type TPlatformGrantOrgAdmin = z.infer<typeof ZPlatformGrantOrgAdmin>;
