import type {
  CreatePlatformOrganizationRequest,
  GetPlatformMeRequest,
  GrantPlatformOrgAdminRequest,
  ListPlatformOrganizationsRequest,
  PlatformOrganization,
  RevokePlatformOrgAdminRequest
} from '../utils/types';
import { BaseApiWithErrors, digitTalent } from '$lib/utils/services/api';
import {
  ZPlatformCreateOrganization,
  ZPlatformGrantOrgAdmin,
  type TPlatformCreateOrganization
} from '@cio/utils/validation/organization';

import { mapZodErrorsToTranslations } from '$lib/utils/validation';
import { snackbar } from '$features/ui/snackbar/store';

class PlatformApi extends BaseApiWithErrors {
  organizations = $state<PlatformOrganization[]>([]);
  isSuperAdmin = $state<boolean | null>(null);

  async loadMe() {
    return this.execute<GetPlatformMeRequest>({
      requestFn: () => digitTalent.platform.me.$get(),
      logContext: 'fetching platform role',
      onSuccess: (response) => {
        this.isSuperAdmin = response.data.isSuperAdmin;
      }
    });
  }

  async listOrganizations() {
    return this.execute<ListPlatformOrganizationsRequest>({
      requestFn: () => digitTalent.platform.organizations.$get(),
      logContext: 'fetching platform organizations',
      onSuccess: (response) => {
        this.organizations = response.data;
      }
    });
  }

  async createOrganization(fields: TPlatformCreateOrganization) {
    const adminEmail = fields.adminEmail?.trim() || undefined;
    const parsed = ZPlatformCreateOrganization.safeParse({ ...fields, adminEmail });
    if (!parsed.success) {
      this.errors = mapZodErrorsToTranslations(parsed.error);
      return;
    }

    return this.execute<CreatePlatformOrganizationRequest>({
      requestFn: () => digitTalent.platform.organizations.$post({ json: parsed.data }),
      logContext: 'creating organization',
      onSuccess: async () => {
        snackbar.success('snackbar.platform.organization_created');
        await this.listOrganizations();
      },
      onError: (result) => {
        if (typeof result === 'object' && 'field' in result && result.field) {
          this.errors[result.field] = result.error;
        }
      }
    });
  }

  async grantAdmin(orgId: string, email: string) {
    const parsed = ZPlatformGrantOrgAdmin.safeParse({ email: email.trim() });
    if (!parsed.success) {
      this.errors = mapZodErrorsToTranslations(parsed.error);
      return;
    }

    return this.execute<GrantPlatformOrgAdminRequest>({
      requestFn: () =>
        digitTalent.platform.organizations[':orgId'].admins.$post({ param: { orgId }, json: parsed.data }),
      logContext: 'granting organization admin',
      onSuccess: async (response) => {
        const message =
          response.data.status === 'invited' ? 'snackbar.platform.admin_invited' : 'snackbar.platform.admin_granted';
        snackbar.success(message);
        await this.listOrganizations();
      }
    });
  }

  async revokeAdmin(orgId: string, memberId: number) {
    return this.execute<RevokePlatformOrgAdminRequest>({
      requestFn: () =>
        digitTalent.platform.organizations[':orgId'].admins[':memberId'].$delete({
          param: { orgId, memberId: String(memberId) }
        }),
      logContext: 'removing organization admin',
      onSuccess: async () => {
        snackbar.success('snackbar.platform.admin_removed');
        await this.listOrganizations();
      }
    });
  }
}

export const platformApi = new PlatformApi();
